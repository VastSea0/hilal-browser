package com.vastsea.hilal.ui.browser

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyGridScope
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CreateNewFolder
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.Tab
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumExtendedFloatingActionButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.ToggleButtonDefaults
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.browser.TabState
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.GlassIconButton
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.GlassSpring
import com.vastsea.hilal.ui.glass.LocalAppBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.layerBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.rememberLayerBackdrop
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.glass.liquidGlass
import com.vastsea.hilal.ui.glass.rememberBackdropPainter
import com.vastsea.hilal.ui.theme.LocalHaptics
import kotlinx.coroutines.launch
import kotlin.math.abs

data class FolderEdit(
    val name: String,
    val color: WorkspaceColor,
)

@Composable
fun TabOverview(
    tabs: List<Tab>,
    folders: List<TabFolder> = emptyList(),
    sharePinnedTabs: Boolean = true,
    shareTabFolders: Boolean = false,
    selectedId: String?,
    thumbnails: Map<String, ImageBitmap>,
    workspaces: List<Workspace>,
    activeWorkspaceId: String,
    showWorkspaces: Boolean,
    initialPrivate: Boolean,
    privateTabsLocked: Boolean = false,
    onUnlockPrivateTabs: () -> Unit = {},
    onSelect: (String) -> Unit,
    onClose: (String) -> Unit,
    onCloseAll: (isPrivate: Boolean) -> Unit,
    onNewTab: (isPrivate: Boolean) -> Unit,
    onPinTab: (tabId: String, pinned: Boolean) -> Unit = { _, _ -> },
    onOpenInSplit: (tabId: String) -> Unit = {},
    onCreateFolder: (FolderEdit, assignTabId: String?) -> Unit = { _, _ -> },
    onUpdateFolder: (folderId: String, FolderEdit) -> Unit = { _, _ -> },
    onToggleFolderCollapsed: (folderId: String) -> Unit = {},
    onDeleteFolder: (folderId: String) -> Unit = {},
    onMoveTabToFolder: (tabId: String, folderId: String?) -> Unit = { _, _ -> },
    onSwitchWorkspace: (String) -> Unit,
    onMoveTab: (tabId: String, workspaceId: String) -> Unit,
    onCreateWorkspace: (WorkspaceEdit) -> Unit,
    onUpdateWorkspace: (id: String, WorkspaceEdit) -> Unit,
    onDeleteWorkspace: (String) -> Unit,
    onDismiss: () -> Unit,
) {
    var showPrivate by remember { mutableStateOf(initialPrivate) }
    val lockedPrivateView = showPrivate && privateTabsLocked
    val visibleFolders = remember(folders, activeWorkspaceId, shareTabFolders, showPrivate) {
        if (showPrivate) emptyList()
        else if (shareTabFolders) folders
        else folders.filter { it.workspaceId == activeWorkspaceId }
    }
    val validFolderIds = remember(visibleFolders) { visibleFolders.map { it.id }.toSet() }
    val visible = if (lockedPrivateView) {
        emptyList()
    } else {
        tabs.filter { t ->
            val cur = t.current
            if (cur.isPrivate != showPrivate) false
            else if (showPrivate) true
            else if (cur.isPinned && sharePinnedTabs) true
            else if (cur.folderId != null && shareTabFolders && cur.folderId in validFolderIds) true
            else cur.workspaceId == activeWorkspaceId
        }
    }
    val workspaceCounts = tabs.filterNot { it.current.isPrivate }.groupingBy { it.current.workspaceId }.eachCount()
    val normalCount = visible.count { !it.current.isPrivate }.takeIf { !showPrivate } ?: (workspaceCounts[activeWorkspaceId] ?: 0)
    val privateCount = tabs.count { it.current.isPrivate }
    val grid = rememberLazyGridState()

    var editingWorkspace by remember { mutableStateOf<Any?>(null) }
    var editingFolder by remember { mutableStateOf<Any?>(null) }
    var pendingTabForNewFolder by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(showPrivate, privateTabsLocked) {
        if (showPrivate && privateTabsLocked) {
            onUnlockPrivateTabs()
        }
    }

    val glass = isLiquidGlassActive()
    val overviewBackdrop = rememberLayerBackdrop(onDraw = rememberBackdropPainter())

    fun LazyGridScope.overviewGridContent() {
        val pinned = if (showPrivate) emptyList() else visible.filter { it.current.isPinned }
        val unpinned = if (showPrivate) visible else visible.filterNot { it.current.isPinned }
        val ungrouped = if (showPrivate) unpinned else unpinned.filter { it.current.folderId == null || it.current.folderId !in validFolderIds }

        if (pinned.isNotEmpty()) {
            item(key = "pinned_section", span = { GridItemSpan(maxLineSpan) }) {
                PinnedOverviewRow(
                    pinned = pinned,
                    selectedId = selectedId,
                    onSelect = onSelect,
                    onUnpin = { id -> onPinTab(id, false) },
                    onOpenInSplit = onOpenInSplit,
                    onClose = onClose,
                )
            }
        }

        if (!showPrivate) {
            visibleFolders.forEach { folder ->
                val folderTabs = unpinned.filter { it.current.folderId == folder.id }
                item(key = "folder_hdr:${folder.id}", span = { GridItemSpan(maxLineSpan) }) {
                    OverviewFolderHeader(
                        folder = folder,
                        tabCount = folderTabs.size,
                        glass = glass,
                        onToggle = { onToggleFolderCollapsed(folder.id) },
                        onEdit = { editingFolder = folder },
                    )
                }
                if (!folder.collapsed) {
                    items(folderTabs, key = { it.id }) { tab ->
                        TabCard(
                            tab = tab.current,
                            thumbnail = thumbnails[tab.id],
                            selected = tab.id == selectedId,
                            onClick = { onSelect(tab.id) },
                            onClose = { onClose(tab.id) },
                            onTogglePin = { onPinTab(tab.id, !tab.current.isPinned) },
                            onOpenInSplit = if (tab.id != selectedId) ({ onOpenInSplit(tab.id) }) else null,
                            folders = visibleFolders,
                            onMoveToFolder = { fId -> onMoveTabToFolder(tab.id, fId) },
                            onCreateFolderWithTab = {
                                pendingTabForNewFolder = tab.id
                                editingFolder = Unit
                            },
                            moveTargets = workspaces.filter { it.id != activeWorkspaceId },
                            onMove = { workspaceId -> onMoveTab(tab.id, workspaceId) },
                            modifier = Modifier.animateItem(
                                fadeInSpec = MaterialTheme.motionScheme.defaultEffectsSpec(),
                                placementSpec = MaterialTheme.motionScheme.defaultSpatialSpec(),
                                fadeOutSpec = MaterialTheme.motionScheme.fastEffectsSpec(),
                            ),
                        )
                    }
                }
            }
        }

        items(ungrouped, key = { it.id }) { tab ->
            TabCard(
                tab = tab.current,
                thumbnail = thumbnails[tab.id],
                selected = tab.id == selectedId,
                onClick = { onSelect(tab.id) },
                onClose = { onClose(tab.id) },
                onTogglePin = if (showPrivate) null else ({ onPinTab(tab.id, !tab.current.isPinned) }),
                onOpenInSplit = if (tab.id != selectedId) ({ onOpenInSplit(tab.id) }) else null,
                folders = if (showPrivate) emptyList() else visibleFolders,
                onMoveToFolder = { fId -> onMoveTabToFolder(tab.id, fId) },
                onCreateFolderWithTab = if (showPrivate) null else ({
                    pendingTabForNewFolder = tab.id
                    editingFolder = Unit
                }),
                moveTargets = if (showPrivate) emptyList() else workspaces.filter { it.id != activeWorkspaceId },
                onMove = { workspaceId -> onMoveTab(tab.id, workspaceId) },
                modifier = Modifier.animateItem(
                    fadeInSpec = MaterialTheme.motionScheme.defaultEffectsSpec(),
                    placementSpec = MaterialTheme.motionScheme.defaultSpatialSpec(),
                    fadeOutSpec = MaterialTheme.motionScheme.fastEffectsSpec(),
                ),
            )
        }
    }

    CompositionLocalProvider(
        LocalAppBackdrop provides if (glass) overviewBackdrop else LocalAppBackdrop.current,
    ) {
        if (glass) {
            val density = LocalDensity.current
            var headerHeightPx by remember { mutableIntStateOf(0) }
            val navBottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
            val headerTopPad = with(density) { headerHeightPx.toDp() }
            val fgColor = glassContentColor()

            Box(Modifier.fillMaxSize()) {
                Box(
                    Modifier
                        .fillMaxSize()
                        .layerBackdrop(overviewBackdrop),
                ) {
                    GlassAmbientCanvas(
                        accentColor = if (showPrivate) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.primary,
                        secondaryColor = if (showPrivate) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.secondary,
                    )
                    if (lockedPrivateView) {
                        PrivateTabsLockedPrompt(
                            useGlass = true,
                            onUnlock = onUnlockPrivateTabs,
                            modifier = Modifier.fillMaxSize(),
                        )
                    } else if (visible.isEmpty() && visibleFolders.isEmpty()) {
                        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Text(
                                stringResource(if (showPrivate) R.string.no_private_tabs else R.string.new_tab),
                                style = MaterialTheme.typography.bodyLarge,
                                color = fgColor.copy(alpha = 0.7f),
                            )
                        }
                    } else {
                        LazyVerticalGrid(
                            state = grid,
                            columns = GridCells.Adaptive(minSize = 156.dp),
                            contentPadding = PaddingValues(
                                start = 12.dp,
                                end = 12.dp,
                                top = headerTopPad + 8.dp,
                                bottom = 120.dp + navBottom,
                            ),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                            modifier = Modifier.fillMaxSize(),
                        ) {
                            overviewGridContent()
                        }
                    }
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .align(Alignment.TopCenter)
                        .onSizeChanged { headerHeightPx = it.height }
                        .windowInsetsPadding(WindowInsets.statusBars),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                    ) {
                        GlassSegmentedControl(
                            items = listOf(
                                "${stringResource(R.string.tabs_normal)} · $normalCount",
                                "${stringResource(R.string.tabs_private)} · $privateCount",
                            ),
                            selectedIndex = if (showPrivate) 1 else 0,
                            onSelect = { showPrivate = (it == 1) },
                            icons = listOf(Icons.Outlined.Tab, Icons.Outlined.VisibilityOff),
                            modifier = Modifier.weight(1f),
                        )
                        OverviewMenu(
                            enabled = visible.isNotEmpty() || !showPrivate,
                            showNewFolder = !showPrivate,
                            useGlass = true,
                            onNewFolder = {
                                pendingTabForNewFolder = null
                                editingFolder = Unit
                            },
                            onCloseAll = { onCloseAll(showPrivate) },
                        )
                        GlassIconButton(
                            onClick = onDismiss,
                            enabled = visible.isNotEmpty(),
                            size = 44.dp,
                        ) {
                            Icon(
                                Icons.Outlined.Close,
                                contentDescription = stringResource(R.string.close),
                                tint = fgColor,
                            )
                        }
                    }
                    if (!showPrivate && showWorkspaces) {
                        WorkspaceStrip(
                            workspaces = workspaces,
                            activeId = activeWorkspaceId,
                            tabCounts = workspaceCounts,
                            onSwitch = onSwitchWorkspace,
                            onEdit = { editingWorkspace = it },
                            onAdd = { editingWorkspace = Unit },
                            modifier = Modifier.padding(bottom = 4.dp),
                        )
                    }
                }

                if (!lockedPrivateView) {
                    GlassNewTabButton(
                        isPrivate = showPrivate,
                        onClick = { onNewTab(showPrivate) },
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .windowInsetsPadding(WindowInsets.navigationBars)
                            .padding(bottom = 20.dp),
                    )
                }
            }
        } else {
            Surface(color = MaterialTheme.colorScheme.surfaceContainer, modifier = Modifier.fillMaxSize()) {
                Box(Modifier.fillMaxSize()) {
                    Column(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.statusBars)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 8.dp, bottom = 4.dp),
                        ) {
                            Row(horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)) {
                                ToggleButton(
                                    checked = !showPrivate,
                                    onCheckedChange = { showPrivate = false },
                                    shapes = ButtonGroupDefaults.connectedLeadingButtonShapes(),
                                    icon = { Icon(Icons.Outlined.Tab, null, Modifier.size(ToggleButtonDefaults.IconSize)) },
                                ) { Text("${stringResource(R.string.tabs_normal)} · $normalCount") }
                                ToggleButton(
                                    checked = showPrivate,
                                    onCheckedChange = { showPrivate = true },
                                    shapes = ButtonGroupDefaults.connectedTrailingButtonShapes(),
                                    icon = { Icon(Icons.Outlined.VisibilityOff, null, Modifier.size(ToggleButtonDefaults.IconSize)) },
                                ) { Text("${stringResource(R.string.tabs_private)} · $privateCount") }
                            }
                            Spacer(Modifier.weight(1f))
                            OverviewMenu(
                                enabled = visible.isNotEmpty() || !showPrivate,
                                showNewFolder = !showPrivate,
                                useGlass = false,
                                onNewFolder = {
                                    pendingTabForNewFolder = null
                                    editingFolder = Unit
                                },
                                onCloseAll = { onCloseAll(showPrivate) },
                            )
                            IconButton(onClick = onDismiss, enabled = visible.isNotEmpty()) {
                                Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.close))
                            }
                        }
                        if (!showPrivate && showWorkspaces) {
                            WorkspaceStrip(
                                workspaces = workspaces,
                                activeId = activeWorkspaceId,
                                tabCounts = workspaceCounts,
                                onSwitch = onSwitchWorkspace,
                                onEdit = { editingWorkspace = it },
                                onAdd = { editingWorkspace = Unit },
                                modifier = Modifier.padding(bottom = 4.dp),
                            )
                        }
                        if (lockedPrivateView) {
                            PrivateTabsLockedPrompt(
                                useGlass = false,
                                onUnlock = onUnlockPrivateTabs,
                                modifier = Modifier.weight(1f).fillMaxWidth(),
                            )
                        } else if (visible.isEmpty() && visibleFolders.isEmpty()) {
                            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                                Text(
                                    stringResource(if (showPrivate) R.string.no_private_tabs else R.string.new_tab),
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        } else {
                            LazyVerticalGrid(
                                state = grid,
                                columns = GridCells.Adaptive(minSize = 156.dp),
                                contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 120.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                                modifier = Modifier.weight(1f),
                            ) {
                                overviewGridContent()
                            }
                        }
                    }
                    if (!lockedPrivateView) {
                        MediumExtendedFloatingActionButton(
                            text = { Text(stringResource(if (showPrivate) R.string.new_private_tab else R.string.new_tab)) },
                            icon = { Icon(Icons.Outlined.Add, contentDescription = null) },
                            onClick = { onNewTab(showPrivate) },
                            containerColor = if (showPrivate) MaterialTheme.colorScheme.tertiaryContainer else MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .windowInsetsPadding(WindowInsets.navigationBars)
                                .padding(bottom = 20.dp),
                        )
                    }
                }
            }
        }

        editingWorkspace?.let { target ->
            val workspace = target as? Workspace
            WorkspaceEditorSheet(
                workspace = workspace,
                onSave = { edit ->
                    editingWorkspace = null
                    if (workspace == null) onCreateWorkspace(edit) else onUpdateWorkspace(workspace.id, edit)
                },
                onDelete = {
                    editingWorkspace = null
                    workspace?.let { onDeleteWorkspace(it.id) }
                },
                onDismiss = { editingWorkspace = null },
            )
        }

        editingFolder?.let { target ->
            val folder = target as? TabFolder
            FolderEditorSheet(
                folder = folder,
                onSave = { edit ->
                    val tabToAssign = pendingTabForNewFolder
                    pendingTabForNewFolder = null
                    editingFolder = null
                    if (folder == null) {
                        onCreateFolder(edit, tabToAssign)
                    } else {
                        onUpdateFolder(folder.id, edit)
                    }
                },
                onDelete = {
                    editingFolder = null
                    pendingTabForNewFolder = null
                    folder?.let { onDeleteFolder(it.id) }
                },
                onDismiss = {
                    editingFolder = null
                    pendingTabForNewFolder = null
                },
            )
        }
    }
}

@OptIn(ExperimentalFoundationApi::class, ExperimentalLayoutApi::class)
@Composable
private fun PinnedOverviewRow(
    pinned: List<Tab>,
    selectedId: String?,
    onSelect: (String) -> Unit,
    onUnpin: (String) -> Unit,
    onOpenInSplit: (String) -> Unit,
    onClose: (String) -> Unit,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val haptics = LocalHaptics.current

    Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 4.dp)) {
            Icon(Icons.Outlined.PushPin, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(6.dp))
            Text(
                text = stringResource(R.string.pinned_tabs_header),
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.primary,
            )
        }
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            pinned.forEach { pTab ->
                var menu by remember { mutableStateOf(false) }
                val active = pTab.id == selectedId
                val state = pTab.current
                val host = state.url.takeUnless { state.isBlank }?.let(InputResolver::host).orEmpty()
                val tileShape = RoundedCornerShape(18.dp)

                Box {
                    val inner: @Composable () -> Unit = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        ) {
                            if (host.isNotEmpty()) {
                                Monogram(host, Modifier.size(28.dp))
                            } else {
                                Icon(Icons.Outlined.PushPin, null, Modifier.size(20.dp))
                            }
                            Spacer(Modifier.width(8.dp))
                            Text(
                                text = state.title.ifBlank { host.ifEmpty { stringResource(R.string.new_tab) } },
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Medium,
                                color = fgColor,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.width(88.dp),
                            )
                        }
                    }

                    if (glass) {
                        Box(
                            modifier = Modifier
                                .lightweightLiquidGlass(tileShape, MaterialTheme.colorScheme.surfaceContainerHighest)
                                .then(if (active) Modifier.border(2.dp, MaterialTheme.colorScheme.primary, tileShape) else Modifier)
                                .combinedClickable(
                                    onClick = { onSelect(pTab.id) },
                                    onLongClick = { haptics.longPress(); menu = true },
                                ),
                        ) { inner() }
                    } else {
                        Surface(
                            shape = tileShape,
                            color = if (active) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceContainerHighest,
                            border = if (active) BorderStroke(2.dp, MaterialTheme.colorScheme.primary) else null,
                            modifier = Modifier
                                .clip(tileShape)
                                .combinedClickable(
                                    onClick = { onSelect(pTab.id) },
                                    onLongClick = { haptics.longPress(); menu = true },
                                ),
                        ) { inner() }
                    }

                    DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                        DropdownMenuItem(
                            text = { Text(stringResource(R.string.tab_unpin)) },
                            leadingIcon = { Icon(Icons.Outlined.PushPin, null) },
                            onClick = { menu = false; onUnpin(pTab.id) },
                        )
                        if (pTab.id != selectedId) {
                            DropdownMenuItem(
                                text = { Text(stringResource(R.string.split_view_open)) },
                                leadingIcon = { Icon(Icons.Outlined.VerticalSplit, null) },
                                onClick = { menu = false; onOpenInSplit(pTab.id) },
                            )
                        }
                        DropdownMenuItem(
                            text = { Text(stringResource(R.string.close_tab)) },
                            leadingIcon = { Icon(Icons.Outlined.Close, null) },
                            onClick = { menu = false; onClose(pTab.id) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun OverviewFolderHeader(
    folder: TabFolder,
    tabCount: Int,
    glass: Boolean,
    onToggle: () -> Unit,
    onEdit: () -> Unit,
) {
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val shape = RoundedCornerShape(18.dp)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(folder.color.color.copy(alpha = if (glass) 0.22f else 0.16f))
            .clickable(onClick = onToggle)
            .padding(start = 14.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
    ) {
        Icon(Icons.Outlined.Folder, contentDescription = null, tint = folder.color.color, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(10.dp))
        Text(
            text = "${folder.name} · $tabCount",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.SemiBold,
            color = fgColor,
            modifier = Modifier.weight(1f),
        )
        IconButton(onClick = onEdit, modifier = Modifier.size(34.dp)) {
            Icon(Icons.Outlined.Edit, contentDescription = stringResource(R.string.tab_folder_edit), tint = fgColor.copy(alpha = 0.75f), modifier = Modifier.size(17.dp))
        }
        Icon(
            if (folder.collapsed) Icons.Outlined.ExpandMore else Icons.Outlined.ExpandLess,
            contentDescription = null,
            tint = fgColor,
            modifier = Modifier.padding(end = 6.dp).size(20.dp),
        )
    }
}

@Composable
private fun FolderEditorSheet(
    folder: TabFolder?,
    onSave: (FolderEdit) -> Unit,
    onDelete: () -> Unit,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    var name by remember(folder?.id) { mutableStateOf(folder?.name.orEmpty()) }
    var color by remember(folder?.id) { mutableStateOf(folder?.color ?: WorkspaceColor.Blue) }
    val title = stringResource(if (folder == null) R.string.tab_folder_new else R.string.tab_folder_edit)
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface

    val body: @Composable (showTitle: Boolean, showNavPad: Boolean) -> Unit = { showTitle, showNavPad ->
        Column(
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp)
                .then(if (showNavPad) Modifier.navigationBarsPadding() else Modifier),
        ) {
            if (showTitle) {
                Text(title, style = MaterialTheme.typography.titleLarge)
            }
            OutlinedTextField(
                value = name,
                onValueChange = { name = it.take(40) },
                label = { Text(stringResource(R.string.tab_folder_name)) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState()),
            ) {
                WorkspaceColor.entries.forEach { option ->
                    Box(
                        Modifier
                            .size(36.dp)
                            .background(option.color, CircleShape)
                            .then(
                                if (option == color) Modifier.border(3.dp, fgColor, CircleShape)
                                else Modifier,
                            )
                            .clickable { color = option },
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
                if (folder != null) {
                    TextButton(onClick = onDelete) {
                        Text(stringResource(R.string.tab_folder_delete), color = MaterialTheme.colorScheme.error)
                    }
                }
                Spacer(Modifier.weight(1f))
                TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
                Button(
                    enabled = name.isNotBlank(),
                    onClick = { onSave(FolderEdit(name.trim(), color)) },
                ) { Text(stringResource(R.string.save)) }
            }
        }
    }

    if (glass) {
        GlassBottomDrawer(onDismiss = onDismiss, title = title) { body(false, false) }
    } else {
        val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheet) { body(true, true) }
    }
}

@Composable
private fun GlassNewTabButton(
    isPrivate: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed) 0.96f else 1f,
        animationSpec = GlassSpring,
        label = "glassNewTabScale",
    )
    val fgColor = glassContentColor()
    val tint = if (isPrivate) {
        MaterialTheme.colorScheme.tertiary.copy(alpha = 0.24f)
    } else {
        MaterialTheme.colorScheme.primary.copy(alpha = 0.20f)
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        modifier = modifier
            .height(54.dp)
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .liquidGlass(shape = CircleShape, surfaceTint = tint)
            .clickable(interactionSource = interaction, indication = null, onClick = onClick)
            .padding(horizontal = 24.dp),
    ) {
        Icon(Icons.Outlined.Add, contentDescription = null, tint = fgColor)
        Text(
            text = stringResource(if (isPrivate) R.string.new_private_tab else R.string.new_tab),
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Medium,
            color = fgColor,
        )
    }
}

@Composable
private fun OverviewMenu(
    enabled: Boolean,
    showNewFolder: Boolean,
    useGlass: Boolean,
    onNewFolder: () -> Unit,
    onCloseAll: () -> Unit,
) {
    var open by remember { mutableStateOf(false) }
    Box {
        if (useGlass) {
            GlassIconButton(onClick = { open = true }, enabled = enabled, size = 44.dp) {
                Icon(Icons.Outlined.MoreVert, contentDescription = stringResource(R.string.menu), tint = glassContentColor())
            }
        } else {
            IconButton(onClick = { open = true }, enabled = enabled) {
                Icon(Icons.Outlined.MoreVert, contentDescription = stringResource(R.string.menu))
            }
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            if (showNewFolder) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.tab_folder_new)) },
                    leadingIcon = { Icon(Icons.Outlined.CreateNewFolder, null) },
                    onClick = {
                        open = false
                        onNewFolder()
                    },
                )
            }
            DropdownMenuItem(
                text = { Text(stringResource(R.string.close_all_tabs)) },
                onClick = {
                    open = false
                    onCloseAll()
                },
            )
        }
    }
}

private val TabCardShape = RoundedCornerShape(24.dp)
private val TabPreviewShape = RoundedCornerShape(18.dp)

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun TabCard(
    tab: TabState,
    thumbnail: ImageBitmap?,
    selected: Boolean,
    onClick: () -> Unit,
    onClose: () -> Unit,
    onTogglePin: (() -> Unit)? = null,
    onOpenInSplit: (() -> Unit)? = null,
    folders: List<TabFolder> = emptyList(),
    onMoveToFolder: (String?) -> Unit = {},
    onCreateFolderWithTab: (() -> Unit)? = null,
    moveTargets: List<Workspace>,
    onMove: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var menuOpen by remember { mutableStateOf(false) }
    val haptics = LocalHaptics.current
    val scope = rememberCoroutineScope()
    val offset = remember { Animatable(0f) }
    var width by remember { mutableStateOf(1f) }
    var armed by remember { mutableStateOf(false) }
    val spatial = MaterialTheme.motionScheme.fastSpatialSpec<Float>()
    val glass = isLiquidGlassActive()
    val shape = TabCardShape
    val accent = if (tab.isPrivate) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.primary
    val hasContextMenu = onTogglePin != null || onOpenInSplit != null || folders.isNotEmpty() || onCreateFolderWithTab != null || moveTargets.isNotEmpty()

    val cardBaseModifier = modifier
        .onSizeChanged { width = it.width.toFloat() }
        .graphicsLayer {
            translationX = offset.value
            alpha = 1f - (abs(offset.value) / width).coerceIn(0f, 1f) * 0.8f
        }
        .draggable(
            orientation = Orientation.Horizontal,
            state = rememberDraggableState { delta ->
                val next = offset.value + delta
                scope.launch { offset.snapTo(next) }
                val past = abs(next) > width * 0.4f
                if (past && !armed) haptics.threshold()
                armed = past
            },
            onDragStopped = { velocity ->
                if (armed || abs(velocity) > 2000f) {
                    val direction = if (offset.value + velocity * 0.05f < 0) -1 else 1
                    offset.animateTo(direction * width * 1.3f, spatial)
                    onClose()
                } else {
                    offset.animateTo(0f, spatial)
                }
                armed = false
            },
        )

    val cardInner: @Composable () -> Unit = {
        DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
            if (onTogglePin != null) {
                DropdownMenuItem(
                    text = { Text(stringResource(if (tab.isPinned) R.string.tab_unpin else R.string.tab_pin)) },
                    leadingIcon = { Icon(Icons.Outlined.PushPin, null) },
                    onClick = { menuOpen = false; onTogglePin() },
                )
            }
            if (onOpenInSplit != null) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.split_view_open)) },
                    leadingIcon = { Icon(Icons.Outlined.VerticalSplit, null) },
                    onClick = { menuOpen = false; onOpenInSplit() },
                )
            }
            if (!tab.isPrivate) {
                folders.forEach { folder ->
                    if (tab.folderId != folder.id) {
                        DropdownMenuItem(
                            text = { Text("${stringResource(R.string.tab_folder_move_to)}: ${folder.name}") },
                            leadingIcon = { Icon(Icons.Outlined.Folder, null, tint = folder.color.color) },
                            onClick = { menuOpen = false; onMoveToFolder(folder.id) },
                        )
                    }
                }
                if (tab.folderId != null) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.tab_folder_remove_from)) },
                        onClick = { menuOpen = false; onMoveToFolder(null) },
                    )
                }
                if (onCreateFolderWithTab != null) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.tab_folder_new)) },
                        leadingIcon = { Icon(Icons.Outlined.CreateNewFolder, null) },
                        onClick = { menuOpen = false; onCreateFolderWithTab() },
                    )
                }
            }
            if (moveTargets.isNotEmpty()) {
                Text(
                    stringResource(R.string.workspace_move_to),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                )
                moveTargets.forEach { workspace ->
                    DropdownMenuItem(
                        text = { Text(workspace.name) },
                        leadingIcon = { Icon(workspace.icon.vector, null, tint = workspace.color.color) },
                        onClick = {
                            menuOpen = false
                            onMove(workspace.id)
                        },
                    )
                }
            }
        }
        val titleColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        Column {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().padding(start = 14.dp, end = 2.dp),
            ) {
                Text(
                    tab.title.ifBlank { if (tab.isBlank) stringResource(R.string.new_tab) else InputResolver.host(tab.url) },
                    style = MaterialTheme.typography.labelLarge,
                    color = titleColor,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                IconButton(onClick = onClose, modifier = Modifier.size(40.dp)) {
                    Icon(
                        Icons.Outlined.Close,
                        contentDescription = stringResource(R.string.close_tab),
                        tint = titleColor,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
            Box(
                Modifier
                    .fillMaxWidth()
                    .aspectRatio(0.78f)
                    .padding(start = 6.dp, end = 6.dp, bottom = 6.dp)
            ) {
                Surface(shape = TabPreviewShape, color = MaterialTheme.colorScheme.surface, modifier = Modifier.fillMaxSize()) {
                    if (thumbnail != null) {
                        Image(thumbnail, null, contentScale = ContentScale.Crop, alignment = Alignment.TopCenter, modifier = Modifier.fillMaxSize())
                    } else {
                        TabPlaceholder(tab)
                    }
                }
            }
        }
    }

    if (glass) {
        Box(
            modifier = cardBaseModifier
                .lightweightLiquidGlass(shape, MaterialTheme.colorScheme.surfaceContainerHighest)
                .then(if (selected) Modifier.border(2.5.dp, accent, shape) else Modifier)
                .combinedClickable(
                    onClick = onClick,
                    onLongClick = if (!hasContextMenu) null else {
                        {
                            haptics.longPress()
                            menuOpen = true
                        }
                    },
                ),
        ) {
            cardInner()
        }
    } else {
        Surface(
            shape = shape,
            color = MaterialTheme.colorScheme.surfaceContainerHighest,
            border = if (selected) BorderStroke(3.dp, accent) else null,
            modifier = cardBaseModifier
                .clip(shape)
                .combinedClickable(
                    onClick = onClick,
                    onLongClick = if (!hasContextMenu) null else {
                        {
                            haptics.longPress()
                            menuOpen = true
                        }
                    },
                ),
        ) {
            cardInner()
        }
    }
}

@Composable
fun TabPlaceholder(tab: TabState?) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = Modifier.fillMaxSize().padding(12.dp),
    ) {
        val host = tab?.url?.takeUnless { tab.isBlank }?.let(InputResolver::host)
        if (host != null) {
            Monogram(host, Modifier.size(56.dp))
        } else {
            Icon(
                if (tab?.isPrivate == true) Icons.Outlined.VisibilityOff else Icons.Outlined.Tab,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(40.dp),
            )
        }
        Spacer(Modifier.width(0.dp))
    }
}

@Composable
internal fun PrivateTabsLockedPrompt(
    useGlass: Boolean,
    onUnlock: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val fgColor = if (useGlass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (useGlass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
        modifier = modifier.padding(horizontal = 32.dp),
    ) {
        Icon(
            Icons.Outlined.Lock,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.tertiary,
            modifier = Modifier.size(44.dp),
        )
        Spacer(Modifier.height(16.dp))
        Text(
            text = stringResource(R.string.biometric_prompt_title),
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.SemiBold,
            color = fgColor,
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = stringResource(R.string.biometric_locked_body),
            style = MaterialTheme.typography.bodyMedium,
            color = subColor,
        )
        Spacer(Modifier.height(20.dp))
        Button(onClick = onUnlock) {
            Text(stringResource(R.string.biometric_unlock_action))
        }
    }
}
