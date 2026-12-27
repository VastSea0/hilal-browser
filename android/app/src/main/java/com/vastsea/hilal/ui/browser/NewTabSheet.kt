package com.vastsea.hilal.ui.browser

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.ArrowDownward
import androidx.compose.material.icons.outlined.ArrowUpward
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Image
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.data.NewTab
import com.vastsea.hilal.data.NewTabBackground
import com.vastsea.hilal.data.NewTabHeader
import com.vastsea.hilal.data.SiteTile
import com.vastsea.hilal.data.TileShape
import com.vastsea.hilal.data.TileSize
import com.vastsea.hilal.search.addressFrom
import com.vastsea.hilal.search.displayUrl
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.components.ChoiceRow
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.LabeledField
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SliderRow
import com.vastsea.hilal.ui.components.SwitchRow
import kotlinx.coroutines.launch

/** Changes what the page of a new tab looks like. */
@Composable
fun NewTabSheet(newTab: NewTab, onClosed: () -> Unit) = Sheet(onClosed, stringResource(R.string.new_tab_page)) {
    Group {
        ChoiceRow(
            stringResource(R.string.new_tab_header),
            mapOf(
                NewTabHeader.Greeting to stringResource(R.string.new_tab_header_greeting),
                NewTabHeader.Clock to stringResource(R.string.new_tab_header_clock),
                NewTabHeader.Name to stringResource(R.string.new_tab_header_name),
                NewTabHeader.Hidden to stringResource(R.string.none),
            ),
            newTab.header,
        ) { newTab.header = it }
        if (newTab.header == NewTabHeader.Greeting) PanelRow {
            LabeledField(
                newTab.greeting,
                stringResource(R.string.new_tab_header_greeting),
                placeholder = stringResource(R.string.new_tab_greeting),
            ) { newTab.greeting = it.take(60) }
        }
    }
    Group(stringResource(R.string.new_tab_background)) { BackgroundRows(newTab) }
    Group(stringResource(R.string.new_tab_shown)) {
        SwitchRow(stringResource(R.string.new_tab_search), newTab.showSearch) { newTab.showSearch = it }
        SwitchRow(stringResource(R.string.new_tab_tools), newTab.showTools) { newTab.showTools = it }
        SwitchRow(stringResource(R.string.new_tab_sites), newTab.showSites) { newTab.showSites = it }
        SwitchRow(stringResource(R.string.new_tab_frequent), newTab.showFrequent) { newTab.showFrequent = it }
        if (newTab.hiddenSites.isNotEmpty()) {
            ListRow(stringResource(R.string.new_tab_unhide), icon = Icons.Outlined.Visibility) { newTab.hiddenSites = emptySet() }
        }
        SwitchRow(stringResource(R.string.bookmarks), newTab.showBookmarks) { newTab.showBookmarks = it }
        SwitchRow(stringResource(R.string.new_tab_notices), newTab.showNotices) { newTab.showNotices = it }
    }
    Group(stringResource(R.string.new_tab_tiles)) {
        ChoiceRow(
            stringResource(R.string.new_tab_tile_shape),
            mapOf(
                TileShape.Expressive to stringResource(R.string.tile_shape_mixed),
                TileShape.Square to stringResource(R.string.tile_shape_square),
                TileShape.Circle to stringResource(R.string.tile_shape_circle),
            ),
            newTab.tileShape,
        ) { newTab.tileShape = it }
        ChoiceRow(
            stringResource(R.string.new_tab_tile_size),
            mapOf(
                TileSize.Small to stringResource(R.string.size_small),
                TileSize.Medium to stringResource(R.string.size_medium),
                TileSize.Large to stringResource(R.string.size_large),
            ),
            newTab.tileSize,
        ) { newTab.tileSize = it }
        SwitchRow(stringResource(R.string.new_tab_names), newTab.showNames) { newTab.showNames = it }
    }
    Group(stringResource(R.string.new_tab_sites)) { SiteRows(newTab) }
}

@Composable
private fun BackgroundRows(newTab: NewTab) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val pickPicture = rememberLauncherForActivityResult(PickVisualMedia()) { uri ->
        val picture = uri?.let(context.contentResolver::openInputStream)
        if (picture != null) scope.launch { newTab.setWallpaper(picture) }
    }

    PanelRow {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            for (option in NewTabBackground.entries) FilterChip(
                selected = option == newTab.background,
                onClick = { newTab.background = option },
                label = { Text(stringResource(option.label)) },
                leadingIcon = option.glows?.let { (top, bottom) ->
                    { Box(Modifier.size(18.dp).background(Brush.linearGradient(listOf(top, bottom)), CircleShape)) }
                },
            )
        }
    }
    ListRow(
        stringResource(R.string.new_tab_picture),
        summary = stringResource(R.string.new_tab_picture_summary),
        icon = Icons.Outlined.Image,
    ) { pickPicture.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }
    if (newTab.wallpaper != null) {
        SliderRow(stringResource(R.string.new_tab_dim), newTab.wallpaperDim, 0f..0.85f) { newTab.wallpaperDim = it }
        SliderRow(stringResource(R.string.new_tab_blur), newTab.wallpaperBlur, 0f..30f) { newTab.wallpaperBlur = it }
        ListRow(stringResource(R.string.new_tab_picture_remove), icon = Icons.Outlined.Delete) { newTab.removeWallpaper() }
    }
}

private val NewTabBackground.label: Int
    get() = when (this) {
        NewTabBackground.None -> R.string.none
        NewTabBackground.Aurora -> R.string.background_aurora
        NewTabBackground.Dusk -> R.string.background_dusk
        NewTabBackground.Midnight -> R.string.background_midnight
        NewTabBackground.Sunset -> R.string.background_sunset
        NewTabBackground.Emerald -> R.string.background_emerald
        NewTabBackground.CottonCandy -> R.string.background_cotton_candy
    }

@Composable
private fun SiteRows(newTab: NewTab) {
    var editing by remember { mutableStateOf<SiteTile?>(null) }
    var isAdding by remember { mutableStateOf(false) }

    newTab.sites.forEachIndexed { index, site ->
        ListRow(
            site.title.ifBlank { hostOf(site.url) },
            summary = displayUrl(site.url),
            trailing = {
                MenuButton {
                    Item(stringResource(R.string.edit), Icons.Outlined.Edit) { editing = site }
                    Item(stringResource(R.string.move_up), Icons.Outlined.ArrowUpward, enabled = index > 0) {
                        newTab.sites = newTab.sites.swapped(index, index - 1)
                    }
                    Item(stringResource(R.string.move_down), Icons.Outlined.ArrowDownward, enabled = index < newTab.sites.lastIndex) {
                        newTab.sites = newTab.sites.swapped(index, index + 1)
                    }
                    Item(stringResource(R.string.delete), Icons.Outlined.Delete) { newTab.sites -= site }
                }
            },
            isSingleLine = true,
        )
    }
    ListRow(stringResource(R.string.new_tab_add_site), icon = Icons.Outlined.Add) { isAdding = true }

    if (isAdding) SiteEditor(newTab, null) { isAdding = false }
    editing?.let { site -> SiteEditor(newTab, site) { editing = null } }
}

private fun <T> List<T>.swapped(one: Int, other: Int): List<T> = toMutableList().also {
    it[one] = this[other]
    it[other] = this[one]
}

/** Changes a tile of the page, or adds one if there is no [old] one. */
@Composable
fun SiteEditor(newTab: NewTab, old: SiteTile?, onDone: () -> Unit) {
    var title by remember { mutableStateOf(old?.title.orEmpty()) }
    var url by remember { mutableStateOf(old?.url.orEmpty()) }
    val address = addressFrom(url.trim())
    Question(
        title = stringResource(if (old == null) R.string.new_tab_add_site else R.string.new_tab_edit_site),
        action = stringResource(R.string.save),
        isComplete = address != null,
        onAnswer = { save ->
            if (save && address != null) {
                val name = title.trim().ifEmpty { hostOf(address) }
                newTab.sites =
                    if (old == null) newTab.sites + SiteTile(name, address)
                    else newTab.sites.map { if (it.id == old.id) it.copy(title = name, url = address) else it }
            }
            onDone()
        },
    ) {
        LabeledField(title, stringResource(R.string.name)) { title = it }
        LabeledField(url, stringResource(R.string.address), placeholder = "wikipedia.org") { url = it }
    }
}
