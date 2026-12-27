package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CreateNewFolder
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.FolderOff
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Editor
import com.vastsea.hilal.ui.components.CheckLine
import com.vastsea.hilal.ui.components.ColorDots
import com.vastsea.hilal.ui.components.EditorButtons
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.Menu
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SiteIcon
import com.vastsea.hilal.ui.theme.LocalHaptics

val WorkspaceColor.color: Color get() = Color(argb)

/** The name of the page in a list of tabs. */
val Tab.label: String
    @Composable get() = if (isBlank) stringResource(R.string.new_tab) else name

fun TabStore.isShown(tab: Tab): Boolean = tab == selected || tab == second

/** Switches to another workspace, changes this one or makes a new one. */
@Composable
fun WorkspaceMenu(app: AppState, isOpen: Boolean, onClose: () -> Unit) = Menu(isOpen, onClose) {
    val tabs = app.hilal.tabs
    for (workspace in tabs.workspaces) Item(workspace.name, workspace.icon.picture, workspace.color.color) { tabs.switchTo(workspace) }
    HorizontalDivider()
    Item(stringResource(R.string.workspace_edit), Icons.Outlined.Edit) { app.editor = Editor.ForWorkspace(tabs.workspace) }
    Item(stringResource(R.string.workspace_new), Icons.Outlined.Add) { app.editor = Editor.ForWorkspace(null) }
}

/** What can be done with a tab of a list. */
@Composable
fun TabMenu(app: AppState, tab: Tab, isOpen: Boolean, onClose: () -> Unit) = Menu(isOpen, onClose) {
    val tabs = app.hilal.tabs
    if (!tabs.isShown(tab)) Item(stringResource(R.string.open_beside), Icons.Outlined.VerticalSplit) {
        app.closePanel()
        tabs.splitWith(tab)
    }
    if (!tab.isPrivate) {
        Item(stringResource(if (tab.isPinned) R.string.unpin else R.string.pin), Icons.Outlined.PushPin) { tabs.setPinned(tab, !tab.isPinned) }
        Item(stringResource(R.string.folder_new), Icons.Outlined.CreateNewFolder) { app.editor = Editor.ForFolder(null, tab) }
        if (tab.folderId != null) Item(stringResource(R.string.folder_leave), Icons.Outlined.FolderOff) { tabs.moveToFolder(tab, null) }
        for (folder in tabs.shownFolders) if (folder.id != tab.folderId) {
            Item(stringResource(R.string.move_to, folder.name), Icons.Outlined.Folder, folder.color.color) { tabs.moveToFolder(tab, folder) }
        }
        for (workspace in tabs.workspaces) if (workspace.id != tab.workspaceId) {
            Item(stringResource(R.string.move_to, workspace.name), workspace.icon.picture, workspace.color.color) { tabs.moveTo(workspace, tab) }
        }
    }
    Item(stringResource(R.string.close_tab), Icons.Outlined.Close) { tabs.close(tab) }
}

/** Goes to a tab, or opens its menu when it is held. */
@Composable
fun TabBox(app: AppState, tab: Tab, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val tabs = app.hilal.tabs
    val haptics = LocalHaptics.current
    val label = tab.label
    var isMenuOpen by remember { mutableStateOf(false) }
    Box {
        Box(
            contentAlignment = Alignment.Center,
            modifier = modifier
                .combinedClickable(
                    onLongClickLabel = stringResource(R.string.menu),
                    onLongClick = {
                        haptics.longPress()
                        isMenuOpen = true
                    },
                ) {
                    app.closePanel()
                    tabs.select(tab)
                }
                .semantics {
                    contentDescription = label
                    selected = tabs.isShown(tab)
                },
        ) { content() }
        TabMenu(app, tab, isMenuOpen) { isMenuOpen = false }
    }
}

/** A pinned tab: only the icon of its site. */
@Composable
fun PinnedTile(app: AppState, tab: Tab) =
    TabBox(app, tab, Modifier.item(app.hilal.tabs.isShown(tab)).size(48.dp)) { SiteIcon(hostOf(tab.url), 28.dp) }

/** A tab in a list beside or above the page. In a narrow list it is only its icon. */
@Composable
fun TabItem(app: AppState, tab: Tab, modifier: Modifier = Modifier, isNarrow: Boolean = false) {
    if (isNarrow) return PinnedTile(app, tab)
    TabBox(app, tab, modifier.item(app.hilal.tabs.isShown(tab)).height(44.dp)) {
        Row(Modifier.padding(start = 10.dp), Arrangement.spacedBy(10.dp), Alignment.CenterVertically) {
            SiteIcon(hostOf(tab.url), 24.dp)
            ItemText(tab.label)
            CloseButton(app, tab)
        }
    }
}

/** A folder in any list of tabs. A tap opens or closes it. */
@Composable
fun FolderItem(app: AppState, folder: TabFolder, modifier: Modifier = Modifier, isNarrow: Boolean = false) {
    val tabs = app.hilal.tabs
    val color = folder.color.color
    Row(
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier
            .clip(ITEM_SHAPE)
            .background(color.copy(alpha = 0.16f))
            .combinedClickable(
                onLongClickLabel = stringResource(R.string.edit),
                onLongClick = { app.editor = Editor.ForFolder(folder) },
            ) { tabs.update(folder.copy(collapsed = !folder.collapsed)) }
            .height(44.dp)
            .padding(horizontal = 12.dp),
    ) {
        Icon(Icons.Outlined.Folder, contentDescription = folder.name.takeIf { isNarrow }, tint = color)
        if (isNarrow) return@Row
        ItemText("${folder.name} · ${tabs.tabsOf().count { it.folderId == folder.id }}")
        Icon(if (folder.collapsed) Icons.Outlined.ExpandMore else Icons.Outlined.ExpandLess, contentDescription = null)
    }
}

@Composable
private fun RowScope.ItemText(text: String) = Text(
    text,
    style = MaterialTheme.typography.bodyMedium,
    maxLines = 1,
    overflow = TextOverflow.Ellipsis,
    modifier = Modifier.weight(1f),
)

@Composable
fun CloseButton(app: AppState, tab: Tab) = IconButton({ app.hilal.tabs.close(tab) }, Modifier.size(40.dp)) {
    Icon(Icons.Outlined.Close, stringResource(R.string.close_tab), Modifier.size(18.dp))
}

private val ITEM_SHAPE = RoundedCornerShape(14.dp)

@Composable
private fun Modifier.item(isSelected: Boolean): Modifier =
    clip(ITEM_SHAPE).background(if (isSelected) MaterialTheme.colorScheme.secondaryContainer else Color.Transparent)

/** Changes [folder], or makes a new one with [tab] in it. */
@Composable
fun FolderSheet(tabs: TabStore, folder: TabFolder?, tab: Tab?, onClosed: () -> Unit) {
    var name by remember { mutableStateOf(folder?.name.orEmpty()) }
    var color by remember { mutableStateOf(folder?.color ?: WorkspaceColor.entries.random()) }
    var isDeleting by remember { mutableStateOf(false) }

    Sheet(onClosed, stringResource(if (folder == null) R.string.folder_new else R.string.folder_edit)) { closeThen ->
        Group {
            PanelRow {
                LabeledField(name, stringResource(R.string.name)) { name = it.take(40) }
                ColorDots(color) { color = it }
            }
        }
        EditorButtons(
            isComplete = name.isNotBlank(),
            onDelete = if (folder == null) null else ({ isDeleting = true }),
            onSave = {
                closeThen {
                    if (folder != null) tabs.update(folder.copy(name = name.trim(), color = color))
                    else {
                        val new = tabs.createFolder(name.trim(), color)
                        if (tab != null) tabs.moveToFolder(tab, new)
                    }
                }
            },
        )
        if (isDeleting && folder != null) {
            var closeTabs by remember { mutableStateOf(false) }
            Question(
                stringResource(R.string.delete_title, folder.name),
                stringResource(R.string.delete),
                isDestructive = true,
                onAnswer = { delete ->
                    isDeleting = false
                    if (delete) closeThen { tabs.deleteFolder(folder, closeTabs) }
                },
            ) { CheckLine(stringResource(R.string.folder_close_tabs), closeTabs) { closeTabs = it } }
        }
    }
}
