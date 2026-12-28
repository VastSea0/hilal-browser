package com.vastsea.hilal.browser

import android.content.Context
import android.net.Uri
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import com.vastsea.hilal.R
import com.vastsea.hilal.data.BoostLink
import com.vastsea.hilal.data.HistoryDao
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.with
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.downloads.embeddedFile
import com.vastsea.hilal.downloads.fileNameOf
import com.vastsea.hilal.gecko.await
import com.vastsea.hilal.search.hostOf
import java.io.File
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.GeckoWebExecutor
import org.mozilla.geckoview.StorageController
import org.mozilla.geckoview.WebRequest
import org.mozilla.geckoview.WebResponse

/** What the user is told in a line at the bottom of the screen. */
sealed interface BrowserEvent {
    data object LinkOpened : BrowserEvent
    data class TabsClosed(val count: Int) : BrowserEvent
    data class Downloaded(val fileName: String) : BrowserEvent
    data class DownloadFailed(val fileName: String) : BrowserEvent
}

/** What the browser has kept and can forget; [flags] stand for what of it Gecko keeps. */
enum class BrowsingData(internal val flags: Long) {
    History(0),
    Cookies(StorageController.ClearFlags.COOKIES or StorageController.ClearFlags.DOM_STORAGES or StorageController.ClearFlags.AUTH_SESSIONS),
    Cache(StorageController.ClearFlags.ALL_CACHES),
    Permissions(StorageController.ClearFlags.PERMISSIONS or StorageController.ClearFlags.SITE_SETTINGS),
    Downloads(0),
}

/** The tabs, folders and workspaces, and what is on the screen. */
class TabStore(
    private val context: Context,
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val settings: Settings,
    private val history: HistoryDao,
    private val downloads: DownloadController,
) {
    var tabs by mutableStateOf(emptyList<Tab>())
        private set
    var folders by mutableStateOf(emptyList<TabFolder>())
        private set
    var workspaces by mutableStateOf(
        listOf(Workspace(context.getString(R.string.workspace_default), WorkspaceIcon.Home, WorkspaceColor.Purple, id = Workspace.DEFAULT_ID)),
    )
        private set
    var workspaceId by mutableStateOf(Workspace.DEFAULT_ID)
        private set

    /** The tab on the screen; in a split view the first of the two. */
    var selected by mutableStateOf<Tab?>(null)
        private set
    var second by mutableStateOf<Tab?>(null)
        private set
    var isSecondFocused by mutableStateOf(false)
        private set
    var splitRatio by mutableFloatStateOf(0.5f)

    /** The tab that the address bar, the menu and the keyboard act on. */
    val active: Tab? get() = if (isSecondFocused) second else selected

    val requests = mutableStateListOf<PageRequest>()
    val events = Channel<BrowserEvent>(Channel.BUFFERED)

    /** A Boost whose link was opened. */
    var sharedBoost by mutableStateOf<BoostLink?>(null)

    /** Extensions have to know every session. */
    var onSession: (Tab) -> Unit = {}
    var installAddon: (url: String) -> Unit = {}

    /** Android may end the pages of an app that is not on the screen; they wait until it is back. */
    var isAppVisible = false
        set(value) {
            field = value
            if (value) showPages()
        }

    /** What was closed last, and where in the list it was. */
    private var lastClosed = emptyList<IndexedValue<Tab>>()
    private var shown = emptySet<Tab>()

    // Tabs

    /** The tabs of a workspace with the pinned ones first, as every list shows them. */
    fun tabsOf(workspaceId: String = this.workspaceId): List<Tab> =
        tabs.filter { !it.isPrivate && it.isIn(workspaceId) }.sortedByDescending { it.isPinned }

    val privateTabs: List<Tab> get() = tabs.filter { it.isPrivate }

    /** The tabs among which the one on the screen is. */
    val siblings: List<Tab> get() = if (active?.isPrivate == true) privateTabs else tabsOf()

    /** The tab that is [step] places after the one on the screen. */
    fun neighbor(step: Int): Tab? = siblings.let { it.getOrNull(it.indexOf(active) + step) }

    private fun Tab.isIn(workspaceId: String) = this.workspaceId == workspaceId ||
        isPinned && settings.sharePinnedTabs || folderId != null && settings.shareTabFolders

    fun newTab(
        url: String = "",
        isPrivate: Boolean = false,
        select: Boolean = true,
        parent: Tab? = null,
        workspaceId: String = parent?.workspaceId ?: this.workspaceId,
        folderId: String? = null,
    ): Tab {
        val tab = createTab(isPrivate, workspaceId)
        tab.url = url
        tab.folderId = folderId
        insert(tab, parent)
        if (select) select(tab) else if (url.isNotEmpty()) open(tab)
        return tab
    }

    /** A tab for a page that Gecko opens and loads itself, so it can only be shown after that. */
    fun openWindow(url: String, parent: Tab?, select: Boolean): GeckoSession {
        val tab = createTab(parent?.isPrivate == true, parent?.workspaceId ?: workspaceId)
        tab.url = url
        if (parent?.isPinned == false) tab.folderId = parent.folderId
        insert(tab, parent)
        if (select) scope.launch {
            withTimeoutOrNull(1_000) { while (!tab.session.isOpen) delay(10) }
            select(tab)
        }
        return tab.session
    }

    private fun insert(tab: Tab, parent: Tab?) {
        val index = if (parent == null) tabs.size else tabs.indexOf(parent) + 1
        tabs = tabs.toMutableList().apply { add(index, tab) }
    }

    /** Shows [tab], in the half of a split view that has the focus. */
    fun select(tab: Tab) {
        when {
            tab == selected -> isSecondFocused = false
            tab == second -> isSecondFocused = true
            second == null -> selected = tab
            tab.isPrivate != selected?.isPrivate -> {
                leaveSplit()
                selected = tab
            }
            isSecondFocused -> second = tab
            else -> selected = tab
        }
        tab.lastUsed = System.currentTimeMillis()
        if (!tab.isPrivate && !tab.isIn(workspaceId)) workspaceId = tab.workspaceId
        showPages()
    }

    fun close(tab: Tab) = close(listOf(tab))

    /** Closes the private tabs, or those of the workspace that are not pinned. */
    fun closeAll(isPrivate: Boolean) = close(if (isPrivate) privateTabs else tabsOf().filterNot { it.isPinned })

    private fun close(leaving: List<Tab>) {
        val closed = tabs.withIndex().filter { it.value in leaving }
        if (closed.isEmpty()) return
        remove(leaving)
        lastClosed = closed
        val count = leaving.count { !it.isBlank }
        if (count > 0) events.trySend(BrowserEvent.TabsClosed(count))
    }

    fun undoClose() {
        if (lastClosed.isEmpty()) return
        val restored = tabs.toMutableList()
        for ((index, tab) in lastClosed) {
            if (workspaces.none { it.id == tab.workspaceId }) tab.workspaceId = Workspace.DEFAULT_ID
            if (folders.none { it.id == tab.folderId }) tab.folderId = null
            restored.add(index.coerceAtMost(restored.size), tab)
        }
        tabs = restored
        select(lastClosed.maxBy { it.value.lastUsed }.value)
        lastClosed = emptyList()
    }

    private fun remove(leaving: List<Tab>) {
        lastClosed = emptyList()
        requests.filter { it.tab in leaving }.forEach(::dismiss)
        val other = second?.takeIf { selected in leaving && it !in leaving }
        if (second in leaving || other != null) leaveSplit()
        val current = selected
        if (current != null && current in leaving) {
            val list = siblings
            val next = other
                ?: list.drop(list.indexOf(current)).find { it !in leaving }
                ?: list.lastOrNull { it !in leaving }
                ?: if (current.isPrivate) lastUsedOf(workspaceId) else null
            tabs = tabs - leaving
            if (next != null) select(next) else newTab()
        } else {
            tabs = tabs - leaving
            showPages()
        }
        leaving.forEach { it.session.close() }
    }

    private fun lastUsedOf(workspaceId: String): Tab? {
        val own = tabs.filter { !it.isPrivate && !it.isPinned && it.workspaceId == workspaceId }
        return own.ifEmpty { tabsOf(workspaceId) }.maxByOrNull { it.lastUsed }
    }

    fun setPinned(tab: Tab, pinned: Boolean) {
        if (tab.isPrivate) return
        tab.isPinned = pinned
        if (pinned) tab.folderId = null else changeWorkspace(tab, workspaceId)
    }

    fun dismiss(request: PageRequest) {
        if (requests.remove(request)) request.dismiss()
    }

    // Split view

    fun splitWith(tab: Tab) {
        val first = selected ?: return
        if (tab == first || tab.isPrivate != first.isPrivate) return
        second = tab
        select(tab)
    }

    fun splitWithNewTab(url: String = "") {
        val first = selected ?: return
        splitWith(newTab(url, first.isPrivate, select = false, parent = first))
    }

    fun swapHalves() {
        val first = selected
        selected = second ?: return
        second = first
        isSecondFocused = !isSecondFocused
    }

    /** Leaves the split view with the tab that has the focus on the screen. */
    fun endSplit() {
        selected = active
        leaveSplit()
        showPages()
    }

    private fun leaveSplit() {
        second = null
        isSecondFocused = false
    }

    // Folders

    fun createFolder(name: String, color: WorkspaceColor): TabFolder {
        val folder = TabFolder(name, color, workspaceId)
        folders = folders + folder
        return folder
    }

    fun update(folder: TabFolder) {
        folders = folders.map { if (it.id == folder.id) folder else it }
    }

    fun deleteFolder(folder: TabFolder, closeTabs: Boolean) {
        val members = tabs.filter { it.folderId == folder.id }
        folders = folders - folder
        if (closeTabs) close(members) else members.forEach { it.folderId = null }
    }

    /** The folders that the lists show in this workspace. */
    val shownFolders: List<TabFolder> get() = folders.filter { settings.shareTabFolders || it.workspaceId == workspaceId }

    /** What the lists show below the pinned tabs: every folder with its tabs, and then the other tabs. */
    fun rowsOf(isPrivate: Boolean): List<TabRow> {
        if (isPrivate) return privateTabs
        val folders = shownFolders
        val byFolder = tabsOf().filterNot { it.isPinned }.groupBy { tab -> folders.find { it.id == tab.folderId } }
        return folders.flatMap { listOf(it) + if (it.collapsed) emptyList() else byFolder[it].orEmpty() } + byFolder[null].orEmpty()
    }

    fun moveToFolder(tab: Tab, folder: TabFolder?) {
        if (tab.isPrivate) return
        if (folder != null) {
            tab.isPinned = false
            changeWorkspace(tab, folder.workspaceId)
        }
        tab.folderId = folder?.id
    }

    // Workspaces

    val workspace: Workspace get() = workspaces.first { it.id == workspaceId }

    fun switchTo(workspace: Workspace) {
        leaveSplit()
        workspaceId = workspace.id
        val tab = lastUsedOf(workspace.id)
        if (tab != null) select(tab) else newTab()
    }

    /** Switches to the workspace that is [step] places further, and around at the end. */
    fun switchWorkspace(step: Int) =
        switchTo(workspaces[(workspaces.indexOf(workspace) + step).mod(workspaces.size)])

    fun add(workspace: Workspace) {
        workspaces = workspaces + workspace
    }

    fun update(workspace: Workspace) {
        val old = workspaces.first { it.id == workspace.id }
        workspaces = workspaces.map { if (it.id == workspace.id) workspace else it }
        if (old.contextId != workspace.contextId) {
            tabs.filter { !it.isPrivate && it.workspaceId == workspace.id }.forEach(::renewSession)
            clearData(old)
        }
    }

    fun delete(workspace: Workspace) {
        if (workspace.id == Workspace.DEFAULT_ID) return
        if (workspace.id == workspaceId) switchTo(workspaces.first { it.id == Workspace.DEFAULT_ID })
        remove(tabs.filter { !it.isPrivate && it.workspaceId == workspace.id })
        folders = folders.filter { it.workspaceId != workspace.id }
        workspaces = workspaces - workspace
        clearData(workspace)
    }

    private fun clearData(workspace: Workspace) {
        workspace.contextId?.let(runtime.storageController::clearDataForSessionContext)
    }

    fun moveTo(workspace: Workspace, tab: Tab) {
        if (tab.isPrivate || tab.workspaceId == workspace.id) return
        val wasSelected = tab == active
        if (!settings.shareTabFolders) tab.folderId = null
        changeWorkspace(tab, workspace.id)
        if (wasSelected && !tab.isIn(workspaceId)) {
            leaveSplit()
            val next = lastUsedOf(workspaceId)
            if (next != null) select(next) else newTab()
        }
    }

    private fun changeWorkspace(tab: Tab, id: String) {
        val old = contextIdOf(tab.workspaceId)
        tab.workspaceId = id
        if (contextIdOf(id) != old) renewSession(tab)
    }

    private fun contextIdOf(workspaceId: String) = workspaces.find { it.id == workspaceId }?.contextId

    // Pages

    fun load(tab: Tab, url: String) {
        val boost = BoostLink.from(url)
        if (boost != null) {
            sharedBoost = boost
            return
        }
        tab.error = null
        tab.url = url
        if (tab.session.isOpen) tab.session.loadUri(url) else open(tab)
    }

    /** Opens a link that another app sent. */
    fun openLink(url: String) {
        val boost = BoostLink.from(url)
        if (boost != null) sharedBoost = boost else newTab(url)
        events.trySend(BrowserEvent.LinkOpened)
    }

    /** Loads the page again after an error. */
    fun retry(tab: Tab) {
        tab.error = null
        if (tab.session.isOpen) {
            tab.session.load(GeckoSession.Loader().uri(tab.url).flags(GeckoSession.LOAD_FLAGS_BYPASS_CACHE))
        } else {
            showPages()
        }
    }

    /** Opens a site that does not support HTTPS. Gecko lets only its error page do that, with JavaScript. */
    fun openInsecure(tab: Tab) = tab.session.loadUri("javascript:document.reloadWithHttpsOnlyException()")

    fun setDesktop(tab: Tab, isDesktop: Boolean) {
        tab.isDesktop = isDesktop
        tab.session.settings.userAgentMode = userAgentMode(isDesktop)
        tab.session.settings.viewportMode = viewportMode(isDesktop)
        reload(tab)
    }

    fun setTrackersAllowed(host: String, allowed: Boolean) {
        settings.trackersAllowedOn = settings.trackersAllowedOn.with(host, allowed)
        for (tab in tabs) {
            if (hostOf(tab.url) == host) {
                tab.session.settings.useTrackingProtection = !allowed
                if (tab in shown) reload(tab)
            }
        }
    }

    /** What the user has allowed or forbidden the site in [tab]. */
    suspend fun permissionsOf(tab: Tab): List<ContentPermission> {
        val contextId = if (tab.isPrivate) null else contextIdOf(tab.workspaceId)
        return runtime.storageController.getPermissions(tab.url, contextId, tab.isPrivate).await().orEmpty()
            .filter { it.value != ContentPermission.VALUE_PROMPT }
    }

    /** Makes the site ask again. */
    fun reset(permission: ContentPermission) =
        runtime.storageController.setPermission(permission, ContentPermission.VALUE_PROMPT)

    /** Signs the user out of [host] and removes what it stored. */
    fun clearSiteData(host: String) {
        val data = BrowsingData.Cookies.flags
        val storage = runtime.storageController
        GeckoResult.allOf(storage.clearDataFromBaseDomain(host, data), storage.clearDataFromHost(host, data)).accept {
            shown.filter { hostOf(it.url) == host }.forEach(::reload)
        }
    }

    fun clear(data: Set<BrowsingData>) {
        scope.launch {
            if (BrowsingData.History in data) history.deleteSince(0)
            if (BrowsingData.Downloads in data) downloads.forget()
        }
        runtime.storageController.clearData(data.fold(0L) { flags, kind -> flags or kind.flags })
        if (BrowsingData.Cookies in data) workspaces.forEach(::clearData)
    }

    private fun reload(tab: Tab) {
        if (tab.session.isOpen && !tab.isBlank && !tab.isOpening) tab.session.reload(GeckoSession.LOAD_FLAGS_BYPASS_CACHE)
    }

    fun download(url: String, tab: Tab) {
        if (url.startsWith("data:")) return save(embeddedFile(url), tab.isPrivate)
        val failed = BrowserEvent.DownloadFailed(Uri.parse(url).lastPathSegment ?: url)
        // Gecko takes no other addresses, for example those of add-ons.
        if (!url.startsWith("http") && !url.startsWith("blob:")) {
            events.trySend(failed)
            return
        }
        // The cookies of an isolated workspace cannot be sent here, and the others must not be.
        val flags = when {
            tab.isPrivate -> GeckoWebExecutor.FETCH_FLAGS_PRIVATE
            contextIdOf(tab.workspaceId) != null -> GeckoWebExecutor.FETCH_FLAGS_ANONYMOUS
            else -> GeckoWebExecutor.FETCH_FLAGS_NONE
        }
        val request = WebRequest.Builder(url).referrer(tab.url).build()
        GeckoWebExecutor(runtime).fetch(request, flags).accept(
            { response -> if (response == null || response.statusCode >= 400) events.trySend(failed) else save(response, tab.isPrivate) },
            { events.trySend(failed) },
        )
    }

    internal fun save(response: WebResponse, isPrivate: Boolean) {
        if (response.headers["content-type"]?.startsWith("application/x-xpinstall") == true) {
            response.body?.close()
            installAddon(response.uri)
            return
        }
        val name = fileNameOf(response)
        scope.launch {
            val isSaved = downloads.save(response, name, isPrivate)
            events.send(if (isSaved) BrowserEvent.Downloaded(name) else BrowserEvent.DownloadFailed(name))
        }
    }

    // Sessions

    private fun createTab(isPrivate: Boolean, workspaceId: String, id: String? = null, isDesktop: Boolean = false): Tab {
        val session = newSession(isPrivate, workspaceId, isDesktop)
        val tab = if (id == null) Tab(session, isPrivate, workspaceId) else Tab(session, isPrivate, workspaceId, id)
        tab.isDesktop = isDesktop
        connect(tab)
        return tab
    }

    private fun newSession(isPrivate: Boolean, workspaceId: String, isDesktop: Boolean) = GeckoSession(
        GeckoSessionSettings.Builder()
            .usePrivateMode(isPrivate)
            .contextId(if (isPrivate) null else contextIdOf(workspaceId))
            .userAgentMode(userAgentMode(isDesktop))
            .viewportMode(viewportMode(isDesktop))
            .useTrackingProtection(true)
            .suspendMediaWhenInactive(false)
            .build(),
    )

    private fun connect(tab: Tab) {
        val page = PageDelegate(tab, this, settings, history, scope)
        val questions = QuestionDelegate(tab, this, settings, context)
        tab.session.apply {
            navigationDelegate = page
            progressDelegate = page
            contentDelegate = page
            historyDelegate = page
            contentBlockingDelegate = page
            promptDelegate = questions
            permissionDelegate = questions
        }
        onSession(tab)
    }

    /** The cookies that a session uses are set when it is made. */
    private fun renewSession(tab: Tab) {
        tab.session.close()
        tab.session = newSession(tab.isPrivate, tab.workspaceId, tab.isDesktop)
        connect(tab)
        if (tab in shown) showPages()
    }

    private fun open(tab: Tab) {
        if (tab.session.isOpen) return
        tab.isOpening = !tab.isBlank
        tab.session.open(runtime)
        load(tab)
    }

    private fun load(tab: Tab) {
        val state = tab.pageState?.let(GeckoSession.SessionState::fromString)
        if (state != null) tab.session.restoreState(state) else if (!tab.isBlank) tab.session.loadUri(tab.url)
    }

    /** For pages that waited for an add-on when it was replaced. The engine never goes on with them. */
    fun loadUnfinishedAgain() {
        for (tab in tabs.filter { it.session.isOpen }) {
            if (tab.isOpening) load(tab) else if (tab.isLoading) tab.session.loadUri(tab.url)
        }
    }

    /** Opens the pages on the screen and lets the others rest. */
    internal fun showPages() {
        if (!isAppVisible) return
        val visible = setOfNotNull(selected, second)
        for (tab in shown - visible) {
            if (!tab.session.isOpen) continue
            tab.session.setActive(false)
            runtime.webExtensionController.setTabActive(tab.session, false)
        }
        for (tab in visible) {
            if (tab.error == PageError.Crashed) continue
            open(tab)
            tab.session.setActive(true)
            if (tab == active) runtime.webExtensionController.setTabActive(tab.session, true)
        }
        shown = visible
    }

    // Saving

    /** Brings back the tabs of the last time, and keeps them saved from then on. */
    suspend fun restore() {
        val file = SavedTabsFile(File(context.filesDir, "tabs.json"))
        restore(withContext(Dispatchers.IO) { file.read() })
        scope.launch {
            snapshotFlow(::toSave).conflate().collect {
                withContext(Dispatchers.IO) { file.write(it) }
                delay(1_000)
            }
        }
    }

    private fun restore(saved: SavedTabs) {
        workspaces = workspaces.filter { own -> saved.workspaces.none { it.id == own.id } } + saved.workspaces
        folders = saved.folders.filter { folder -> workspaces.any { it.id == folder.workspaceId } }
        workspaceId = saved.workspaceId.takeIf { id -> workspaces.any { it.id == id } } ?: Workspace.DEFAULT_ID
        splitRatio = saved.splitRatio
        tabs = saved.tabs.map {
            val workspace = workspaces.find { workspace -> workspace.id == it.workspaceId }
            createTab(false, workspace?.id ?: Workspace.DEFAULT_ID, it.id, it.isDesktop).apply {
                url = it.url
                title = it.title
                pageState = it.pageState
                folderId = it.folderId?.takeIf { id -> folders.any { folder -> folder.id == id } }
                isPinned = it.isPinned
                lastUsed = it.lastUsed
            }
        }
        val first = tabs.find { it.id == saved.selectedId } ?: lastUsedOf(workspaceId)
        if (first == null) newTab() else select(first)
        second = tabs.find { it.id == saved.secondId && it != selected }
        showPages()
    }

    private fun toSave(): SavedTabs {
        val kept = tabs.filterNot { it.isPrivate }
        return SavedTabs(
            tabs = kept.map {
                SavedTab(it.id, it.url, it.title, it.pageState, it.workspaceId, it.folderId, it.isPinned, it.isDesktop, it.lastUsed)
            },
            folders = folders,
            workspaces = workspaces,
            workspaceId = workspaceId,
            selectedId = selected?.takeUnless { it.isPrivate }?.id,
            secondId = second?.takeUnless { it.isPrivate }?.id,
            splitRatio = splitRatio,
        )
    }
}

private fun userAgentMode(isDesktop: Boolean) =
    if (isDesktop) GeckoSessionSettings.USER_AGENT_MODE_DESKTOP else GeckoSessionSettings.USER_AGENT_MODE_MOBILE

private fun viewportMode(isDesktop: Boolean) =
    if (isDesktop) GeckoSessionSettings.VIEWPORT_MODE_DESKTOP else GeckoSessionSettings.VIEWPORT_MODE_MOBILE
