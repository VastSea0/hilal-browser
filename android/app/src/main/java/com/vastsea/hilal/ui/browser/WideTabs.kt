package com.vastsea.hilal.ui.browser

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ChevronLeft
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.CreateNewFolder
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconToggleButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.browser.TabRow
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Editor
import com.vastsea.hilal.ui.Panel

private val TabStore.isPrivate: Boolean get() = active?.isPrivate == true

private val TabStore.pinned: List<Tab> get() = if (isPrivate) emptyList() else tabsOf().filter { it.isPinned }

/** The tabs beside the page, on a wide screen. */
@Composable
fun TabSidebar(app: AppState) {
    val tabs = app.hilal.tabs
    val pinned = tabs.pinned
    val rows = tabs.rowsOf(tabs.isPrivate)
    var isNarrow by rememberSaveable { mutableStateOf(false) }
    val width by animateDpAsState(if (isNarrow) 64.dp else 252.dp, MaterialTheme.motionScheme.defaultSpatialSpec(), label = "width")

    Column(
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Vertical))
            .width(width)
            .fillMaxHeight()
            .padding(8.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (!isNarrow) {
                Box(Modifier.weight(1f)) { WorkspaceButton(app) }
                if (!tabs.isPrivate) IconButton({ app.editor = Editor.ForFolder(null) }) {
                    Icon(Icons.Outlined.CreateNewFolder, stringResource(R.string.folder_new))
                }
                IconButton({ app.panel = Panel.Colors }) { Icon(Icons.Outlined.Palette, stringResource(R.string.colors_title)) }
            }
            IconButton({ isNarrow = !isNarrow }) {
                if (isNarrow) Icon(Icons.Outlined.ChevronRight, stringResource(R.string.sidebar_expand))
                else Icon(Icons.Outlined.ChevronLeft, stringResource(R.string.sidebar_collapse))
            }
        }
        LazyColumn(
            Modifier.weight(1f),
            rememberListAt(rows, tabs.active, before = if (pinned.isEmpty()) 0 else 1),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            if (pinned.isNotEmpty()) item("pinned") {
                FlowRow(Modifier.padding(bottom = 4.dp), Arrangement.spacedBy(4.dp), Arrangement.spacedBy(4.dp)) {
                    for (tab in pinned) PinnedTile(app, tab)
                }
            }
            items(rows, { it.id }) { RowItem(app, it, Modifier.animateItem().fillMaxWidth(), isNarrow) }
        }
        if (isNarrow) {
            NewTabButton(app)
            return@Column
        }
        FilledTonalButton({ app.newTab(isPrivate = tabs.isPrivate) }, Modifier.fillMaxWidth()) {
            Icon(Icons.Outlined.Add, contentDescription = null, Modifier.padding(end = 8.dp))
            Text(stringResource(if (tabs.isPrivate) R.string.new_private_tab else R.string.new_tab))
        }
        if (tabs.workspaces.size > 1 && !tabs.isPrivate) {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), Arrangement.Center) {
                for (workspace in tabs.workspaces) IconToggleButton(workspace == tabs.workspace, { tabs.switchTo(workspace) }) {
                    Icon(workspace.icon.picture, workspace.name, tint = workspace.color.color)
                }
            }
        }
    }
}

/** The tabs above the page, on a wide screen. */
@Composable
fun TabStrip(app: AppState) {
    val tabs = app.hilal.tabs
    val rows = tabs.pinned + tabs.rowsOf(tabs.isPrivate)
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 4.dp), Arrangement.spacedBy(4.dp), Alignment.CenterVertically) {
        WorkspaceButton(app)
        LazyRow(
            Modifier.weight(1f),
            rememberListAt(rows, tabs.active),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            items(rows, { it.id }) {
                RowItem(app, it, Modifier.animateItem().width(188.dp), isNarrow = it is Tab && it.isPinned)
            }
        }
        NewTabButton(app)
    }
}

@Composable
private fun RowItem(app: AppState, row: TabRow, modifier: Modifier, isNarrow: Boolean) = when (row) {
    is Tab -> TabItem(app, row, modifier, isNarrow)
    is TabFolder -> FolderItem(app, row, modifier, isNarrow)
}

@Composable
private fun NewTabButton(app: AppState) = IconButton({ app.newTab(isPrivate = app.hilal.tabs.isPrivate) }) {
    Icon(Icons.Outlined.Add, stringResource(R.string.new_tab))
}

/** Names the workspace, or says that these are private tabs, and leads to the other workspaces. */
@Composable
private fun WorkspaceButton(app: AppState) {
    val tabs = app.hilal.tabs
    if (!tabs.isPrivate && !app.showsWorkspaces) return
    var isMenuOpen by remember { mutableStateOf(false) }
    Box {
        TextButton({ isMenuOpen = true }, contentPadding = PaddingValues(horizontal = 12.dp)) {
            if (tabs.isPrivate) Icon(Icons.Outlined.VisibilityOff, contentDescription = null, tint = MaterialTheme.colorScheme.tertiary)
            else Icon(tabs.workspace.icon.picture, contentDescription = null, tint = tabs.workspace.color.color)
            Spacer(Modifier.width(8.dp))
            Text(
                if (tabs.isPrivate) stringResource(R.string.private_tabs) else tabs.workspace.name,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.widthIn(max = 120.dp),
            )
        }
        WorkspaceMenu(app, isMenuOpen) { isMenuOpen = false }
    }
}

/** Keeps [tab] in view. There are [before] other items above the [rows]. */
@Composable
private fun rememberListAt(rows: List<TabRow>, tab: Tab?, before: Int = 0): LazyListState {
    val state = rememberLazyListState()
    LaunchedEffect(tab) {
        val index = rows.indexOfFirst { it == tab }
        if (index >= 0 && state.layoutInfo.visibleItemsInfo.none { it.key == tab?.id }) state.animateScrollToItem(index + before)
    }
    return state
}
