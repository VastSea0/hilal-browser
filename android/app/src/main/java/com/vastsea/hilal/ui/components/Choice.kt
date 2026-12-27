package com.vastsea.hilal.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.ui.theme.LocalIsGlass

/** Buttons side by side, of which one is selected. */
@Composable
fun <T> Choice(
    options: List<T>,
    selected: T,
    onSelect: (T) -> Unit,
    modifier: Modifier = Modifier,
    label: @Composable RowScope.(T) -> Unit,
) {
    if (LocalIsGlass.current) {
        GlassChoice(options, selected, onSelect, modifier, label)
        return
    }
    Row(modifier.fillMaxWidth().selectableGroup(), Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween)) {
        options.forEachIndexed { index, option ->
            ToggleButton(
                checked = option == selected,
                onCheckedChange = { onSelect(option) },
                shapes = when (index) {
                    0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                    options.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                    else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                },
                modifier = Modifier.weight(1f).semantics { role = Role.RadioButton },
            ) { label(option) }
        }
    }
}

/** A [Choice] whose labels are words. */
@Composable
fun <T> TextChoice(options: Map<T, String>, selected: T, modifier: Modifier = Modifier, onSelect: (T) -> Unit) =
    Choice(options.keys.toList(), selected, onSelect, modifier) {
        val size = LocalTextStyle.current.fontSize
        Text(
            options.getValue(it),
            autoSize = TextAutoSize.StepBased(minFontSize = size * 0.7, maxFontSize = size),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }

/** Chips of which one is selected, for names that are too long for a [TextChoice]. */
@Composable
fun <T> ChipChoice(options: Collection<T>, selected: T, onSelect: (T) -> Unit, label: @Composable (T) -> Unit) =
    FlowRow(Modifier.selectableGroup(), Arrangement.spacedBy(8.dp)) {
        for (option in options) FilterChip(
            selected = option == selected,
            onClick = { onSelect(option) },
            label = { label(option) },
            modifier = Modifier.semantics { role = Role.RadioButton },
        )
    }

/** A row of a [Group] that has a [TextChoice] below its title. */
@Composable
fun <T> ChoiceRow(title: String, options: Map<T, String>, selected: T, summary: String? = null, onSelect: (T) -> Unit) = PanelRow {
    Text(title)
    TextChoice(options, selected, onSelect = onSelect)
    if (summary != null) Text(summary, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
}

/** A track with a bright thumb that slides to the selected option. */
@Composable
private fun <T> GlassChoice(
    options: List<T>,
    selected: T,
    onSelect: (T) -> Unit,
    modifier: Modifier,
    label: @Composable RowScope.(T) -> Unit,
) {
    val position by animateFloatAsState(
        options.indexOf(selected).toFloat(),
        MaterialTheme.motionScheme.defaultSpatialSpec(),
        label = "thumb",
    )
    val colors = MaterialTheme.colorScheme
    val isRightToLeft = LocalLayoutDirection.current == LayoutDirection.Rtl
    Row(
        modifier
            .fillMaxWidth()
            .height(40.dp)
            .background(colors.onSurface.copy(alpha = 0.08f), CircleShape)
            .padding(3.dp)
            .drawBehind {
                val width = size.width / options.size
                val place = if (isRightToLeft) options.lastIndex - position else position
                drawRoundRect(colors.surfaceBright, Offset(width * place, 0f), Size(width, size.height), CornerRadius(size.height / 2))
            }
            .selectableGroup(),
    ) {
        options.forEach { option ->
            Row(
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .weight(1f)
                    .height(34.dp)
                    .clip(CircleShape)
                    .selectable(option == selected, role = Role.RadioButton) { onSelect(option) }
                    .padding(horizontal = 8.dp),
            ) { label(option) }
        }
    }
}
