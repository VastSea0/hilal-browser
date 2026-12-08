package com.vastsea.hilal.browser

import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.await
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.BoostShareClient
import com.vastsea.hilal.data.HistoryDao
import com.vastsea.hilal.data.PrivacyProfile
import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.data.SharedBoostRef
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.gecko.GeckoProvider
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
import org.mozilla.geckoview.WebRequestError
import org.mozilla.geckoview.WebResponse
import java.io.File
import java.security.cert.X509Certificate
import java.util.UUID

sealed interface BrowserEvent {
    data class OpenExternal(val uri: Uri) : BrowserEvent
    data class DownloadStarted(val fileName: String) : BrowserEvent
    data class DownloadFailed(val fileName: String) : BrowserEvent
    data class TabClosed(val title: String, val isPrivate: Boolean) : BrowserEvent
    data class SharedBoostDetected(val ref: SharedBoostRef) : BrowserEvent
}

/** Owns every tab, pinned tab, tab folder, workspace, split view, and page requests. */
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

    private val _splitSecondaryId = MutableStateFlow<String?>(null)
    val splitSecondaryId: StateFlow<String?> = _splitSecondaryId.asStateFlow()

    private val _splitRatio = MutableStateFlow(0.5f)
    val splitRatio: StateFlow<Float> = _splitRatio.asStateFlow()

    private val _splitFocusedSecondary = MutableStateFlow(false)
    val splitFocusedSecondary: StateFlow<Boolean> = _splitFocusedSecondary.asStateFlow()

    private val _requests = MutableStateFlow<List<PageRequest>>(emptyList())
    val requests: StateFlow<List<PageRequest>> = _requests.asStateFlow()

    private val _thumbnails = MutableStateFlow<Map<String, ImageBitmap>>(emptyMap())
    val thumbnails: StateFlow<Map<String, ImageBitmap>> = _thumbnails.asStateFlow()

    private val _events = MutableSharedFlow<BrowserEvent>(extraBufferCapacity = 12)
    val events: SharedFlow<BrowserEvent> = _events.asSharedFlow()

    private val _workspaces = MutableStateFlow(listOf(Workspace.default(context.getString(R.string.workspace_default))))
    val workspaces: StateFlow<List<Workspace>> = _workspaces.asStateFlow()

    private val _folders = MutableStateFlow<List<TabFolder>>(emptyList())
    val folders: StateFlow<List<TabFolder>> = _folders.asStateFlow()

    private val _activeWorkspaceId = MutableStateFlow(Workspace.DEFAULT_ID)
    val activeWorkspaceId: StateFlow<String> = _activeWorkspaceId.asStateFlow()

    private var recentlyClosed: ClosedTab? = null
    private var persistJob: Job? = null
    private val stateFile = File(context.filesDir, "tabs.json")
    private var restored = false

    val selected: Tab? get() = _tabs.value.firstOrNull { it.id == _selectedId.value }

    val splitSecondary: Tab? get() = _splitSecondaryId.value?.let(::tab)

    /** The pane currently receiving address bar, menu, and keyboard actions. */
    val activeTab: Tab?
        get() {
            val sec = splitSecondary
            return if (sec != null && _splitFocusedSecondary.value) sec else selected
        }

    fun tab(id: String): Tab? = _tabs.value.firstOrNull { it.id == id }

    fun workspace(id: String): Workspace? = _workspaces.value.firstOrNull { it.id == id }

    fun folder(id: String): TabFolder? = _folders.value.firstOrNull { it.id == id }

    /** Restores the last session once per process. Leaves one blank tab if nothing was saved. */
    suspend fun restore() {
        if (restored) return
        restored = true
        val defaultWs = _workspaces.value.first()
        val saved = withContext(Dispatchers.IO) {
            if (!stateFile.exists()) null
            else TabSessionCodec.decode(stateFile.readText(), defaultWs)
        }
        if (saved != null && saved.workspaces.isNotEmpty()) {
            _workspaces.value = saved.workspaces
        }
        if (saved != null) {
            _folders.value = saved.folders.filter { workspace(it.workspaceId) != null }
            _splitRatio.value = saved.splitRatio.coerceIn(0.25f, 0.75f)
        }
        _activeWorkspaceId.value = saved?.activeWorkspaceId?.takeIf { workspace(it) != null } ?: Workspace.DEFAULT_ID
        if (saved == null || saved.tabs.isEmpty()) {
            newTab()
            return
        }
        val validFolderIds = _folders.value.map { it.id }.toSet()
        val restoredTabs = saved.tabs.map { entry ->
            createTab(
                id = entry.id,
                isPrivate = false,
                initial = TabState(
                    id = entry.id,
                    url = entry.url,
                    title = entry.title,
                    desktopMode = entry.desktopMode,
                    isPinned = entry.isPinned,
                    folderId = entry.folderId?.takeIf { !entry.isPinned && it in validFolderIds },
                    workspaceId = entry.workspaceId.takeIf { workspace(it) != null } ?: Workspace.DEFAULT_ID,
                    lastAccessed = entry.lastAccessed,
                ),
            ).also { tab ->
                tab.sessionState = entry.sessionState
                if (entry.sessionState == null) tab.pendingUrl = entry.url
            }
        }
        _tabs.value = restoredTabs
        val inActive = visibleTabsFrom(restoredTabs, isPrivate = false, workspaceId = _activeWorkspaceId.value)
        val selectedId = saved.selectedId?.takeIf { id -> restoredTabs.any { it.id == id } }
            ?: inActive.maxByOrNull { it.current.lastAccessed }?.id
        if (selectedId != null) select(selectedId) else newTab()

        val restoredSecondary = saved.splitSecondaryId
            ?.takeIf { it != _selectedId.value && restoredTabs.any { t -> t.id == it } }
        if (restoredSecondary != null) {
            openInSplitView(restoredSecondary)
        }
    }

    fun newTab(
        url: String? = null,
        isPrivate: Boolean = false,
        select: Boolean = true,
        parentId: String? = null,
        workspaceId: String = _activeWorkspaceId.value,
        folderId: String? = null,
    ): Tab {
        val id = UUID.randomUUID().toString()
        val validFolder = if (!isPrivate && folderId != null && folder(folderId) != null) folderId else null
        val tab = createTab(
            id,
            isPrivate,
            TabState(
                id = id,
                url = url ?: "",
                isPrivate = isPrivate,
                workspaceId = workspaceId,
                folderId = validFolder,
            ),
        )
        tab.pendingUrl = url
        insertTab(tab, parentId)
        if (select) select(tab.id) else if (url != null) ensureOpen(tab)
        schedulePersist()
        return tab
    }

    fun adoptSession(url: String?, isPrivate: Boolean, parentId: String?, select: Boolean): GeckoSession {
        val id = UUID.randomUUID().toString()
        val parentTab = parentId?.let(::tab)
        val workspaceId = parentTab?.current?.workspaceId ?: _activeWorkspaceId.value
        val folderId = if (!isPrivate && parentTab?.current?.isPinned != true) parentTab?.current?.folderId else null
        val child = createTab(
            id,
            isPrivate,
            TabState(id = id, url = url.orEmpty(), workspaceId = workspaceId, folderId = folderId),
        )
        insertTab(child, parentId)
        if (select) {
            if (_splitSecondaryId.value != null && _splitFocusedSecondary.value) {
                openInSplitView(id)
            } else {
                selected?.let { prev ->
                    if (prev.id != _splitSecondaryId.value) {
                        prev.session.setActive(false)
                        if (prev.session.isOpen) runCatching { runtime.webExtensionController.setTabActive(prev.session, false) }
                    }
                }
                _selectedId.value = id
                if (!isPrivate) _activeWorkspaceId.value = workspaceId
            }
        }
        schedulePersist()
        return child.session
    }

    /** Selects a tab; if Split View is active and secondary pane is focused, loads/switches that pane. */
    fun select(id: String) {
        val tab = tab(id) ?: return
        if (_splitSecondaryId.value != null) {
            if (id == _splitSecondaryId.value) {
                _splitFocusedSecondary.value = true
                ensureOpen(tab)
                tab.session.setActive(true)
                tab.update { it.copy(lastAccessed = System.currentTimeMillis()) }
                schedulePersist()
                return
            }
            if (_splitFocusedSecondary.value && id != _selectedId.value && tab.current.isPrivate == (selected?.current?.isPrivate == true)) {
                openInSplitView(id)
                return
            }
            if (tab.current.isPrivate != (selected?.current?.isPrivate == true)) {
                closeSplitView()
            }
        }
        val previous = selected
        if (previous != null && previous.id != id && previous.id != _splitSecondaryId.value) {
            previous.session.setActive(false)
            if (previous.session.isOpen) {
                runCatching { runtime.webExtensionController.setTabActive(previous.session, false) }
            }
        }
        ensureOpen(tab)
        tab.session.setActive(true)
        runCatching { runtime.webExtensionController.setTabActive(tab.session, true) }
        tab.update { it.copy(lastAccessed = System.currentTimeMillis()) }
        if (!tab.current.isPrivate && !(tab.current.isPinned && settings.current.sharePinnedTabs) &&
            !(tab.current.folderId != null && settings.current.shareTabFolders)
        ) {
            _activeWorkspaceId.value = tab.current.workspaceId
        }
        _selectedId.value = id
        _splitFocusedSecondary.value = false
        schedulePersist()
    }

    /** Tabs shown together: private tabs, or normal tabs visible in [workspaceId] (including shared pinned/folders). */
    fun visibleTabs(isPrivate: Boolean, workspaceId: String = _activeWorkspaceId.value): List<Tab> =
        visibleTabsFrom(_tabs.value, isPrivate, workspaceId)

    private fun visibleTabsFrom(source: List<Tab>, isPrivate: Boolean, workspaceId: String): List<Tab> {
        val sharePinned = settings.current.sharePinnedTabs
        val shareFolders = settings.current.shareTabFolders
        val validFolderIds = _folders.value.map { it.id }.toSet()
        val matching = source.filter {
            it.belongsTo(isPrivate, workspaceId, sharePinned, shareFolders, validFolderIds)
        }
        if (isPrivate) return matching
        val pinned = matching.filter { it.current.isPinned }
        val unpinned = matching.filterNot { it.current.isPinned }
        return pinned + unpinned
    }

    fun visibleFolders(workspaceId: String = _activeWorkspaceId.value): List<TabFolder> =
        if (settings.current.shareTabFolders) _folders.value
        else _folders.value.filter { it.workspaceId == workspaceId }

    fun setPinned(tabId: String, pinned: Boolean) {
        val target = tab(tabId) ?: return
        if (target.current.isPrivate) return
        target.update {
            it.copy(
                isPinned = pinned,
                folderId = if (pinned) null else it.folderId,
                workspaceId = if (!pinned) _activeWorkspaceId.value else it.workspaceId,
            )
        }
        schedulePersist()
    }

    fun createFolder(
        name: String,
        color: WorkspaceColor = WorkspaceColor.Blue,
        workspaceId: String = _activeWorkspaceId.value,
        initialTabId: String? = null,
    ): TabFolder {
        val cleanName = name.trim().ifEmpty { "Folder" }
        val folder = TabFolder.create(cleanName, color, workspaceId)
        _folders.update { it + folder }
        if (initialTabId != null) {
            setTabFolder(initialTabId, folder.id)
        }
        schedulePersist()
        return folder
    }

    fun updateFolder(id: String, name: String, color: WorkspaceColor) {
        val existing = folder(id) ?: return
        val updated = existing.copy(name = name.trim().ifEmpty { existing.name }, color = color)
        _folders.update { list -> list.map { if (it.id == id) updated else it } }
        schedulePersist()
    }

    fun toggleFolderCollapsed(id: String) {
        _folders.update { list ->
            list.map { if (it.id == id) it.copy(collapsed = !it.collapsed) else it }
        }
        schedulePersist()
    }

    fun deleteFolder(id: String, closeTabs: Boolean = false) {
        if (folder(id) == null) return
        val memberIds = _tabs.value.filter { it.current.folderId == id }.map { it.id }
        _folders.update { list -> list.filterNot { it.id == id } }
        if (closeTabs) {
            memberIds.forEach { close(it, notify = false) }
        } else {
            _tabs.value.forEach { tab ->
                if (tab.current.folderId == id) {
                    tab.update { it.copy(folderId = null) }
                }
            }
        }
        schedulePersist()
    }

    fun setTabFolder(tabId: String, folderId: String?) {
        val target = tab(tabId) ?: return
        if (target.current.isPrivate) return
        val validFolder = folderId?.let(::folder)
        target.update {
            it.copy(
                folderId = validFolder?.id,
                isPinned = if (validFolder != null) false else it.isPinned,
                workspaceId = validFolder?.workspaceId ?: it.workspaceId,
            )
        }
        schedulePersist()
    }

    // --- Split View ---

    fun openInSplitView(secondaryTabId: String) {
        val primary = selected ?: return
        val secondary = tab(secondaryTabId) ?: return
        if (primary.id == secondary.id || primary.current.isPrivate != secondary.current.isPrivate) return
        val prevSec = splitSecondary
        if (prevSec != null && prevSec.id != secondary.id && prevSec.id != primary.id) {
            prevSec.session.setActive(false)
        }
        ensureOpen(primary)
        ensureOpen(secondary)
        primary.session.setActive(true)
        secondary.session.setActive(true)
        secondary.update { it.copy(lastAccessed = System.currentTimeMillis()) }
        _splitSecondaryId.value = secondary.id
        _splitFocusedSecondary.value = true
        schedulePersist()
    }

    fun startSplitWithNewTab(url: String? = null): Tab? {
        val primary = selected ?: return null
        val created = newTab(
            url = url,
            isPrivate = primary.current.isPrivate,
            select = false,
            parentId = primary.id,
            workspaceId = _activeWorkspaceId.value,
        )
        openInSplitView(created.id)
        return created
    }

    fun swapSplitPanes() {
        val pri = _selectedId.value ?: return
        val sec = _splitSecondaryId.value ?: return
        _selectedId.value = sec
        _splitSecondaryId.value = pri
        _splitFocusedSecondary.value = !_splitFocusedSecondary.value
        schedulePersist()
    }

    fun closeSplitView(promoteSecondary: Boolean = false) {
        val sec = splitSecondary
        val pri = selected
        _splitSecondaryId.value = null
        _splitFocusedSecondary.value = false
        if (promoteSecondary && sec != null) {
            if (pri != null && pri.id != sec.id) pri.session.setActive(false)
            _selectedId.value = sec.id
            sec.session.setActive(true)
        } else {
            sec?.session?.setActive(false)
            pri?.session?.setActive(true)
        }
        schedulePersist()
    }

    fun setSplitRatio(ratio: Float) {
        _splitRatio.value = ratio.coerceIn(0.25f, 0.75f)
        schedulePersist()
    }

    fun setSplitFocus(secondary: Boolean) {
        if (_splitSecondaryId.value == null) {
            _splitFocusedSecondary.value = false
            return
        }
        _splitFocusedSecondary.value = secondary
        val target = if (secondary) splitSecondary else selected
        target?.let {
            ensureOpen(it)
            it.session.setActive(true)
            if (it.session.isOpen) {
                runCatching { runtime.webExtensionController.setTabActive(it.session, true) }
            }
        }
    }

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

        if (_splitSecondaryId.value == id) {
            _splitSecondaryId.value = null
            _splitFocusedSecondary.value = false
        } else if (_selectedId.value == id && _splitSecondaryId.value != null) {
            val promotedId = _splitSecondaryId.value
            _splitSecondaryId.value = null
            _splitFocusedSecondary.value = false
            if (promotedId != null && remaining.any { it.id == promotedId }) {
                select(promotedId)
            }
        }

        if (_selectedId.value == id) {
            val group = visibleTabsFrom(remaining, tab.current.isPrivate, _activeWorkspaceId.value)
            val prevVisible = visibleTabsFrom(list, tab.current.isPrivate, _activeWorkspaceId.value)
            val groupIndex = prevVisible.indexOf(tab).coerceAtLeast(0)
            val next = group.getOrNull(groupIndex.coerceAtMost(group.lastIndex))
            when {
                next != null -> select(next.id)
                !tab.current.isPrivate && workspace(_activeWorkspaceId.value) != null ->
                    newTab(workspaceId = _activeWorkspaceId.value)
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
        val folderId = closed.state.folderId?.takeIf { folder(it) != null }
        val tab = createTab(
            id,
            closed.state.isPrivate,
            closed.state.copy(
                id = id,
                isLoading = false,
                progress = 0,
                workspaceId = workspaceId,
                folderId = folderId,
                pageError = null,
            ),
        )
        tab.sessionState = closed.sessionState
        if (closed.sessionState == null) tab.pendingUrl = closed.state.url
        _tabs.update { list -> list.toMutableList().apply { add(closed.index.coerceIn(0, size), tab) } }
        select(id)
    }

    /** Closes every private tab, or every unpinned tab of the active workspace. */
    fun closeAll(isPrivate: Boolean) {
        val targets = if (isPrivate) {
            visibleTabs(isPrivate = true)
        } else {
            visibleTabs(isPrivate = false).filterNot { it.current.isPinned }
        }
        targets.forEach { close(it.id) }
        recentlyClosed = null
    }

    /** Makes [id] active and selects its most recently used tab, opening a blank one if it has none. */
    fun switchWorkspace(id: String) {
        if (workspace(id) == null) return
        if (_splitSecondaryId.value != null) {
            closeSplitView()
        }
        _activeWorkspaceId.value = id
        val ownTabs = _tabs.value.filter { !it.current.isPrivate && !it.current.isPinned && it.current.workspaceId == id }
        val target = (ownTabs.ifEmpty { visibleTabs(isPrivate = false, workspaceId = id) })
            .maxByOrNull { it.current.lastAccessed }
        if (target != null) select(target.id) else newTab(workspaceId = id)
    }

    fun switchAdjacentWorkspace(step: Int) {
        val list = _workspaces.value
        if (list.size <= 1) return
        val curIndex = list.indexOfFirst { it.id == _activeWorkspaceId.value }.coerceAtLeast(0)
        val nextIndex = ((curIndex + step) % list.size + list.size) % list.size
        switchWorkspace(list[nextIndex].id)
    }

    fun createWorkspace(name: String, icon: WorkspaceIcon, color: WorkspaceColor, isolated: Boolean): Workspace {
        val workspace = Workspace.create(name, icon, color, isolated)
        _workspaces.update { it + workspace }
        switchWorkspace(workspace.id)
        return workspace
    }

    fun ensureStarterWorkspaces(personalName: String, workName: String, studyName: String) {
        val defaultWs = workspace(Workspace.DEFAULT_ID)
        if (defaultWs != null && (defaultWs.name.equals("Default", ignoreCase = true) || defaultWs.name.equals("Varsayılan", ignoreCase = true))) {
            updateWorkspace(defaultWs.id, personalName, WorkspaceIcon.Home, defaultWs.color, isolated = false)
        }
        ensureStarterWorkspaces(
            listOf(
                Workspace.create(workName, WorkspaceIcon.Work, WorkspaceColor.Turquoise, isolated = true),
                Workspace.create(studyName, WorkspaceIcon.School, WorkspaceColor.Green, isolated = true),
            ),
        )
    }

    fun ensureStarterWorkspaces(starters: List<Workspace>) {
        var changed = false
        val currentNames = _workspaces.value.map { it.name.lowercase() }.toMutableSet()
        val additions = ArrayList<Workspace>()
        for (starter in starters) {
            if (starter.name.lowercase() !in currentNames) {
                additions.add(starter)
                currentNames.add(starter.name.lowercase())
                changed = true
            }
        }
        if (changed) {
            _workspaces.update { it + additions }
            schedulePersist()
        }
    }

    fun updateWorkspace(id: String, name: String, icon: WorkspaceIcon, color: WorkspaceColor, isolated: Boolean) {
        val old = workspace(id) ?: return
        val updated = old.copy(name = name.trim().ifEmpty { old.name }, icon = icon, color = color, isolated = isolated)
        _workspaces.update { list -> list.map { if (it.id == id) updated else it } }
        if (old.contextId != updated.contextId) {
            old.contextId?.let { runtime.storageController.clearDataForSessionContext(it) }
            _tabs.value.filter { !it.current.isPrivate && it.current.workspaceId == id }.forEach(::rebuild)
        }
        schedulePersist()
    }

    fun deleteWorkspace(id: String) {
        val workspace = workspace(id) ?: return
        if (id == Workspace.DEFAULT_ID) return
        if (_activeWorkspaceId.value == id) switchWorkspace(Workspace.DEFAULT_ID)
        _folders.update { list -> list.filterNot { it.workspaceId == id } }
        _tabs.value.filter { !it.current.isPrivate && it.current.workspaceId == id }.forEach { close(it.id, notify = false) }
        recentlyClosed = null
        _workspaces.update { list -> list.filterNot { it.id == id } }
        workspace.contextId?.let { runtime.storageController.clearDataForSessionContext(it) }
        schedulePersist()
    }

    fun moveToWorkspace(tabId: String, workspaceId: String) {
        val tab = tab(tabId) ?: return
        val target = workspace(workspaceId) ?: return
        if (tab.current.isPrivate || tab.current.workspaceId == workspaceId) return
        val oldContext = workspace(tab.current.workspaceId)?.contextId
        val wasSelected = _selectedId.value == tabId
        val folderBelongsToTarget = tab.current.folderId?.let(::folder)?.workspaceId == workspaceId
        tab.update {
            it.copy(
                workspaceId = workspaceId,
                folderId = if (folderBelongsToTarget || settings.current.shareTabFolders) it.folderId else null,
            )
        }
        if (oldContext != target.contextId) rebuild(tab)
        if (wasSelected && !tab.current.isPinned) {
            val stay = visibleTabs(isPrivate = false).maxByOrNull { it.current.lastAccessed }
            if (stay != null) select(stay.id) else newTab()
        }
        schedulePersist()
    }

    private fun Tab.belongsTo(
        isPrivate: Boolean,
        workspaceId: String,
        sharePinned: Boolean,
        shareFolders: Boolean,
        validFolderIds: Set<String>,
    ): Boolean {
        if (current.isPrivate != isPrivate) return false
        if (isPrivate) return true
        if (current.isPinned && sharePinned) return true
        if (current.folderId != null && shareFolders && current.folderId in validFolderIds) return true
        return current.workspaceId == workspaceId
    }

    fun load(id: String, url: String) {
        BoostShareClient.parseShareReference(url)?.let { ref ->
            _events.tryEmit(BrowserEvent.SharedBoostDetected(ref))
            return
        }
        val tab = tab(id) ?: return
        ensureOpen(tab)
        tab.update { it.copy(url = url, pageError = null) }
        tab.session.loadUri(url)
    }

    fun retryFailedLoad(id: String) {
        val tab = tab(id) ?: return
        val failedUrl = tab.current.pageError?.url ?: tab.current.url
        if (failedUrl.isBlank()) return
        ensureOpen(tab)
        tab.update { it.copy(url = failedUrl, pageError = null, isLoading = true, progress = 5) }
        tab.session.load(
            GeckoSession.Loader()
                .uri(failedUrl)
                .flags(GeckoSession.LOAD_FLAGS_BYPASS_CACHE),
        )
    }

    fun updateSiteThemeColor(url: String, host: String, colorArgb: Long?) {
        val normHost = BoostRepository.normalizeHost(host)
        _tabs.value.forEach { openTab ->
            val tabUrl = openTab.current.url
            val tabHost = BoostRepository.normalizeHost(InputResolver.host(tabUrl))
            if ((url.isNotEmpty() && tabUrl == url) || (normHost != null && tabHost == normHost)) {
                if (openTab.current.siteThemeColor != colorArgb) {
                    openTab.update { it.copy(siteThemeColor = colorArgb) }
                }
            }
        }
    }

    fun syncPrivacyProfileToSessions(profile: PrivacyProfile) {
        val allowJs = GeckoProvider.specForProfile(profile).allowJavaScript
        _tabs.value.forEach { openTab ->
            if (openTab.session.settings.allowJavascript != allowJs) {
                openTab.session.settings.allowJavascript = allowJs
                if (!openTab.current.isBlank && openTab.session.isOpen) {
                    openTab.session.reload()
                }
            }
        }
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
    ): GeckoSession {
        val allowJs = GeckoProvider.specForProfile(settings.current.privacyProfile).allowJavaScript
        return GeckoSession(
            GeckoSessionSettings.Builder()
                .usePrivateMode(isPrivate)
                .contextId(if (isPrivate) null else workspace(workspaceId)?.contextId)
                .useTrackingProtection(useTrackingProtection)
                .allowJavascript(allowJs)
                .suspendMediaWhenInactive(false)
                .userAgentMode(
                    if (desktopMode) GeckoSessionSettings.USER_AGENT_MODE_DESKTOP
                    else GeckoSessionSettings.USER_AGENT_MODE_MOBILE,
                )
                .viewportMode(
                    if (desktopMode) GeckoSessionSettings.VIEWPORT_MODE_DESKTOP
                    else GeckoSessionSettings.VIEWPORT_MODE_MOBILE,
                )
                .build(),
        )
    }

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
            if (newUrl == TabState.ERROR_COVER_DATA_URI) return
            val host = newUrl.takeIf { it.startsWith("http") }?.let { Uri.parse(it).host }
            val etpEnabled = settings.isTrackingProtectionEnabledForHost(host)
            if (session.settings.useTrackingProtection != etpEnabled) {
                session.settings.useTrackingProtection = etpEnabled
            }
            if ((_selectedId.value == tab.id || _splitSecondaryId.value == tab.id) && session.isOpen) {
                runCatching { runtime.webExtensionController.setTabActive(session, true) }
            }
            tab.update { state ->
                val sameHost = InputResolver.host(state.url) == InputResolver.host(newUrl)
                state.copy(
                    url = newUrl,
                    siteThemeColor = if (sameHost) state.siteThemeColor else null,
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
            BoostShareClient.parseShareReference(request.uri)?.let { ref ->
                _events.tryEmit(BrowserEvent.SharedBoostDetected(ref))
                return GeckoResult.fromValue(AllowOrDeny.DENY)
            }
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

        override fun onLoadError(
            session: GeckoSession,
            uri: String?,
            error: WebRequestError,
        ): GeckoResult<String>? {
            val failedUrl = uri?.takeUnless { it == TabState.ERROR_COVER_DATA_URI } ?: tab.current.url
            val loadError = PageLoadError.fromGeckoError(failedUrl, error.code, error.category)
            tab.update {
                it.copy(
                    url = failedUrl,
                    isLoading = false,
                    progress = 100,
                    pageError = loadError,
                )
            }
            return GeckoResult.fromValue(TabState.ERROR_COVER_DATA_URI)
        }

        override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession> =
            GeckoResult.fromValue(adoptSession(uri, tab.current.isPrivate, tab.id, select = true))
    }

    private inner class ProgressHandler(private val tab: Tab) : ProgressDelegate {
        override fun onPageStart(session: GeckoSession, url: String) {
            if (url == TabState.ERROR_COVER_DATA_URI) return
            tab.update {
                val sameHost = InputResolver.host(it.url) == InputResolver.host(url)
                it.copy(
                    isLoading = true,
                    progress = 5,
                    url = url,
                    pageError = null,
                    blockedTrackersCount = if (sameHost) it.blockedTrackersCount else 0,
                    blockedTrackerHosts = if (sameHost) it.blockedTrackerHosts else emptyList(),
                )
            }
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
            if (tab.current.isPrivate || tab.current.pageError != null) return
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
            if (tab.current.pageError != null) return
            tab.update { it.copy(title = title.orEmpty()) }
            val state = tab.current
            val recordHistory = GeckoProvider.specForProfile(settings.current.privacyProfile).recordBrowsingHistory
            if (recordHistory && !state.isPrivate && !title.isNullOrBlank() && state.url.startsWith("http")) {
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
                    title = element.title ?: element.altText ?: element.linkText,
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
        if (_selectedId.value == tab.id || _splitSecondaryId.value == tab.id) {
            ensureOpen(tab)
            tab.session.setActive(true)
            runCatching { runtime.webExtensionController.setTabActive(tab.session, true) }
            if (_selectedId.value == tab.id) {
                _selectedId.value = null
                _selectedId.value = tab.id
            } else {
                val sid = _splitSecondaryId.value
                _splitSecondaryId.value = null
                _splitSecondaryId.value = sid
            }
        }
    }

    private inner class HistoryHandler(private val tab: Tab) : HistoryDelegate {
        override fun onVisited(
            session: GeckoSession,
            url: String,
            lastVisitedURL: String?,
            flags: Int,
        ): GeckoResult<Boolean>? {
            val recordHistory = GeckoProvider.specForProfile(settings.current.privacyProfile).recordBrowsingHistory
            if (!recordHistory) return GeckoResult.fromValue(false)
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
            val recordHistory = GeckoProvider.specForProfile(settings.current.privacyProfile).recordBrowsingHistory
            if (!recordHistory || tab.current.isPrivate) return null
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
            val blockMediaAndGeo = GeckoProvider.specForProfile(settings.current.privacyProfile).blockMediaAndGeoPermissions
            if (blockMediaAndGeo && perm.permission == PermissionDelegate.PERMISSION_GEOLOCATION) {
                return GeckoResult.fromValue(PermissionDelegate.ContentPermission.VALUE_DENY)
            }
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
            val blockMediaAndGeo = GeckoProvider.specForProfile(settings.current.privacyProfile).blockMediaAndGeoPermissions
            if (blockMediaAndGeo) {
                callback.reject()
                return
            }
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

    private fun snapshot(): SavedSessionState {
        val persistent = _tabs.value.filterNot { it.current.isPrivate }
        return SavedSessionState(
            selectedId = _selectedId.value?.takeIf { id -> persistent.any { it.id == id } },
            splitSecondaryId = _splitSecondaryId.value?.takeIf { id -> persistent.any { it.id == id } },
            splitRatio = _splitRatio.value,
            tabs = persistent.map {
                SavedTabEntry(
                    id = it.id,
                    url = it.current.url.takeUnless { u -> u == TabState.ERROR_COVER_DATA_URI }.orEmpty(),
                    title = it.current.title,
                    sessionState = it.sessionState,
                    workspaceId = it.current.workspaceId,
                    lastAccessed = it.current.lastAccessed,
                    desktopMode = it.current.desktopMode,
                    isPinned = it.current.isPinned,
                    folderId = it.current.folderId,
                )
            },
            workspaces = _workspaces.value,
            folders = _folders.value,
            activeWorkspaceId = _activeWorkspaceId.value,
        )
    }

    private fun writeState(state: SavedSessionState) {
        val raw = TabSessionCodec.encode(state)
        val tmp = File(stateFile.parentFile, stateFile.name + ".tmp")
        tmp.writeText(raw)
        tmp.renameTo(stateFile)
    }

    private data class ClosedTab(val state: TabState, val sessionState: String?, val index: Int)
}

internal data class SavedTabEntry(
    val id: String,
    val url: String,
    val title: String,
    val sessionState: String?,
    val workspaceId: String,
    val lastAccessed: Long,
    val desktopMode: Boolean = false,
    val isPinned: Boolean = false,
    val folderId: String? = null,
)

internal data class SavedSessionState(
    val selectedId: String?,
    val splitSecondaryId: String? = null,
    val splitRatio: Float = 0.5f,
    val tabs: List<SavedTabEntry>,
    val workspaces: List<Workspace>,
    val folders: List<TabFolder> = emptyList(),
    val activeWorkspaceId: String?,
)

internal object TabSessionCodec {
    fun encode(state: SavedSessionState): String = JSONObject().apply {
        put("selected", state.selectedId)
        put("splitSecondary", state.splitSecondaryId)
        put("splitRatio", state.splitRatio.toDouble())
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
        put("folders", JSONArray().apply {
            state.folders.forEach { folder ->
                put(JSONObject().apply {
                    put("id", folder.id)
                    put("name", folder.name)
                    put("color", folder.color.name)
                    put("workspace", folder.workspaceId)
                    put("collapsed", folder.collapsed)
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
                    put("pinned", tab.isPinned)
                    if (tab.folderId != null) put("folder", tab.folderId)
                })
            }
        })
    }.toString()

    fun decode(rawJson: String, defaultWorkspace: Workspace): SavedSessionState? = runCatching {
        if (rawJson.isBlank()) return null
        val json = JSONObject(rawJson)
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
            if (list.none { it.id == Workspace.DEFAULT_ID }) listOf(defaultWorkspace) + list else list
        }
        val folderArray = json.optJSONArray("folders") ?: JSONArray()
        val folders = (0 until folderArray.length()).mapNotNull { i ->
            val o = folderArray.optJSONObject(i) ?: return@mapNotNull null
            val id = o.optString("id").takeIf { it.isNotEmpty() } ?: return@mapNotNull null
            val name = o.optString("name").trim().ifEmpty { "Folder" }
            TabFolder(
                id = id,
                name = name,
                color = WorkspaceColor.entries.firstOrNull { it.name == o.optString("color") } ?: WorkspaceColor.Blue,
                workspaceId = o.optString("workspace").ifEmpty { Workspace.DEFAULT_ID },
                collapsed = o.optBoolean("collapsed", false),
            )
        }
        SavedSessionState(
            selectedId = json.optString("selected").takeIf { it.isNotEmpty() && it != "null" },
            splitSecondaryId = json.optString("splitSecondary").takeIf { it.isNotEmpty() && it != "null" },
            splitRatio = json.optDouble("splitRatio", 0.5).toFloat().coerceIn(0.25f, 0.75f),
            tabs = (0 until array.length()).map { i ->
                val o = array.getJSONObject(i)
                SavedTabEntry(
                    id = o.getString("id"),
                    url = o.optString("url"),
                    title = o.optString("title"),
                    sessionState = o.optString("state").takeIf { it.isNotEmpty() && it != "null" },
                    workspaceId = o.optString("workspace").ifEmpty { Workspace.DEFAULT_ID },
                    lastAccessed = o.optLong("lastAccessed", System.currentTimeMillis()),
                    desktopMode = o.optBoolean("desktop", false),
                    isPinned = o.optBoolean("pinned", false),
                    folderId = o.optString("folder").takeIf { it.isNotEmpty() && it != "null" },
                )
            },
            workspaces = workspaces,
            folders = folders,
            activeWorkspaceId = json.optString("activeWorkspace").takeIf { it.isNotEmpty() && it != "null" },
        )
    }.getOrNull()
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
