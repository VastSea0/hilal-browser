package com.vastsea.hilal.ui.browser

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.plus
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CreateNewFolder
import androidx.compose.material.icons.outlined.DeleteSweep
import androidx.compose.material3.AssistChip
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MediumExtendedFloatingActionButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.SwipeToDismissBox
import androidx.compose.material3.SwipeToDismissBoxState
import androidx.compose.material3.SwipeToDismissBoxValue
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
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Editor
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.SiteIcon
import com.vastsea.hilal.ui.components.TextChoice
import com.vastsea.hilal.ui.components.rowColor
import com.vastsea.hilal.ui.components.screenBackground

/** All tabs of the workspace, or all private ones, with pictures of their pages. */
@Composable
fun TabOverview(app: AppState, modifier: Modifier = Modifier) {
    val tabs = app.hilal.tabs
    var isPrivate by remember { mutableStateOf(tabs.active?.isPrivate == true) }
    val title = stringResource(R.string.tabs)
    BackHandler(onBack = app::closePanel)

    Scaffold(
        topBar = {
            Column(Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal))) {
                TopBar(app, isPrivate) { isPrivate = it }
                if (!isPrivate && app.showsWorkspaces) Workspaces(app)
            }
        },
        floatingActionButton = {
            MediumExtendedFloatingActionButton({ app.newTab(isPrivate = isPrivate) }) {
                Icon(Icons.Outlined.Add, contentDescription = null)
                Text(stringResource(if (isPrivate) R.string.new_private_tab else R.string.new_tab), Modifier.padding(start = 12.dp))
            }
        },
        containerColor = Color.Transparent,
        contentWindowInsets = WindowInsets.safeDrawing,
        modifier = modifier.fillMaxSize().semantics { paneTitle = title }.screenBackground(),
    ) { padding ->
        if (isPrivate && app.isLocked) LockedTabs(app::unlock, Modifier.padding(padding))
        else TabGrid(app, isPrivate, padding + PaddingValues(start = 12.dp, top = 8.dp, end = 12.dp, bottom = 96.dp))
    }
}

@Composable
private fun TopBar(app: AppState, isPrivate: Boolean, onChange: (Boolean) -> Unit) = Row(
    verticalAlignment = Alignment.CenterVertically,
    modifier = Modifier.padding(start = 12.dp, top = 8.dp, end = 4.dp, bottom = 8.dp),
) {
    val tabs = app.hilal.tabs
    TextChoice(
        mapOf(
            false to stringResource(R.string.tabs_normal, tabs.tabsOf().size),
            true to stringResource(R.string.tabs_private, tabs.privateTabs.size),
        ),
        isPrivate,
        Modifier.weight(1f),
        onChange,
    )
    MenuButton {
        if (!isPrivate) Item(stringResource(R.string.folder_new), Icons.Outlined.CreateNewFolder) { app.editor = Editor.ForFolder(null) }
        Item(stringResource(R.string.close_all_tabs), Icons.Outlined.DeleteSweep) { tabs.closeAll(isPrivate) }
    }
    IconButton(app::closePanel) { Icon(Icons.Outlined.Close, stringResource(R.string.close)) }
}

@Composable
private fun Workspaces(app: AppState) = LazyRow(
    contentPadding = PaddingValues(horizontal = 12.dp),
    horizontalArrangement = Arrangement.spacedBy(8.dp),
) {
    val tabs = app.hilal.tabs
    items(tabs.workspaces, { it.id }) { workspace ->
        val isCurrent = workspace == tabs.workspace
        FilterChip(
            isCurrent,
            onClick = { if (isCurrent) app.editor = Editor.ForWorkspace(workspace) else tabs.switchTo(workspace) },
            label = { Text("${workspace.name} · ${tabs.tabsOf(workspace.id).size}") },
            leadingIcon = { Icon(workspace.icon.picture, contentDescription = null, tint = workspace.color.color) },
        )
    }
    item {
        AssistChip(
            { app.editor = Editor.ForWorkspace(null) },
            { Text(stringResource(R.string.workspace_new)) },
            leadingIcon = { Icon(Icons.Outlined.Add, contentDescription = null) },
        )
    }
}

@Composable
private fun TabGrid(app: AppState, isPrivate: Boolean, padding: PaddingValues) {
    val tabs = app.hilal.tabs
    val pinned = if (isPrivate) emptyList() else tabs.tabsOf().filter { it.isPinned }
    LazyVerticalGrid(
        GridCells.Adaptive(156.dp),
        contentPadding = padding,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (pinned.isNotEmpty()) item("pinned", { GridItemSpan(maxLineSpan) }) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                for (tab in pinned) PinnedTile(app, tab)
            }
        }
        items(tabs.rowsOf(isPrivate), { it.id }, { GridItemSpan(if (it is TabFolder) maxLineSpan else 1) }) { row ->
            when (row) {
                is Tab -> TabCard(app, row, Modifier.animateItem())
                is TabFolder -> FolderItem(app, row, Modifier.animateItem())
            }
        }
    }
}

/** A tab with a picture of its page. It can be swiped away. */
@Composable
private fun TabCard(app: AppState, tab: Tab, modifier: Modifier) {
    // Not saved, so that a tab comes back in its place when closing it is undone.
    val swipe = remember { SwipeToDismissBoxState(SwipeToDismissBoxValue.Settled) { it * 0.4f } }
    val shape = RoundedCornerShape(20.dp)
    val isShown = app.hilal.tabs.isShown(tab)
    SwipeToDismissBox(swipe, backgroundContent = {}, modifier, onDismiss = { app.hilal.tabs.close(tab) }) {
        Surface(shape = shape, color = rowColor) {
            TabBox(app, tab, if (isShown) Modifier.border(2.dp, MaterialTheme.colorScheme.primary, shape) else Modifier) {
                Column {
                    Row(Modifier.padding(start = 12.dp), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
                        SiteIcon(hostOf(tab.url), 22.dp)
                        Text(
                            tab.label,
                            style = MaterialTheme.typography.labelLarge,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f),
                        )
                        CloseButton(app, tab)
                    }
                    TabPicture(
                        tab,
                        Modifier.padding(start = 6.dp, end = 6.dp, bottom = 6.dp).fillMaxWidth().aspectRatio(0.78f).clip(RoundedCornerShape(14.dp)),
                    )
                }
            }
        }
    }
}
