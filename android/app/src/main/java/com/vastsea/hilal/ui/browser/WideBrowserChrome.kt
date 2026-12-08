package com.vastsea.hilal.ui.browser

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ChevronLeft
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CreateNewFolder
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.theme.LocalHaptics

@OptIn(ExperimentalFoundationApi::class, ExperimentalLayoutApi::class)
@Composable
fun WideBrowserSidebar(
    tabs: List<Tab>,
    folders: List<TabFolder>,
    selectedId: String?,
    splitSecondaryId: String?,
    workspaces: List<Workspace>,
    activeWorkspaceId: String,
    isPrivate: Boolean,
    collapsed: Boolean,
    onToggleCollapsed: () -> Unit,
    onSelectTab: (String) -> Unit,
    onCloseTab: (String) -> Unit,
    onPinTab: (String, Boolean) -> Unit,
    onOpenInSplit: (String) -> Unit,
    onMoveTabToFolder: (String, String?) -> Unit,
    onMoveTabToWorkspace: (String, String) -> Unit,
    onToggleFolderCollapsed: (String) -> Unit,
    onCreateFolder: () -> Unit,
    onSwitchWorkspace: (String) -> Unit,
    onOpenColorPanel: () -> Unit,
    onNewTab: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant
    val activeWorkspace = workspaces.firstOrNull { it.id == activeWorkspaceId }
    var wsMenuOpen by remember { mutableStateOf(false) }

    val pinnedTabs = remember(tabs, isPrivate) {
        if (isPrivate) emptyList() else tabs.filter { it.current.isPinned }
    }
    val folderIds = remember(folders) { folders.map { it.id }.toSet() }
    val unpinnedTabs = remember(tabs, isPrivate) {
        if (isPrivate) tabs else tabs.filterNot { it.current.isPinned }
    }
    val ungroupedTabs = remember(unpinnedTabs, folderIds, isPrivate) {
        if (isPrivate) unpinnedTabs else unpinnedTabs.filter { it.current.folderId == null || it.current.folderId !in folderIds }
    }

    val sidebarWidth = if (collapsed) 72.dp else 252.dp

    val body: @Composable () -> Unit = {
        Column(
            modifier = Modifier
                .width(sidebarWidth)
                .fillMaxHeight()
                .animateContentSize()
                .windowInsetsPadding(WindowInsets.statusBars)
                .windowInsetsPadding(WindowInsets.navigationBars)
                .padding(horizontal = 8.dp, vertical = 8.dp),
        ) {
            // Sidebar header: Workspace selector + Color Panel + Collapse toggle
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                if (!collapsed) {
                    Box(Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .clip(CircleShape)
                                .clickable(enabled = !isPrivate) { wsMenuOpen = true }
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                        ) {
                            if (isPrivate) {
                                Icon(Icons.Outlined.VisibilityOff, null, tint = MaterialTheme.colorScheme.tertiary, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    stringResource(R.string.tabs_private),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    color = fgColor,
                                    maxLines = 1,
                                )
                            } else if (activeWorkspace != null) {
                                Icon(activeWorkspace.icon.vector, null, tint = activeWorkspace.color.color, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    activeWorkspace.name,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    color = fgColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                        DropdownMenu(expanded = wsMenuOpen, onDismissRequest = { wsMenuOpen = false }) {
                            workspaces.forEach { ws ->
                                DropdownMenuItem(
                                    text = { Text(ws.name) },
                                    leadingIcon = { Icon(ws.icon.vector, null, tint = ws.color.color) },
                                    onClick = {
                                        wsMenuOpen = false
                                        onSwitchWorkspace(ws.id)
                                    },
                                )
                            }
                        }
                    }
                    if (!isPrivate) {
                        IconButton(onClick = onCreateFolder, modifier = Modifier.size(34.dp)) {
                            Icon(Icons.Outlined.CreateNewFolder, contentDescription = stringResource(R.string.tab_folder_new), tint = subColor, modifier = Modifier.size(18.dp))
                        }
                    }
                    IconButton(onClick = onOpenColorPanel, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Outlined.Palette, contentDescription = stringResource(R.string.color_panel_menu_label), tint = subColor, modifier = Modifier.size(18.dp))
                    }
                }
                IconButton(onClick = onToggleCollapsed, modifier = Modifier.size(36.dp)) {
                    Icon(
                        if (collapsed) Icons.Outlined.ChevronRight else Icons.Outlined.ChevronLeft,
                        contentDescription = stringResource(if (collapsed) R.string.sidebar_expand else R.string.sidebar_collapse),
                        tint = subColor,
                    )
                }
            }

            Spacer(Modifier.height(6.dp))

            // Pinned tabs tiles
            if (pinnedTabs.isNotEmpty()) {
                if (collapsed) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp), horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                        pinnedTabs.forEach { pTab ->
                            PinnedCompactTile(
                                tab = pTab,
                                active = pTab.id == selectedId || pTab.id == splitSecondaryId,
                                onSelect = { onSelectTab(pTab.id) },
                                onUnpin = { onPinTab(pTab.id, false) },
                                onOpenInSplit = { onOpenInSplit(pTab.id) },
                            )
                        }
                    }
                } else {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp, vertical = 4.dp),
                    ) {
                        pinnedTabs.forEach { pTab ->
                            PinnedCompactTile(
                                tab = pTab,
                                active = pTab.id == selectedId || pTab.id == splitSecondaryId,
                                onSelect = { onSelectTab(pTab.id) },
                                onUnpin = { onPinTab(pTab.id, false) },
                                onOpenInSplit = { onOpenInSplit(pTab.id) },
                            )
                        }
                    }
                }
                Spacer(Modifier.height(6.dp))
                HorizontalDivider(color = subColor.copy(alpha = 0.16f))
                Spacer(Modifier.height(6.dp))
            }

            // Folders + Ungrouped tabs
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(4.dp),
                contentPadding = PaddingValues(vertical = 4.dp),
                modifier = Modifier.weight(1f).fillMaxWidth(),
            ) {
                if (!isPrivate) {
                    folders.forEach { folder ->
                        val folderTabs = unpinnedTabs.filter { it.current.folderId == folder.id }
                        item(key = "folder:${folder.id}") {
                            SidebarFolderHeader(
                                folder = folder,
                                count = folderTabs.size,
                                collapsedRail = collapsed,
                                fgColor = fgColor,
                                onToggle = { onToggleFolderCollapsed(folder.id) },
                            )
                        }
                        if (!folder.collapsed && !collapsed) {
                            items(folderTabs, key = { it.id }) { tab ->
                                SidebarTabItem(
                                    tab = tab,
                                    selected = tab.id == selectedId,
                                    inSplit = tab.id == splitSecondaryId,
                                    collapsedRail = false,
                                    indented = true,
                                    folders = folders,
                                    moveWorkspaces = workspaces.filter { it.id != activeWorkspaceId },
                                    fgColor = fgColor,
                                    subColor = subColor,
                                    onSelect = { onSelectTab(tab.id) },
                                    onClose = { onCloseTab(tab.id) },
                                    onPin = { onPinTab(tab.id, !tab.current.isPinned) },
                                    onOpenInSplit = { onOpenInSplit(tab.id) },
                                    onMoveToFolder = { fId -> onMoveTabToFolder(tab.id, fId) },
                                    onMoveToWorkspace = { wsId -> onMoveTabToWorkspace(tab.id, wsId) },
                                )
                            }
                        }
                    }
                }

                items(ungroupedTabs, key = { it.id }) { tab ->
                    SidebarTabItem(
                        tab = tab,
                        selected = tab.id == selectedId,
                        inSplit = tab.id == splitSecondaryId,
                        collapsedRail = collapsed,
                        indented = false,
                        folders = if (isPrivate) emptyList() else folders,
                        moveWorkspaces = if (isPrivate) emptyList() else workspaces.filter { it.id != activeWorkspaceId },
                        fgColor = fgColor,
                        subColor = subColor,
                        onSelect = { onSelectTab(tab.id) },
                        onClose = { onCloseTab(tab.id) },
                        onPin = { onPinTab(tab.id, !tab.current.isPinned) },
                        onOpenInSplit = { onOpenInSplit(tab.id) },
                        onMoveToFolder = { fId -> onMoveTabToFolder(tab.id, fId) },
                        onMoveToWorkspace = { wsId -> onMoveTabToWorkspace(tab.id, wsId) },
                    )
                }
            }

            Spacer(Modifier.height(6.dp))
            if (collapsed) {
                IconButton(onClick = onNewTab, modifier = Modifier.align(Alignment.CenterHorizontally)) {
                    Icon(Icons.Outlined.Add, contentDescription = stringResource(R.string.new_tab), tint = MaterialTheme.colorScheme.primary)
                }
            } else {
                FilledTonalButton(
                    onClick = onNewTab,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(if (isPrivate) R.string.new_private_tab else R.string.new_tab))
                }
            }

            if (!isPrivate && workspaces.size > 1) {
                Spacer(Modifier.height(8.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                ) {
                    workspaces.forEach { ws ->
                        val active = ws.id == activeWorkspaceId
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(28.dp)
                                .clip(CircleShape)
                                .background(ws.color.color.copy(alpha = if (active) 0.25f else 0.10f))
                                .then(if (active) Modifier.border(1.5.dp, ws.color.color, CircleShape) else Modifier)
                                .clickable { onSwitchWorkspace(ws.id) },
                        ) {
                            Icon(ws.icon.vector, contentDescription = ws.name, tint = ws.color.color, modifier = Modifier.size(15.dp))
                        }
                    }
                }
            }
        }
    }

    if (glass) {
        Box(
            modifier = modifier
                .lightweightLiquidGlass(RoundedCornerShape(topEnd = 24.dp, bottomEnd = 24.dp), MaterialTheme.colorScheme.surfaceContainerLow),
        ) { body() }
    } else {
        Surface(
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            tonalElevation = 1.dp,
            modifier = modifier,
        ) { body() }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun PinnedCompactTile(
    tab: Tab,
    active: Boolean,
    onSelect: () -> Unit,
    onUnpin: () -> Unit,
    onOpenInSplit: () -> Unit,
) {
    val haptics = LocalHaptics.current
    var menuOpen by remember { mutableStateOf(false) }
    val host = tab.current.url.takeUnless { tab.current.isBlank }?.let(InputResolver::host).orEmpty()
    val shape = RoundedCornerShape(14.dp)

    Box {
        Surface(
            shape = shape,
            color = if (active) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceContainerHigh,
            modifier = Modifier
                .size(46.dp)
                .clip(shape)
                .then(if (active) Modifier.border(2.dp, MaterialTheme.colorScheme.primary, shape) else Modifier)
                .combinedClickable(
                    onClick = onSelect,
                    onLongClick = {
                        haptics.longPress()
                        menuOpen = true
                    },
                ),
        ) {
            Box(contentAlignment = Alignment.Center) {
                if (host.isNotEmpty()) {
                    Monogram(host, Modifier.size(30.dp))
                } else {
                    Icon(Icons.Outlined.PushPin, contentDescription = null, modifier = Modifier.size(18.dp))
                }
            }
        }
        DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
            DropdownMenuItem(
                text = { Text(stringResource(R.string.tab_unpin)) },
                leadingIcon = { Icon(Icons.Outlined.PushPin, null) },
                onClick = { menuOpen = false; onUnpin() },
            )
            DropdownMenuItem(
                text = { Text(stringResource(R.string.split_view_open)) },
                leadingIcon = { Icon(Icons.Outlined.VerticalSplit, null) },
                onClick = { menuOpen = false; onOpenInSplit() },
            )
        }
    }
}

@Composable
private fun SidebarFolderHeader(
    folder: TabFolder,
    count: Int,
    collapsedRail: Boolean,
    fgColor: Color,
    onToggle: () -> Unit,
) {
    val shape = RoundedCornerShape(14.dp)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = if (collapsedRail) Arrangement.Center else Arrangement.Start,
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(folder.color.color.copy(alpha = 0.14f))
            .clickable(onClick = onToggle)
            .padding(horizontal = 10.dp, vertical = 8.dp),
    ) {
        Icon(Icons.Outlined.Folder, contentDescription = folder.name, tint = folder.color.color, modifier = Modifier.size(18.dp))
        if (!collapsedRail) {
            Spacer(Modifier.width(8.dp))
            Text(
                text = "${folder.name} · $count",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
                color = fgColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            Icon(
                if (folder.collapsed) Icons.Outlined.ExpandMore else Icons.Outlined.ExpandLess,
                contentDescription = null,
                tint = fgColor.copy(alpha = 0.7f),
                modifier = Modifier.size(18.dp),
            )
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun SidebarTabItem(
    tab: Tab,
    selected: Boolean,
    inSplit: Boolean,
    collapsedRail: Boolean,
    indented: Boolean,
    folders: List<TabFolder>,
    moveWorkspaces: List<Workspace>,
    fgColor: Color,
    subColor: Color,
    onSelect: () -> Unit,
    onClose: () -> Unit,
    onPin: () -> Unit,
    onOpenInSplit: () -> Unit,
    onMoveToFolder: (String?) -> Unit,
    onMoveToWorkspace: (String) -> Unit,
) {
    val haptics = LocalHaptics.current
    var menuOpen by remember { mutableStateOf(false) }
    val state = tab.current
    val host = state.url.takeUnless { state.isBlank }?.let(InputResolver::host).orEmpty()
    val shape = RoundedCornerShape(14.dp)
    val highlighted = selected || inSplit

    Box {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = if (collapsedRail) Arrangement.Center else Arrangement.Start,
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = if (indented && !collapsedRail) 12.dp else 0.dp)
                .clip(shape)
                .background(
                    if (highlighted) MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.65f)
                    else Color.Transparent,
                )
                .combinedClickable(
                    onClick = onSelect,
                    onLongClick = {
                        haptics.longPress()
                        menuOpen = true
                    },
                )
                .padding(horizontal = 8.dp, vertical = 6.dp),
        ) {
            if (host.isNotEmpty()) {
                Monogram(host, Modifier.size(28.dp))
            } else {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier.size(28.dp).background(MaterialTheme.colorScheme.surfaceContainerHighest, CircleShape),
                ) {
                    Text("•", color = subColor)
                }
            }
            if (!collapsedRail) {
                Spacer(Modifier.width(10.dp))
                Text(
                    text = state.title.ifBlank { if (state.isBlank) stringResource(R.string.new_tab) else host },
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = if (highlighted) FontWeight.SemiBold else FontWeight.Normal,
                    color = fgColor,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                if (inSplit) {
                    Icon(Icons.Outlined.VerticalSplit, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(4.dp))
                }
                IconButton(onClick = onClose, modifier = Modifier.size(28.dp)) {
                    Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.close_tab), tint = subColor, modifier = Modifier.size(15.dp))
                }
            }
        }

        DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
            if (!state.isPrivate) {
                DropdownMenuItem(
                    text = { Text(stringResource(if (state.isPinned) R.string.tab_unpin else R.string.tab_pin)) },
                    leadingIcon = { Icon(Icons.Outlined.PushPin, null) },
                    onClick = { menuOpen = false; onPin() },
                )
            }
            if (!selected) {
                DropdownMenuItem(
                    text = { Text(stringResource(R.string.split_view_open)) },
                    leadingIcon = { Icon(Icons.Outlined.VerticalSplit, null) },
                    onClick = { menuOpen = false; onOpenInSplit() },
                )
            }
            if (!state.isPrivate && folders.isNotEmpty()) {
                folders.forEach { f ->
                    if (state.folderId != f.id) {
                        DropdownMenuItem(
                            text = { Text("${stringResource(R.string.tab_folder_move_to)}: ${f.name}") },
                            leadingIcon = { Icon(Icons.Outlined.Folder, null, tint = f.color.color) },
                            onClick = { menuOpen = false; onMoveToFolder(f.id) },
                        )
                    }
                }
                if (state.folderId != null) {
                    DropdownMenuItem(
                        text = { Text(stringResource(R.string.tab_folder_remove_from)) },
                        onClick = { menuOpen = false; onMoveToFolder(null) },
                    )
                }
            }
            moveWorkspaces.forEach { ws ->
                DropdownMenuItem(
                    text = { Text("${stringResource(R.string.workspace_move_to)}: ${ws.name}") },
                    leadingIcon = { Icon(ws.icon.vector, null, tint = ws.color.color) },
                    onClick = { menuOpen = false; onMoveToWorkspace(ws.id) },
                )
            }
        }
    }
}

@Composable
fun WideTopTabStrip(
    tabs: List<Tab>,
    folders: List<TabFolder>,
    selectedId: String?,
    splitSecondaryId: String?,
    activeWorkspace: Workspace?,
    isPrivate: Boolean,
    onSelectTab: (String) -> Unit,
    onCloseTab: (String) -> Unit,
    onToggleFolderCollapsed: (String) -> Unit,
    onNewTab: () -> Unit,
    onOpenOverview: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant
    val collapsedFolderIds = remember(folders) { folders.filter { it.collapsed }.map { it.id }.toSet() }

    val rowBody: @Composable () -> Unit = {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(44.dp)
                .padding(horizontal = 10.dp),
        ) {
            if (!isPrivate && activeWorkspace != null) {
                Surface(
                    shape = CircleShape,
                    color = activeWorkspace.color.color.copy(alpha = 0.18f),
                    modifier = Modifier.clip(CircleShape).clickable(onClick = onOpenOverview),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    ) {
                        Icon(activeWorkspace.icon.vector, null, tint = activeWorkspace.color.color, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(5.dp))
                        Text(activeWorkspace.name, style = MaterialTheme.typography.labelMedium, color = fgColor)
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState()),
            ) {
                if (!isPrivate) {
                    folders.forEach { folder ->
                        Surface(
                            shape = CircleShape,
                            color = folder.color.color.copy(alpha = 0.20f),
                            modifier = Modifier
                                .clip(CircleShape)
                                .clickable { onToggleFolderCollapsed(folder.id) },
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            ) {
                                Icon(Icons.Outlined.Folder, null, tint = folder.color.color, modifier = Modifier.size(14.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(folder.name, style = MaterialTheme.typography.labelMedium, color = fgColor)
                            }
                        }
                    }
                }

                tabs.filter { isPrivate || it.current.folderId !in collapsedFolderIds }.forEach { tab ->
                    val state = tab.current
                    val active = tab.id == selectedId || tab.id == splitSecondaryId
                    val host = state.url.takeUnless { state.isBlank }?.let(InputResolver::host).orEmpty()
                    Surface(
                        shape = CircleShape,
                        color = if (active) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceContainerHigh,
                        modifier = Modifier
                            .height(34.dp)
                            .widthIn(max = if (state.isPinned) 52.dp else 188.dp)
                            .clip(CircleShape)
                            .clickable { onSelectTab(tab.id) },
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 10.dp),
                        ) {
                            if (state.isPinned) {
                                Icon(Icons.Outlined.PushPin, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(14.dp))
                            } else {
                                Text(
                                    text = state.title.ifBlank { if (state.isBlank) stringResource(R.string.new_tab) else host },
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal,
                                    color = if (active) MaterialTheme.colorScheme.onPrimaryContainer else fgColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f, fill = false),
                                )
                                Spacer(Modifier.width(4.dp))
                                Icon(
                                    Icons.Outlined.Close,
                                    contentDescription = stringResource(R.string.close_tab),
                                    tint = subColor,
                                    modifier = Modifier
                                        .size(16.dp)
                                        .clip(CircleShape)
                                        .clickable { onCloseTab(tab.id) },
                                )
                            }
                        }
                    }
                }
            }

            IconButton(onClick = onNewTab, modifier = Modifier.size(34.dp)) {
                Icon(Icons.Outlined.Add, contentDescription = stringResource(R.string.new_tab), tint = fgColor, modifier = Modifier.size(18.dp))
            }
        }
    }

    if (glass) {
        Box(modifier.lightweightLiquidGlass(RoundedCornerShape(0.dp), MaterialTheme.colorScheme.surfaceContainer)) {
            rowBody()
        }
    } else {
        Surface(color = MaterialTheme.colorScheme.surfaceContainer, modifier = modifier) {
            rowBody()
        }
    }
}
