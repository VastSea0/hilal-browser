package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.layout.FlowRow
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Circle
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Flight
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.outlined.SportsEsports
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material.icons.outlined.Work
import androidx.compose.material3.Icon
import androidx.compose.material3.IconToggleButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.browser.WorkspaceIcon
import com.vastsea.hilal.ui.components.ColorDots
import com.vastsea.hilal.ui.components.EditorButtons
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SwitchRow

val WorkspaceIcon.picture: ImageVector
    get() = when (this) {
        WorkspaceIcon.Circle -> Icons.Outlined.Circle
        WorkspaceIcon.Home -> Icons.Outlined.Home
        WorkspaceIcon.Work -> Icons.Outlined.Work
        WorkspaceIcon.School -> Icons.Outlined.School
        WorkspaceIcon.Shopping -> Icons.Outlined.ShoppingBag
        WorkspaceIcon.Code -> Icons.Outlined.Code
        WorkspaceIcon.Travel -> Icons.Outlined.Flight
        WorkspaceIcon.Games -> Icons.Outlined.SportsEsports
        WorkspaceIcon.Heart -> Icons.Outlined.FavoriteBorder
        WorkspaceIcon.Star -> Icons.Outlined.StarOutline
    }

private val WorkspaceIcon.label: Int
    get() = when (this) {
        WorkspaceIcon.Circle -> R.string.icon_circle
        WorkspaceIcon.Home -> R.string.icon_home
        WorkspaceIcon.Work -> R.string.icon_work
        WorkspaceIcon.School -> R.string.icon_school
        WorkspaceIcon.Shopping -> R.string.icon_shopping
        WorkspaceIcon.Code -> R.string.icon_code
        WorkspaceIcon.Travel -> R.string.icon_travel
        WorkspaceIcon.Games -> R.string.icon_games
        WorkspaceIcon.Heart -> R.string.icon_heart
        WorkspaceIcon.Star -> R.string.icon_star
    }

/** Changes [workspace], or makes a new one and switches to it. */
@Composable
fun WorkspaceSheet(tabs: TabStore, workspace: Workspace?, onClosed: () -> Unit) {
    val isFirst = workspace?.id == Workspace.DEFAULT_ID
    var name by remember { mutableStateOf(workspace?.name.orEmpty()) }
    var icon by remember { mutableStateOf(workspace?.icon ?: WorkspaceIcon.Circle) }
    var color by remember { mutableStateOf(workspace?.color ?: WorkspaceColor.entries.random()) }
    var isolated by remember { mutableStateOf(workspace?.isolated ?: true) }
    var isDeleting by remember { mutableStateOf(false) }

    Sheet(onClosed, stringResource(if (workspace == null) R.string.workspace_new else R.string.workspace_edit)) { closeThen ->
        Group {
            PanelRow {
                LabeledField(name, stringResource(R.string.name)) { name = it.take(40) }
                FlowRow {
                    for (option in WorkspaceIcon.entries) IconToggleButton(option == icon, { icon = option }) {
                        Icon(option.picture, stringResource(option.label))
                    }
                }
                ColorDots(color) { color = it }
            }
            if (!isFirst) SwitchRow(
                stringResource(R.string.workspace_isolated),
                isolated,
                summary = stringResource(if (workspace?.isolated == true) R.string.workspace_isolated_warning else R.string.workspace_isolated_summary),
            ) { isolated = it }
        }
        EditorButtons(
            isComplete = name.isNotBlank(),
            onDelete = if (workspace == null || isFirst) null else ({ isDeleting = true }),
            onSave = {
                closeThen {
                    val edited = Workspace(name.trim(), icon, color, isolated && !isFirst)
                    if (workspace != null) tabs.update(edited.copy(id = workspace.id))
                    else {
                        tabs.add(edited)
                        tabs.switchTo(edited)
                    }
                }
            },
        )
        if (isDeleting && workspace != null) Question(
            title = stringResource(R.string.delete_title, workspace.name),
            action = stringResource(R.string.delete),
            isDestructive = true,
            onAnswer = { delete ->
                isDeleting = false
                if (delete) closeThen { tabs.delete(workspace) }
            },
        ) { Text(stringResource(R.string.workspace_delete_body)) }
    }
}
