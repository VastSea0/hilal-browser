package com.vastsea.hilal.browser

import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.await
import com.vastsea.hilal.data.HistoryDao
import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.search.InputResolver
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.ContentDelegate
import org.mozilla.geckoview.GeckoSession.HistoryDelegate
import org.mozilla.geckoview.GeckoSession.NavigationDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.ProgressDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate.PromptResponse
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.GeckoWebExecutor
import org.mozilla.geckoview.StorageController
import org.mozilla.geckoview.WebRequest
import org.mozilla.geckoview.WebResponse
import java.io.File
import java.security.cert.X509Certificate
import java.util.UUID

sealed interface BrowserEvent {
    data class OpenExternal(val uri: Uri) : BrowserEvent
    data class DownloadStarted(val fileName: String) : BrowserEvent
    data class DownloadFailed(val fileName: String) : BrowserEvent
    data class TabClosed(val title: String, val isPrivate: Boolean) : BrowserEvent
}

/** Owns every tab, the selected tab, and the page requests waiting for an answer. */
class TabStore(
    private val context: Context,
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val history: HistoryDao,
    private val downloads: DownloadController,
    private val settings: SettingsRepository,
    private val onSessionCreated: (GeckoSession) -> Unit = {},
    private val installAddon: (url: String) -> Unit,
) {
    private val _tabs = MutableStateFlow<List<Tab>>(emptyList())
    val tabs: StateFlow<List<Tab>> = _tabs.asStateFlow()

    private val _selectedId = MutableStateFlow<String?>(null)
    val selectedId: StateFlow<String?> = _selectedId.asStateFlow()

    private val _requests = MutableStateFlow<List<PageRequest>>(emptyList())
    val requests: StateFlow<List<PageRequest>> = _requests.asStateFlow()

    private val _thumbnails = MutableStateFlow<Map<String, ImageBitmap>>(emptyMap())
    val thumbnails: StateFlow<Map<String, ImageBitmap>> = _thumbnails.asStateFlow()

    private val _events = MutableSharedFlow<BrowserEvent>(extraBufferCapacity = 8)
    val events: SharedFlow<BrowserEvent> = _events.asSharedFlow()

    private val _workspaces = MutableStateFlow(listOf(Workspace.default(context.getString(R.string.workspace_default))))
    val workspaces: StateFlow<List<Workspace>> = _workspaces.asStateFlow()

    private val _activeWorkspaceId = MutableStateFlow(Workspace.DEFAULT_ID)
    val activeWorkspaceId: StateFlow<String> = _activeWorkspaceId.asStateFlow()

    private var recentlyClosed: ClosedTab? = null
    private var persistJob: Job? = null
    private val stateFile = File(context.filesDir, "tabs.json")
    private var restored = false

    val selected: Tab? get() = _tabs.value.firstOrNull { it.id == _selectedId.value }

    fun tab(id: String): Tab? = _tabs.value.firstOrNull { it.id == id }

    fun workspace(id: String): Workspace? = _workspaces.value.firstOrNull { it.id == id }

    /** Restores the last session once per process. Leaves one blank tab if nothing was saved. */
    suspend fun restore() {
        if (restored) return
        restored = true
        val saved = withContext(Dispatchers.IO) { readState() }
        if (saved != null && saved.workspaces.isNotEmpty()) {
            _workspaces.value = saved.workspaces
        }
        _activeWorkspaceId.value = saved?.activeWorkspaceId?.takeIf { workspace(it) != null } ?: Workspace.DEFAULT_ID
        if (saved == null || saved.tabs.isEmpty()) {
            newTab()
            return
        }
        val restoredTabs = saved.tabs.map { entry ->
            createTab(
                id = entry.id,
                isPrivate = false,
                initial = TabState(
                    id = entry.id,
                    url = entry.url,
                    title = entry.title,
                    desktopMode = entry.desktopMode,
                    workspaceId = entry.workspaceId.takeIf { workspace(it) != null } ?: Workspace.DEFAULT_ID,
                    lastAccessed = entry.lastAccessed,
                ),
            ).also { tab ->
                tab.sessionState = entry.sessionState
                if (entry.sessionState == null) tab.pendingUrl = entry.url
            }
        }
        _tabs.value = restoredTabs
        val inActive = restoredTabs.filter { it.current.workspaceId == _activeWorkspaceId.value }
        val selectedId = saved.selectedId?.takeIf { id -> restoredTabs.any { it.id == id } }
            ?: inActive.maxByOrNull { it.current.lastAccessed }?.id
        if (selectedId != null) select(selectedId) else newTab()
    }

    fun newTab(
        url: String? = null,
        isPrivate: Boolean = false,
        select: Boolean = true,
        parentId: String? = null,
        workspaceId: String = _activeWorkspaceId.value,
    ): Tab {
        val id = UUID.randomUUID().toString()
        val tab = createTab(id, isPrivate, TabState(id = id, url = url ?: "", isPrivate = isPrivate, workspaceId = workspaceId))
        tab.pendingUrl = url
        insertTab(tab, parentId)
        if (select) select(tab.id) else if (url != null) ensureOpen(tab)
        schedulePersist()
        return tab
    }

    /**
     * Creates a tab whose session Gecko itself opens and loads, for window.open, target=_blank
     * and extension tabs. The returned session must not be opened by the caller. The tab joins
     * its opener's workspace so it shares the opener's cookies.
     */
    fun adoptSession(url: String?, isPrivate: Boolean, parentId: String?, select: Boolean): GeckoSession {
        val id = UUID.randomUUID().toString()
        val workspaceId = parentId?.let(::tab)?.current?.workspaceId ?: _activeWorkspaceId.value
        val child = createTab(id, isPrivate, TabState(id = id, url = url.orEmpty(), workspaceId = workspaceId))
        insertTab(child, parentId)
        if (select) {
            selected?.let { prev ->
                prev.session.setActive(false)
                if (prev.session.isOpen) runCatching { runtime.webExtensionController.setTabActive(prev.session, false) }
            }
            _selectedId.value = id
            if (!isPrivate) _activeWorkspaceId.value = workspaceId
        }
        schedulePersist()
        return child.session
    }

    /** Selects a tab; a normal tab also makes its workspace the active one. */
    fun select(id: String) {
        val tab = tab(id) ?: return
        val previous = selected
        if (previous != null && previous.id != id) {
            previous.session.setActive(false)
            if (previous.session.isOpen) {
                runCatching { runtime.webExtensionController.setTabActive(previous.session, false) }
            }
        }
        ensureOpen(tab)
        tab.session.setActive(true)
        runCatching { runtime.webExtensionController.setTabActive(tab.session, true) }
        tab.update { it.copy(lastAccessed = System.currentTimeMillis()) }
        if (!tab.current.isPrivate) _activeWorkspaceId.value = tab.current.workspaceId
        _selectedId.value = id
        schedulePersist()
    }

    /** Tabs shown together: the private tabs, or the normal tabs of the active workspace. */
    fun visibleTabs(isPrivate: Boolean, workspaceId: String = _activeWorkspaceId.value): List<Tab> =
        _tabs.value.filter { it.belongsTo(isPrivate, workspaceId) }

    fun close(id: String, notify: Boolean = true) {
        val list = _tabs.value
        val index = list.indexOfFirst { it.id == id }
        if (index < 0) return
        val tab = list[index]
        val remaining = list - tab
        recentlyClosed = ClosedTab(tab.current, tab.sessionState, index)
        val orphaned = _requests.value.filter { it.tabId == id }
        _requests.update { requests -> requests.filterNot { it.tabId == id } }
        orphaned.forEach(PageRequest::dismiss)
        _thumbnails.update { it - id }
        _tabs.value = remaining
        if (_selectedId.value == id) {
            val group = remaining.filter { it.belongsTo(tab.current.isPrivate, tab.current.workspaceId) }
            val groupIndex = list.filter { it.belongsTo(tab.current.isPrivate, tab.current.workspaceId) }.indexOf(tab)
            val next = group.getOrNull(groupIndex.coerceAtMost(group.lastIndex))
            when {
                next != null -> select(next.id)
                // A workspace never goes empty under the user; it gets a fresh start page instead.
                !tab.current.isPrivate && workspace(tab.current.workspaceId) != null ->
                    newTab(workspaceId = tab.current.workspaceId)
                else -> remaining.lastOrNull()?.let { select(it.id) } ?: run { _selectedId.value = null }
            }
        }
        if (tab.session.isOpen) {
            runCatching { runtime.webExtensionController.setTabActive(tab.session, false) }
        }
        tab.session.close()
        if (notify) _events.tryEmit(BrowserEvent.TabClosed(tab.current.displayTitle, tab.current.isPrivate))
        schedulePersist()
    }

    fun undoClose() {
        val closed = recentlyClosed ?: return
        recentlyClosed = null
        val id = UUID.randomUUID().toString()
        val workspaceId = closed.state.workspaceId.takeIf { workspace(it) != null } ?: Workspace.DEFAULT_ID
        val tab = createTab(
            id,
            closed.state.isPrivate,
            closed.state.copy(id = id, isLoading = false, progress = 0, workspaceId = workspaceId),
        )
        tab.sessionState = closed.sessionState
        if (closed.sessionState == null) tab.pendingUrl = closed.state.url
        _tabs.update { list -> list.toMutableList().apply { add(closed.index.coerceIn(0, size), tab) } }
        select(id)
    }

    /** Closes every private tab, or every tab of the active workspace. */
    fun closeAll(isPrivate: Boolean) {
        visibleTabs(isPrivate).forEach { close(it.id) }
        recentlyClosed = null
    }

    /** Makes [id] active and selects its most recently used tab, opening a blank one if it has none. */
    fun switchWorkspace(id: String) {
        if (workspace(id) == null) return
        _activeWorkspaceId.value = id
        val target = visibleTabs(isPrivate = false, workspaceId = id).maxByOrNull { it.current.lastAccessed }
        if (target != null) select(target.id) else newTab(workspaceId = id)
    }

    fun createWorkspace(name: String, icon: WorkspaceIcon, color: WorkspaceColor, isolated: Boolean): Workspace {
        val workspace = Workspace.create(name, icon, color, isolated)
        _workspaces.update { it + workspace }
        switchWorkspace(workspace.id)
        return workspace
    }

    /**
     * Renames or restyles a workspace. Turning isolation on or off moves its tabs to a different
     * cookie jar, so their sessions are reopened from their saved history.
     */
    fun updateWorkspace(id: String, name: String, icon: WorkspaceIcon, color: WorkspaceColor, isolated: Boolean) {
        val old = workspace(id) ?: return
        val updated = old.copy(name = name.trim().ifEmpty { old.name }, icon = icon, color = color, isolated = isolated)
        _workspaces.update { list -> list.map { if (it.id == id) updated else it } }
        if (old.contextId != updated.contextId) {
            old.contextId?.let { runtime.storageController.clearDataForSessionContext(it) }
            visibleTabs(isPrivate = false, workspaceId = id).forEach(::rebuild)
        }
        schedulePersist()
    }

    /** Closes the workspace's tabs and, if it was isolated, deletes its cookies and site data. */
    fun deleteWorkspace(id: String) {
        val workspace = workspace(id) ?: return
        if (id == Workspace.DEFAULT_ID) return
        if (_activeWorkspaceId.value == id) switchWorkspace(Workspace.DEFAULT_ID)
        visibleTabs(isPrivate = false, workspaceId = id).forEach { close(it.id, notify = false) }
        recentlyClosed = null
        _workspaces.update { list -> list.filterNot { it.id == id } }
        workspace.contextId?.let { runtime.storageController.clearDataForSessionContext(it) }
        schedulePersist()
    }

    /** Moves a normal tab to another workspace, reopening it there if the cookie jar differs. */
    fun moveToWorkspace(tabId: String, workspaceId: String) {
        val tab = tab(tabId) ?: return
        val target = workspace(workspaceId) ?: return
        if (tab.current.isPrivate || tab.current.workspaceId == workspaceId) return
        val oldContext = workspace(tab.current.workspaceId)?.contextId
        val wasSelected = _selectedId.value == tabId
        tab.update { it.copy(workspaceId = workspaceId) }
        if (oldContext != target.contextId) rebuild(tab)
        if (wasSelected) {
            // Keep the user in the workspace they were looking at.
            val stay = visibleTabs(isPrivate = false).maxByOrNull { it.current.lastAccessed }
            if (stay != null) select(stay.id) else newTab()
        }
        schedulePersist()
    }

    private fun Tab.belongsTo(isPrivate: Boolean, workspaceId: String): Boolean =
        current.isPrivate == isPrivate && (isPrivate || current.workspaceId == workspaceId)

    fun load(id: String, url: String) {
        val tab = tab(id) ?: return
        ensureOpen(tab)
        tab.update { it.copy(url = url) }
        tab.session.loadUri(url)
    }

    fun setDesktopMode(id: String, enabled: Boolean) {
        val tab = tab(id) ?: return
        if (tab.current.desktopMode == enabled) return
        tab.update { it.copy(desktopMode = enabled) }
        tab.session.settings.userAgentMode =
            if (enabled) GeckoSessionSettings.USER_AGENT_MODE_DESKTOP
            else GeckoSessionSettings.USER_AGENT_MODE_MOBILE
        tab.session.settings.viewportMode =
            if (enabled) GeckoSessionSettings.VIEWPORT_MODE_DESKTOP
            else GeckoSessionSettings.VIEWPORT_MODE_MOBILE
        if (!tab.current.isBlank && tab.session.isOpen) {
            tab.session.reload(GeckoSession.LOAD_FLAGS_BYPASS_CACHE)
        }
        schedulePersist()
    }

    fun setSiteTrackingProtection(tabId: String, host: String, enabled: Boolean) {
        settings.setTrackingProtectionForHost(host, enabled)
        _tabs.value.forEach { openTab ->
            val tabHost = Uri.parse(openTab.current.url).host
            if (SettingsRepository.normalizeExceptionHost(tabHost) == SettingsRepository.normalizeExceptionHost(host)) {
                openTab.session.settings.useTrackingProtection = enabled
            }
        }
        val target = tab(tabId)
        if (target != null && !target.current.isBlank && target.session.isOpen) {
            target.session.reload(GeckoSession.LOAD_FLAGS_BYPASS_CACHE)
        }
    }

    suspend fun clearSiteData(tabId: String, host: String) {
        val cleanHost = host.removePrefix("www.").trim()
        if (cleanHost.isEmpty()) return
        val flags = StorageController.ClearFlags.COOKIES or
            StorageController.ClearFlags.DOM_STORAGES or
            StorageController.ClearFlags.AUTH_SESSIONS
        runCatching { runtime.storageController.clearDataFromBaseDomain(cleanHost, flags).await() }
        runCatching { runtime.storageController.clearDataFromHost(host, flags).await() }
        val target = tab(tabId)
        if (target != null && !target.current.isBlank && target.session.isOpen) {
            target.session.reload(GeckoSession.LOAD_FLAGS_BYPASS_CACHE)
        }
    }

    fun move(from: Int, to: Int) {
        _tabs.update { list ->
            if (from !in list.indices || to !in list.indices) list
            else list.toMutableList().apply { add(to, removeAt(from)) }
        }
        schedulePersist()
    }

    /** Downloads [url] directly, e.g. "Save image", using the tab's cookies and private mode. */
    fun download(url: String, isPrivate: Boolean, referrer: String?) {
        val request = WebRequest.Builder(url).referrer(referrer).build()
        val flags = if (isPrivate) GeckoWebExecutor.FETCH_FLAGS_PRIVATE else GeckoWebExecutor.FETCH_FLAGS_NONE
        GeckoWebExecutor(runtime).fetch(request, flags).then<Void>({ response ->
            response?.let { saveResponse(it, isPrivate) }
            null
        }, { _ ->
            _events.tryEmit(BrowserEvent.DownloadFailed(Uri.parse(url).lastPathSegment ?: url))
            null
        })
    }

    private fun saveResponse(response: WebResponse, isPrivate: Boolean) {
        scope.launch {
            val name = downloads.save(response, isPrivate)
            _events.tryEmit(
                if (name != null) BrowserEvent.DownloadStarted(name)
                else BrowserEvent.DownloadFailed(Uri.parse(response.uri).lastPathSegment ?: response.uri)
            )
        }
    }

    fun resolve(request: PageRequest) {
        _requests.update { it - request }
    }

    fun setThumbnail(id: String, bitmap: Bitmap) {
        _thumbnails.update { it + (id to bitmap.asImageBitmap()) }
    }

    /** Writes the session now, e.g. when the activity stops. */
    fun persistNow() {
        persistJob?.cancel()
        val snapshot = snapshot()
        scope.launch(Dispatchers.IO) { writeState(snapshot) }
    }

    private fun schedulePersist() {
        persistJob?.cancel()
        persistJob = scope.launch {
            delay(1_000)
            val snapshot = snapshot()
            withContext(Dispatchers.IO) { writeState(snapshot) }
        }
    }

    private fun insertTab(tab: Tab, parentId: String?) {
        _tabs.update { list ->
            val parentIndex = parentId?.let { pid -> list.indexOfFirst { it.id == pid } } ?: -1
            if (parentIndex >= 0) list.toMutableList().apply { add(parentIndex + 1, tab) } else list + tab
        }
    }

    private fun ensureOpen(tab: Tab) {
        if (tab.session.isOpen) return
        tab.session.open(runtime)
        val state = tab.sessionState?.let(GeckoSession.SessionState::fromString)
        val url = tab.pendingUrl
        when {
            state != null -> tab.session.restoreState(state)
            !url.isNullOrEmpty() -> tab.session.loadUri(url)
        }
        tab.pendingUrl = null
    }

    private fun createTab(id: String, isPrivate: Boolean, initial: TabState): Tab {
        val initialHost = initial.url.takeIf { it.isNotEmpty() }?.let { Uri.parse(it).host }
        val etpEnabled = settings.isTrackingProtectionEnabledForHost(initialHost)
        val tab = Tab(
            id = id,
            session = newSession(isPrivate, initial.workspaceId, initial.desktopMode, etpEnabled),
            initial = initial.copy(isPrivate = isPrivate),
        )
        attachDelegates(tab)
        onSessionCreated(tab.session)
        return tab
    }

    private fun newSession(
        isPrivate: Boolean,
        workspaceId: String,
        desktopMode: Boolean = false,
        useTrackingProtection: Boolean = true,
    ) = GeckoSession(
        GeckoSessionSettings.Builder()
            .usePrivateMode(isPrivate)
            .contextId(if (isPrivate) null else workspace(workspaceId)?.contextId)
            .useTrackingProtection(useTrackingProtection)
            .suspendMediaWhenInactive(false)
            .userAgentMode(
                if (desktopMode) GeckoSessionSettings.USER_AGENT_MODE_DESKTOP
                else GeckoSessionSettings.USER_AGENT_MODE_MOBILE,
            )
            .viewportMode(
                if (desktopMode) GeckoSessionSettings.VIEWPORT_MODE_DESKTOP
                else GeckoSessionSettings.VIEWPORT_MODE_MOBILE,
            )
            .build()
    )

    private fun attachDelegates(tab: Tab) {
        val session = tab.session
        session.navigationDelegate = NavigationHandler(tab)
        session.progressDelegate = ProgressHandler(tab)
        session.contentDelegate = ContentHandler(tab)
        session.historyDelegate = HistoryHandler(tab)
        session.promptDelegate = PromptHandler(tab)
        session.permissionDelegate = PermissionHandler(tab)
        session.contentBlockingDelegate = ContentBlockingHandler(tab)
    }

    private fun addRequest(request: PageRequest) {
        _requests.update { it + request }
    }

    private inner class NavigationHandler(private val tab: Tab) : NavigationDelegate {
        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) =
            tab.update { it.copy(canGoBack = canGoBack) }

        override fun onCanGoForward(session: GeckoSession, canGoForward: Boolean) =
            tab.update { it.copy(canGoForward = canGoForward) }

        override fun onLocationChange(
            session: GeckoSession,
            url: String?,
            perms: MutableList<PermissionDelegate.ContentPermission>,
            hasUserGesture: Boolean,
        ) {
            val newUrl = url ?: ""
            val host = newUrl.takeIf { it.startsWith("http") }?.let { Uri.parse(it).host }
            val etpEnabled = settings.isTrackingProtectionEnabledForHost(host)
            if (session.settings.useTrackingProtection != etpEnabled) {
                session.settings.useTrackingProtection = etpEnabled
            }
            if (_selectedId.value == tab.id && session.isOpen) {
                runCatching { runtime.webExtensionController.setTabActive(session, true) }
            }
            tab.update { state ->
                state.copy(
                    url = newUrl,
                    security = if (newUrl.startsWith("https://")) state.security else Security.None,
                    certificateIssuer = if (newUrl.startsWith("https://")) state.certificateIssuer else null,
                )
            }
            schedulePersist()
        }

        override fun onLoadRequest(
            session: GeckoSession,
            request: NavigationDelegate.LoadRequest,
        ): GeckoResult<AllowOrDeny>? {
            val uri = Uri.parse(request.uri)
            return when (uri.scheme?.lowercase()) {
                null, "http", "https", "about", "data", "blob", "file", "resource", "moz-extension", "view-source", "javascript" ->
                    GeckoResult.fromValue(AllowOrDeny.ALLOW)
                else -> {
                    _events.tryEmit(BrowserEvent.OpenExternal(uri))
                    GeckoResult.fromValue(AllowOrDeny.DENY)
                }
            }
        }

        override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession> =
            GeckoResult.fromValue(adoptSession(uri, tab.current.isPrivate, tab.id, select = true))
    }

    private inner class ProgressHandler(private val tab: Tab) : ProgressDelegate {
        override fun onPageStart(session: GeckoSession, url: String) =
            tab.update {
                val sameHost = InputResolver.host(it.url) == InputResolver.host(url)
                it.copy(
                    isLoading = true,
                    progress = 5,
                    url = url,
                    blockedTrackersCount = if (sameHost) it.blockedTrackersCount else 0,
                    blockedTrackerHosts = if (sameHost) it.blockedTrackerHosts else emptyList(),
                )
            }

        override fun onPageStop(session: GeckoSession, success: Boolean) =
            tab.update { it.copy(isLoading = false, progress = 100) }

        override fun onProgressChange(session: GeckoSession, progress: Int) =
            tab.update { it.copy(progress = progress) }

        override fun onSecurityChange(session: GeckoSession, info: ProgressDelegate.SecurityInformation) =
            tab.update {
                it.copy(
                    security = when {
                        info.isSecure && info.mixedModeActive == 0 -> Security.Secure
                        it.url.startsWith("http://") -> Security.Insecure
                        else -> Security.None
                    },
                    certificateIssuer = extractCertificateIssuer(info.certificate),
                )
            }

        override fun onSessionStateChange(session: GeckoSession, sessionState: GeckoSession.SessionState) {
            if (tab.current.isPrivate) return
            tab.sessionState = sessionState.toString()
            schedulePersist()
        }
    }

    private inner class ContentBlockingHandler(private val tab: Tab) : ContentBlocking.Delegate {
        override fun onContentBlocked(session: GeckoSession, event: ContentBlocking.BlockEvent) {
            if (!event.isBlocking) return
            val blockedHost = InputResolver.host(event.uri).takeIf { it.isNotBlank() }
            tab.update { cur ->
                val updatedHosts = if (blockedHost != null && blockedHost !in cur.blockedTrackerHosts && cur.blockedTrackerHosts.size < 25) {
                    cur.blockedTrackerHosts + blockedHost
                } else {
                    cur.blockedTrackerHosts
                }
                cur.copy(
                    blockedTrackersCount = cur.blockedTrackersCount + 1,
                    blockedTrackerHosts = updatedHosts,
                )
            }
        }
    }

    private inner class ContentHandler(private val tab: Tab) : ContentDelegate {
        override fun onTitleChange(session: GeckoSession, title: String?) {
            tab.update { it.copy(title = title.orEmpty()) }
            val state = tab.current
            if (!state.isPrivate && !title.isNullOrBlank() && state.url.startsWith("http")) {
                scope.launch(Dispatchers.IO) { history.updateTitle(state.url, title) }
            }
        }

        override fun onFullScreen(session: GeckoSession, fullScreen: Boolean) =
            tab.update { it.copy(isFullscreen = fullScreen) }

        override fun onCloseRequest(session: GeckoSession) = close(tab.id)

        override fun onExternalResponse(session: GeckoSession, response: WebResponse) {
            val type = response.headers.entries.firstOrNull { it.key.equals("Content-Type", true) }?.value
            if (type?.startsWith("application/x-xpinstall") == true) {
                response.body?.close()
                installAddon(response.uri)
                return
            }
            saveResponse(response, tab.current.isPrivate)
        }

        override fun onContextMenu(
            session: GeckoSession,
            screenX: Int,
            screenY: Int,
            element: ContentDelegate.ContextElement,
        ) {
            if (element.linkUri == null && element.srcUri == null) return
            addRequest(
                PageRequest.ContextMenu(
                    tabId = tab.id,
                    linkUrl = element.linkUri,
                    srcUrl = element.srcUri,
                    title = element.title ?: element.altText ?: element.textContent,
                    isImage = element.type == ContentDelegate.ContextElement.TYPE_IMAGE,
                    isVideo = element.type == ContentDelegate.ContextElement.TYPE_VIDEO,
                )
            )
        }

        override fun onCrash(session: GeckoSession) = rebuild(tab)

        override fun onKill(session: GeckoSession) = rebuild(tab)
    }

    private fun rebuild(tab: Tab) {
        if (tab.session.isOpen) {
            runCatching { runtime.webExtensionController.setTabActive(tab.session, false) }
        }
        tab.session.close()
        val host = tab.current.url.takeIf { it.isNotEmpty() }?.let { Uri.parse(it).host }
        val etpEnabled = settings.isTrackingProtectionEnabledForHost(host)
        tab.session = newSession(tab.current.isPrivate, tab.current.workspaceId, tab.current.desktopMode, etpEnabled)
        attachDelegates(tab)
        onSessionCreated(tab.session)
        tab.update { it.copy(isLoading = false, progress = 0) }
        if (tab.sessionState == null) tab.pendingUrl = tab.current.url
        if (_selectedId.value == tab.id) {
            ensureOpen(tab)
            tab.session.setActive(true)
            runCatching { runtime.webExtensionController.setTabActive(tab.session, true) }
            // Re-emit the selection so the view attaches the new session.
            _selectedId.value = null
            _selectedId.value = tab.id
        }
    }

    private inner class HistoryHandler(private val tab: Tab) : HistoryDelegate {
        override fun onVisited(
            session: GeckoSession,
            url: String,
            lastVisitedURL: String?,
            flags: Int,
        ): GeckoResult<Boolean>? {
            val topLevel = flags and HistoryDelegate.VISIT_TOP_LEVEL != 0
            val redirectSource = flags and (HistoryDelegate.VISIT_REDIRECT_SOURCE or HistoryDelegate.VISIT_REDIRECT_SOURCE_PERMANENT) != 0
            val error = flags and HistoryDelegate.VISIT_UNRECOVERABLE_ERROR != 0
            if (tab.current.isPrivate || !topLevel || redirectSource || error || !url.startsWith("http")) {
                return GeckoResult.fromValue(false)
            }
            scope.launch(Dispatchers.IO) { history.recordVisit(url, tab.current.title) }
            return GeckoResult.fromValue(true)
        }

        override fun getVisited(session: GeckoSession, urls: Array<out String>): GeckoResult<BooleanArray>? {
            if (tab.current.isPrivate) return null
            val result = GeckoResult<BooleanArray>()
            scope.launch(Dispatchers.IO) {
                val visited = history.visitedAmong(urls.toList()).toSet()
                result.complete(BooleanArray(urls.size) { urls[it] in visited })
            }
            return result
        }
    }

    private inner class PromptHandler(private val tab: Tab) : PromptDelegate {
        private fun <P : PromptDelegate.BasePrompt> enqueue(
            prompt: P,
            build: (GeckoResult<PromptResponse>) -> PageRequest,
        ): GeckoResult<PromptResponse> {
            val result = GeckoResult<PromptResponse>()
            val request = build(result)
            prompt.delegate = object : PromptDelegate.PromptInstanceDelegate {
                override fun onPromptDismiss(prompt: PromptDelegate.BasePrompt) = resolve(request)
            }
            addRequest(request)
            return result
        }

        override fun onAlertPrompt(session: GeckoSession, prompt: PromptDelegate.AlertPrompt) =
            enqueue(prompt) { PageRequest.Alert(tab.id, prompt, it) }

        override fun onButtonPrompt(session: GeckoSession, prompt: PromptDelegate.ButtonPrompt) =
            enqueue(prompt) { PageRequest.Confirm(tab.id, prompt, it) }

        override fun onTextPrompt(session: GeckoSession, prompt: PromptDelegate.TextPrompt) =
            enqueue(prompt) { PageRequest.Text(tab.id, prompt, it) }

        override fun onAuthPrompt(session: GeckoSession, prompt: PromptDelegate.AuthPrompt) =
            enqueue(prompt) { PageRequest.Auth(tab.id, prompt, it) }

        override fun onChoicePrompt(session: GeckoSession, prompt: PromptDelegate.ChoicePrompt) =
            enqueue(prompt) { PageRequest.Choice(tab.id, prompt, it) }

        override fun onBeforeUnloadPrompt(session: GeckoSession, prompt: PromptDelegate.BeforeUnloadPrompt) =
            enqueue(prompt) { PageRequest.Leave(tab.id, prompt, it) }

        override fun onRepostConfirmPrompt(session: GeckoSession, prompt: PromptDelegate.RepostConfirmPrompt) =
            enqueue(prompt) { PageRequest.Repost(tab.id, prompt, it) }

        override fun onPopupPrompt(session: GeckoSession, prompt: PromptDelegate.PopupPrompt) =
            enqueue(prompt) { PageRequest.Popup(tab.id, prompt, it) }

        override fun onFilePrompt(session: GeckoSession, prompt: PromptDelegate.FilePrompt) =
            enqueue(prompt) { PageRequest.File(tab.id, prompt, it) }
    }

    private inner class PermissionHandler(private val tab: Tab) : PermissionDelegate {
        override fun onContentPermissionRequest(
            session: GeckoSession,
            perm: PermissionDelegate.ContentPermission,
        ): GeckoResult<Int>? {
            return when (perm.permission) {
                PermissionDelegate.PERMISSION_GEOLOCATION,
                PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION,
                PermissionDelegate.PERMISSION_XR,
                PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS,
                PermissionDelegate.PERMISSION_STORAGE_ACCESS -> {
                    val result = GeckoResult<Int>()
                    addRequest(PageRequest.Permission(tab.id, Uri.parse(perm.uri).host ?: perm.uri, perm.permission, result))
                    result
                }
                PermissionDelegate.PERMISSION_AUTOPLAY_INAUDIBLE,
                PermissionDelegate.PERMISSION_PERSISTENT_STORAGE ->
                    GeckoResult.fromValue(PermissionDelegate.ContentPermission.VALUE_ALLOW)
                else -> GeckoResult.fromValue(PermissionDelegate.ContentPermission.VALUE_DENY)
            }
        }

        override fun onMediaPermissionRequest(
            session: GeckoSession,
            uri: String,
            video: Array<out PermissionDelegate.MediaSource>?,
            audio: Array<out PermissionDelegate.MediaSource>?,
            callback: PermissionDelegate.MediaCallback,
        ) {
            addRequest(
                PageRequest.Media(
                    tabId = tab.id,
                    host = Uri.parse(uri).host ?: uri,
                    video = video?.firstOrNull(),
                    audio = audio?.firstOrNull(),
                    callback = callback,
                )
            )
        }

        override fun onAndroidPermissionsRequest(
            session: GeckoSession,
            permissions: Array<out String>?,
            callback: PermissionDelegate.Callback,
        ) {
            val needed = permissions.orEmpty().filter {
                androidx.core.content.ContextCompat.checkSelfPermission(context, it) !=
                    android.content.pm.PackageManager.PERMISSION_GRANTED
            }
            if (needed.isEmpty()) callback.grant() else AndroidPermissions.request(needed, callback)
        }
    }

    private fun snapshot(): SavedState {
        val persistent = _tabs.value.filterNot { it.current.isPrivate }
        return SavedState(
            selectedId = _selectedId.value?.takeIf { id -> persistent.any { it.id == id } },
            tabs = persistent.map {
                SavedTab(
                    id = it.id,
                    url = it.current.url,
                    title = it.current.title,
                    sessionState = it.sessionState,
                    workspaceId = it.current.workspaceId,
                    lastAccessed = it.current.lastAccessed,
                    desktopMode = it.current.desktopMode,
                )
            },
            workspaces = _workspaces.value,
            activeWorkspaceId = _activeWorkspaceId.value,
        )
    }

    private fun writeState(state: SavedState) {
        val json = JSONObject().apply {
            put("selected", state.selectedId)
            put("activeWorkspace", state.activeWorkspaceId)
            put("workspaces", JSONArray().apply {
                state.workspaces.forEach { workspace ->
                    put(JSONObject().apply {
                        put("id", workspace.id)
                        put("name", workspace.name)
                        put("icon", workspace.icon.name)
                        put("color", workspace.color.name)
                        put("isolated", workspace.isolated)
                    })
                }
            })
            put("tabs", JSONArray().apply {
                state.tabs.forEach { tab ->
                    put(JSONObject().apply {
                        put("id", tab.id)
                        put("url", tab.url)
                        put("title", tab.title)
                        put("state", tab.sessionState)
                        put("workspace", tab.workspaceId)
                        put("lastAccessed", tab.lastAccessed)
                        put("desktop", tab.desktopMode)
                    })
                }
            })
        }
        val tmp = File(stateFile.parentFile, stateFile.name + ".tmp")
        tmp.writeText(json.toString())
        tmp.renameTo(stateFile)
    }

    private fun readState(): SavedState? = runCatching {
        if (!stateFile.exists()) return null
        val json = JSONObject(stateFile.readText())
        val array = json.getJSONArray("tabs")
        val workspaceArray = json.optJSONArray("workspaces") ?: JSONArray()
        val workspaces = (0 until workspaceArray.length()).mapNotNull { i ->
            val o = workspaceArray.getJSONObject(i)
            val id = o.optString("id").takeIf { it.isNotEmpty() } ?: return@mapNotNull null
            Workspace(
                id = id,
                name = o.optString("name"),
                icon = WorkspaceIcon.entries.firstOrNull { it.name == o.optString("icon") } ?: WorkspaceIcon.Circle,
                color = WorkspaceColor.entries.firstOrNull { it.name == o.optString("color") } ?: WorkspaceColor.Blue,
                isolated = o.optBoolean("isolated"),
            )
        }.let { list ->
            if (list.none { it.id == Workspace.DEFAULT_ID }) listOf(_workspaces.value.first()) + list else list
        }
        SavedState(
            selectedId = json.optString("selected").takeIf { it.isNotEmpty() },
            tabs = (0 until array.length()).map { i ->
                val o = array.getJSONObject(i)
                SavedTab(
                    id = o.getString("id"),
                    url = o.optString("url"),
                    title = o.optString("title"),
                    sessionState = o.optString("state").takeIf { it.isNotEmpty() && it != "null" },
                    workspaceId = o.optString("workspace").ifEmpty { Workspace.DEFAULT_ID },
                    lastAccessed = o.optLong("lastAccessed", System.currentTimeMillis()),
                    desktopMode = o.optBoolean("desktop", false),
                )
            },
            workspaces = workspaces,
            activeWorkspaceId = json.optString("activeWorkspace").takeIf { it.isNotEmpty() },
        )
    }.getOrNull()

    private data class SavedTab(
        val id: String,
        val url: String,
        val title: String,
        val sessionState: String?,
        val workspaceId: String,
        val lastAccessed: Long,
        val desktopMode: Boolean = false,
    )

    private data class SavedState(
        val selectedId: String?,
        val tabs: List<SavedTab>,
        val workspaces: List<Workspace>,
        val activeWorkspaceId: String?,
    )
    private data class ClosedTab(val state: TabState, val sessionState: String?, val index: Int)
}

internal fun extractCertificateIssuer(certificate: X509Certificate?): String? {
    val dn = certificate?.issuerX500Principal?.name ?: return null
    return parseDistinguishedNameField(dn, "O")
        ?: parseDistinguishedNameField(dn, "CN")
}

internal fun parseDistinguishedNameField(dn: String, key: String): String? {
    val prefix = "$key="
    var i = 0
    while (i < dn.length) {
        while (i < dn.length && (dn[i] == ' ' || dn[i] == ',')) i++
        if (dn.regionMatches(i, prefix, 0, prefix.length, ignoreCase = true)) {
            i += prefix.length
            val sb = StringBuilder()
            var inQuotes = false
            while (i < dn.length) {
                val ch = dn[i]
                if (ch == '\\' && i + 1 < dn.length) {
                    sb.append(dn[i + 1])
                    i += 2
                    continue
                }
                if (ch == '"') {
                    inQuotes = !inQuotes
                    i++
                    continue
                }
                if (!inQuotes && (ch == ',' || ch == '+')) break
                sb.append(ch)
                i++
            }
            return sb.toString().trim().takeIf { it.isNotEmpty() }
        }
        var inQuotes = false
        while (i < dn.length) {
            val ch = dn[i]
            if (ch == '\\' && i + 1 < dn.length) {
                i += 2
                continue
            }
            if (ch == '"') inQuotes = !inQuotes
            if (!inQuotes && ch == ',') {
                i++
                break
            }
            i++
        }
    }
    return null
}
