package com.vastsea.hilal.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.WorkspaceColor

/** The colors that workspaces and folders can have. */
@Composable
fun ColorDots(selected: WorkspaceColor?, modifier: Modifier = Modifier, onSelect: (WorkspaceColor) -> Unit) = FlowRow(
    horizontalArrangement = Arrangement.spacedBy(12.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
    modifier = modifier.selectableGroup(),
) {
    for (option in WorkspaceColor.entries) {
        val name = stringResource(option.label)
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(Color(option.argb))
                .selectable(option == selected, role = Role.RadioButton) { onSelect(option) }
                .semantics { contentDescription = name },
        ) {
            if (option == selected) Icon(Icons.Outlined.Check, contentDescription = null, tint = Color.White)
        }
    }
}

private val WorkspaceColor.label: Int
    get() = when (this) {
        WorkspaceColor.Blue -> R.string.color_blue
        WorkspaceColor.Turquoise -> R.string.color_turquoise
        WorkspaceColor.Green -> R.string.color_green
        WorkspaceColor.Yellow -> R.string.color_yellow
        WorkspaceColor.Orange -> R.string.color_orange
        WorkspaceColor.Red -> R.string.color_red
        WorkspaceColor.Pink -> R.string.color_pink
        WorkspaceColor.Purple -> R.string.color_purple
    }
