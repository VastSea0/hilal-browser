package com.vastsea.hilal.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyItemScope
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItemColors
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.ListItemShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderState
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.ui.theme.LocalIsGlass

/** The color of rows and fields. In the glass style the background shows through. */
val rowColor: Color
    @Composable get() = MaterialTheme.colorScheme.surfaceBright.copy(alpha = if (LocalIsGlass.current) 0.5f else 1f)

private val rowColors: ListItemColors
    @Composable get() = ListItemDefaults.segmentedColors(containerColor = rowColor, disabledContainerColor = rowColor)

/** The corners of a row between others. A [Group] rounds its outer corners itself. */
private val innerShapes: ListItemShapes
    @Composable get() = ListItemDefaults.segmentedShapes(index = 1, count = 3)

/** Rows that belong together. */
@Composable
fun Group(title: String? = null, modifier: Modifier = Modifier, rows: @Composable ColumnScope.() -> Unit) {
    Column(modifier) {
        if (title != null) GroupTitle(title)
        Column(
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
            modifier = Modifier.clip(MaterialTheme.shapes.large),
            content = rows,
        )
    }
}

@Composable
fun GroupTitle(title: String, modifier: Modifier = Modifier) = Text(
    title,
    style = MaterialTheme.typography.titleSmall,
    color = MaterialTheme.colorScheme.primary,
    modifier = modifier.padding(start = 16.dp, top = 16.dp, bottom = 8.dp).semantics { heading() },
)

/** A [Group] that makes its rows only when they come into view. */
fun LazyListScope.group(title: @Composable () -> String?, rows: @Composable ColumnScope.() -> Unit) = item {
    Group(title(), rows = rows)
}

/** A [Group] for lists of any length. Every [row] gets the corners that its place needs. */
fun <T> LazyListScope.group(
    title: String?,
    items: List<T>,
    key: (T) -> Any,
    row: @Composable LazyItemScope.(item: T, shapes: ListItemShapes) -> Unit,
) {
    if (title != null) item(key = title) { GroupTitle(title, Modifier.animateItem()) }
    itemsIndexed(items, { _, item -> key(item) }) { index, item ->
        row(item, ListItemDefaults.segmentedShapes(index, items.size))
    }
}

@Composable
fun ListRow(
    title: String,
    modifier: Modifier = Modifier,
    summary: String? = null,
    icon: ImageVector? = null,
    leading: (@Composable () -> Unit)? = icon?.let { { Icon(it, contentDescription = null) } },
    trailing: (@Composable () -> Unit)? = null,
    enabled: Boolean = true,
    isSingleLine: Boolean = false,
    shapes: ListItemShapes = innerShapes,
    onLongClick: (() -> Unit)? = null,
    onClick: (() -> Unit)? = null,
) {
    val lines = if (isSingleLine) 1 else Int.MAX_VALUE
    val content = @Composable { Text(title, maxLines = lines, overflow = TextOverflow.Ellipsis) }
    val supporting = summary?.let { @Composable { Text(it, maxLines = lines, overflow = TextOverflow.Ellipsis) } }
    if (onClick == null) SegmentedListItem(
        shapes,
        modifier,
        enabled,
        leading,
        trailing,
        supportingContent = supporting,
        verticalAlignment = Alignment.CenterVertically,
        colors = rowColors,
        content = content,
    ) else SegmentedListItem(
        onClick,
        shapes,
        modifier,
        enabled,
        leading,
        trailing,
        supportingContent = supporting,
        verticalAlignment = Alignment.CenterVertically,
        onLongClick = onLongClick,
        colors = rowColors,
        content = content,
    )
}

@Composable
fun SwitchRow(
    title: String,
    checked: Boolean,
    summary: String? = null,
    icon: ImageVector? = null,
    enabled: Boolean = true,
    onChange: (Boolean) -> Unit,
) = SegmentedListItem(
    checked = checked,
    onCheckedChange = onChange,
    shapes = innerShapes.let { it.copy(selectedShape = it.shape) },
    modifier = Modifier.semantics { role = Role.Switch },
    enabled = enabled,
    leadingContent = icon?.let { { Icon(it, contentDescription = null) } },
    trailingContent = { Switch(checked, onCheckedChange = null, enabled = enabled) },
    supportingContent = summary?.let { { Text(it) } },
    verticalAlignment = Alignment.CenterVertically,
    colors = rowColors.let { it.copy(selectedContainerColor = it.containerColor, selectedContentColor = it.contentColor) },
) { Text(title) }

/** One of several rows of which one is selected. */
@Composable
fun OptionRow(
    title: String,
    selected: Boolean,
    summary: String? = null,
    leading: @Composable () -> Unit = { RadioButton(selected, onClick = null) },
    trailing: (@Composable () -> Unit)? = null,
    onSelect: () -> Unit,
) = SegmentedListItem(
    selected = selected,
    onClick = onSelect,
    shapes = innerShapes,
    leadingContent = leading,
    trailingContent = trailing,
    supportingContent = summary?.let { { Text(it) } },
    verticalAlignment = Alignment.CenterVertically,
    colors = rowColors,
) { Text(title) }

/** Any other content that looks like a row of a [Group]. */
@Composable
fun PanelRow(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) = SegmentedListItem(
    shapes = innerShapes,
    modifier = modifier,
    colors = rowColors,
) { Column(Modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp), content = content) }

@Composable
fun SliderRow(title: String, value: Float, range: ClosedFloatingPointRange<Float> = 0f..1f, onChange: (Float) -> Unit) = PanelRow {
    val state = remember(range) { SliderState(value, trackRange = range) }
    state.value = value
    Text(title)
    Slider(state, onChange, Modifier.semantics { contentDescription = title })
}

/** Stands in the middle of a list that is empty. */
fun LazyListScope.emptyText(text: @Composable () -> String) = item {
    Box(Modifier.fillParentMaxHeight(0.7f).fillParentMaxWidth(), Alignment.Center) {
        Text(
            text(),
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 32.dp),
        )
    }
}
