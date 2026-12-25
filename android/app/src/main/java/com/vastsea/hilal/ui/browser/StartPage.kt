package com.vastsea.hilal.ui.browser

import android.text.format.DateFormat
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.plus
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyGridItemScope
import androidx.compose.foundation.lazy.grid.LazyGridScope
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.SystemUpdate
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.data.NewTab
import com.vastsea.hilal.data.NewTabBackground
import com.vastsea.hilal.data.NewTabHeader
import com.vastsea.hilal.data.SiteTile
import com.vastsea.hilal.data.TileShape
import com.vastsea.hilal.data.TileSize
import com.vastsea.hilal.live.LiveUpdates
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Panel
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.TargetItems
import com.vastsea.hilal.ui.components.Floating
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.LocalBackdrop
import com.vastsea.hilal.ui.components.Menu
import com.vastsea.hilal.ui.components.MenuScope
import com.vastsea.hilal.ui.components.Message
import com.vastsea.hilal.ui.components.SiteIcon
import com.vastsea.hilal.ui.components.behindGlass
import com.vastsea.hilal.ui.components.glows
import com.vastsea.hilal.ui.components.rememberBackdrop
import com.vastsea.hilal.ui.components.rowColor
import com.vastsea.hilal.ui.components.screenBackground
import java.util.Date
import kotlinx.coroutines.delay

/** What a tab shows as long as it has no page. */
@Composable
fun StartPage(app: AppState, isPrivate: Boolean, padding: PaddingValues) {
    val newTab = app.hilal.newTab
    val picture = newTab.wallpaper.takeIf { !isPrivate }
    val backdrop = rememberBackdrop()
    val glows = newTab.background.glows

    Box(
        when {
            picture != null -> Modifier.behindGlass(backdrop)
            isPrivate || glows == null -> Modifier.behindGlass(backdrop).screenBackground()
            else -> Modifier.behindGlass(backdrop).glows(glows.first, glows.second)
        }.fillMaxSize(),
    ) { if (picture != null) Wallpaper(picture, newTab) }

    CompositionLocalProvider(
        LocalBackdrop provides backdrop,
        LocalContentColor provides if (picture != null) Color.White else MaterialTheme.colorScheme.onSurface,
        LocalTextStyle provides if (picture != null) TextStyle(shadow = Shadow(Color.Black.copy(0.6f), blurRadius = 12f)) else TextStyle.Default,
    ) {
        if (isPrivate) PrivatePage(Modifier.padding(padding)) else SitesPage(app, padding)
    }
}

val NewTabBackground.glows: Pair<Color, Color>?
    get() = when (this) {
        NewTabBackground.None -> null
        NewTabBackground.Aurora -> Color(0xFF00C9A7) to Color(0xFF845EC2)
        NewTabBackground.Dusk -> Color(0xFF845EC2) to Color(0xFFFF6F91)
        NewTabBackground.Midnight -> Color(0xFF1A237E) to Color(0xFF0D47A1)
        NewTabBackground.Sunset -> Color(0xFFFF9671) to Color(0xFFFFC75F)
        NewTabBackground.Emerald -> Color(0xFF00897B) to Color(0xFF26A69A)
        NewTabBackground.CottonCandy -> Color(0xFFFFB6C1) to Color(0xFF80DEEA)
    }

@Composable
private fun Wallpaper(picture: ImageBitmap, newTab: NewTab) {
    Image(
        picture,
        contentDescription = null,
        Modifier.fillMaxSize().blur(newTab.wallpaperBlur.dp),
        contentScale = ContentScale.Crop,
    )
    Box(Modifier.fillMaxSize().background(Color.Black.copy(newTab.wallpaperDim)))
}

/** The style for texts that stand directly on the page. On a picture they have a shadow. */
@Composable
private fun onPage(style: TextStyle): TextStyle = LocalTextStyle.current.merge(style)

@Composable
private fun PrivatePage(modifier: Modifier) = Message(
    Icons.Outlined.VisibilityOff,
    stringResource(R.string.private_title),
    stringResource(R.string.private_body),
    modifier,
    MaterialShapes.Ghostish,
    MaterialTheme.colorScheme.tertiaryContainer,
    MaterialTheme.colorScheme.onTertiaryContainer,
)

@Composable
private fun SitesPage(app: AppState, padding: PaddingValues) {
    val newTab = app.hilal.newTab
    val database = app.hilal.database
    val visited by remember { database.history().topSites(limit = 12) }.collectAsState(emptyList())
    val bookmarks by remember { database.bookmarks().all() }.collectAsState(emptyList())
    val frequent = visited.filter { it.url !in newTab.hiddenSites }.take(8)
    var editing by remember { mutableStateOf<SiteTile?>(null) }
    var isAdding by remember { mutableStateOf(false) }

    LazyVerticalGrid(
        GridCells.Adaptive(newTab.tileSize.icon + 32.dp),
        contentPadding = padding + PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        wide {
            Box(Modifier.fillMaxWidth()) {
                IconButton({ app.panel = Panel.NewTab }, Modifier.align(Alignment.TopEnd)) {
                    Icon(Icons.Outlined.Tune, stringResource(R.string.new_tab_page))
                }
                Header(newTab)
            }
        }
        if (newTab.showSearch) wide { SearchButton { app.panel = Panel.Address } }
        if (newTab.showTools) wide { Tools(app::open) }
        if (newTab.showNotices) wide { Notices(app.hilal.live, app::open) }

        if (newTab.showSites) {
            title(R.string.new_tab_sites)
            items(newTab.sites, { it.id }) { site ->
                Tile(newTab, site.title, site.url, app::open, Modifier.animateItem()) {
                    Item(stringResource(R.string.edit), Icons.Outlined.Edit) { editing = site }
                    Item(stringResource(R.string.delete), Icons.Outlined.Delete) { newTab.sites -= site }
                }
            }
            item { AddTile(newTab) { isAdding = true } }
        }
        if (newTab.showFrequent && frequent.isNotEmpty()) {
            title(R.string.new_tab_frequent)
            items(frequent, { "visited ${it.url}" }) { page ->
                Tile(newTab, page.title, page.url, app::open, Modifier.animateItem()) {
                    Item(stringResource(R.string.new_tab_pin), Icons.Outlined.PushPin) {
                        newTab.sites += SiteTile(page.title.ifBlank { hostOf(page.url) }, page.url)
                    }
                    Item(stringResource(R.string.new_tab_hide), Icons.Outlined.VisibilityOff) { newTab.hiddenSites += page.url }
                }
            }
        }
        if (newTab.showBookmarks && bookmarks.isNotEmpty()) {
            title(R.string.bookmarks)
            items(bookmarks.take(8), { "bookmark ${it.url}" }) { Tile(newTab, it.title, it.url, app::open, Modifier.animateItem()) }
        }
    }

    if (isAdding) SiteEditor(newTab, null) { isAdding = false }
    editing?.let { site -> SiteEditor(newTab, site) { editing = null } }
}

private fun LazyGridScope.wide(content: @Composable LazyGridItemScope.() -> Unit) =
    item(span = { GridItemSpan(maxLineSpan) }, content = content)

private fun LazyGridScope.title(text: Int) = wide {
    Text(
        stringResource(text),
        style = onPage(MaterialTheme.typography.titleSmall),
        modifier = Modifier.padding(start = 8.dp, top = 16.dp, bottom = 4.dp).semantics { heading() },
    )
}

@Composable
private fun Header(newTab: NewTab) = Column(
    verticalArrangement = Arrangement.spacedBy(16.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
    modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp),
) {
    when (newTab.header) {
        NewTabHeader.Greeting -> {
            Image(painterResource(R.drawable.ic_hilal_logo), contentDescription = null, Modifier.size(80.dp))
            Text(
                newTab.greeting.ifBlank { stringResource(R.string.new_tab_greeting) },
                style = onPage(MaterialTheme.typography.headlineMediumEmphasized),
                textAlign = TextAlign.Center,
            )
        }
        NewTabHeader.Clock -> Clock()
        NewTabHeader.Name -> Row(Modifier, Arrangement.spacedBy(12.dp), Alignment.CenterVertically) {
            Image(painterResource(R.drawable.ic_hilal_logo), contentDescription = null, Modifier.size(36.dp))
            Text(stringResource(R.string.app_name), style = onPage(MaterialTheme.typography.headlineSmallEmphasized))
        }
        NewTabHeader.Hidden -> Unit
    }
}

@Composable
private fun Clock() {
    val context = LocalContext.current
    val locale = LocalConfiguration.current.locales[0]
    val colors = MaterialTheme.colorScheme
    val now by produceState(Date()) {
        while (true) {
            delay(60_000 - System.currentTimeMillis() % 60_000)
            value = Date()
        }
    }
    Box(contentAlignment = Alignment.Center) {
        Box(Modifier.size(164.dp).rotate(18f).background(colors.tertiaryContainer, MaterialShapes.Clover4Leaf.toShape()))
        Box(Modifier.size(148.dp).background(colors.primaryContainer, MaterialShapes.Cookie9Sided.toShape()), Alignment.Center) {
            Text(DateFormat.getTimeFormat(context).format(now), style = MaterialTheme.typography.displaySmallEmphasized, color = colors.onPrimaryContainer)
        }
    }
    val pattern = DateFormat.getBestDateTimePattern(locale, "EEEEdMMMM")
    Text(DateFormat.format(pattern, now).toString(), style = onPage(MaterialTheme.typography.titleMedium))
}

@Composable
private fun SearchButton(onClick: () -> Unit) = Floating(Modifier.fillMaxWidth().padding(vertical = 8.dp).clip(CircleShape).combinedClickable(onClick = onClick)) {
    Row(Modifier.padding(16.dp), Arrangement.spacedBy(12.dp), Alignment.CenterVertically) {
        Icon(Icons.Outlined.Search, contentDescription = null)
        Text(stringResource(R.string.address_hint), color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun Tools(onOpen: (Screen) -> Unit) = FlowRow(
    Modifier.fillMaxWidth().padding(vertical = 8.dp),
    Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    Arrangement.spacedBy(8.dp),
) {
    Tool(Icons.Outlined.BookmarkBorder, R.string.bookmarks) { onOpen(Screen.Bookmarks) }
    Tool(Icons.Outlined.History, R.string.history) { onOpen(Screen.History) }
    Tool(Icons.Outlined.Download, R.string.downloads) { onOpen(Screen.Downloads) }
}

@Composable
private fun Tool(icon: ImageVector, label: Int, onClick: () -> Unit) = Surface(
    onClick,
    shape = CircleShape,
    color = rowColor,
    contentColor = MaterialTheme.colorScheme.onSurface,
) {
    Row(Modifier.padding(horizontal = 14.dp, vertical = 10.dp), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, Modifier.size(18.dp))
        Text(stringResource(label), style = MaterialTheme.typography.labelLarge)
    }
}

/** A newer version of the app and the messages of a live update. */
@Composable
private fun Notices(live: LiveUpdates, onOpen: (String) -> Unit) {
    val language = LocalConfiguration.current.locales[0].language
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        live.content.newerApp?.let { app ->
            NoticeCard(
                live,
                "apk-${app.versionCode}",
                stringResource(R.string.new_version_title),
                stringResource(R.string.new_version_body, app.versionName),
                Icons.Outlined.SystemUpdate,
            ) { onOpen(app.url) }
        }
        for (notice in live.content.notices) {
            fun Map<String, String>.translated() = this[language] ?: this["en"]
            val url = notice.url
            NoticeCard(live, notice.id, notice.title.translated().orEmpty(), notice.body.translated(), onClick = if (url == null) null else ({ onOpen(url) }))
        }
    }
}

@Composable
private fun NoticeCard(live: LiveUpdates, id: String, title: String, body: String?, icon: ImageVector? = null, onClick: (() -> Unit)?) {
    if (id in live.dismissedNotices) return
    ListRow(
        title,
        summary = body,
        icon = icon,
        trailing = { IconButton({ live.dismissedNotices += id }) { Icon(Icons.Outlined.Close, stringResource(R.string.close)) } },
        shapes = ListItemDefaults.segmentedShapes(index = 0, count = 1),
        onClick = onClick,
    )
}

private val TileSize.icon: Dp
    get() = when (this) {
        TileSize.Small -> 44.dp
        TileSize.Medium -> 56.dp
        TileSize.Large -> 68.dp
    }

private val MIXED_SHAPES = listOf(
    MaterialShapes.Cookie6Sided,
    MaterialShapes.Clover4Leaf,
    MaterialShapes.Sunny,
    MaterialShapes.Pill,
    MaterialShapes.Cookie4Sided,
    MaterialShapes.Arch,
)

@Composable
private fun TileShape.of(host: String): Shape = when (this) {
    TileShape.Expressive -> MIXED_SHAPES[host.hashCode().mod(MIXED_SHAPES.size)].toShape()
    TileShape.Square -> RoundedCornerShape(18.dp)
    TileShape.Circle -> CircleShape
}

@Composable
private fun Tile(
    newTab: NewTab,
    title: String,
    url: String,
    onOpen: (String, Target) -> Unit,
    modifier: Modifier = Modifier,
    menuItems: @Composable MenuScope.() -> Unit = {},
) {
    val host = hostOf(url)
    var isMenuOpen by remember { mutableStateOf(false) }
    Box(modifier) {
        TileBox(newTab, title.ifBlank { host }, { onOpen(url, Target.ActiveTab) }, { isMenuOpen = true }) {
            SiteIcon(host, newTab.tileSize.icon, newTab.tileShape.of(host))
        }
        Menu(isMenuOpen, { isMenuOpen = false }) {
            TargetItems { onOpen(url, it) }
            menuItems()
        }
    }
}

@Composable
private fun AddTile(newTab: NewTab, onClick: () -> Unit) = TileBox(newTab, stringResource(R.string.add), onClick) {
    Box(Modifier.size(newTab.tileSize.icon).background(rowColor, newTab.tileShape.of("+")), Alignment.Center) {
        Icon(Icons.Outlined.Add, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
    }
}

@Composable
private fun TileBox(
    newTab: NewTab,
    title: String,
    onClick: () -> Unit,
    onLongClick: (() -> Unit)? = null,
    icon: @Composable () -> Unit,
) = Column(
    verticalArrangement = Arrangement.spacedBy(8.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
    modifier = Modifier
        .fillMaxWidth()
        .clip(MaterialTheme.shapes.large)
        .combinedClickable(onLongClick = onLongClick, onClickLabel = title, onClick = onClick)
        .padding(horizontal = 4.dp, vertical = 10.dp),
) {
    icon()
    if (newTab.showNames) {
        Text(title, style = onPage(MaterialTheme.typography.labelMedium), maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}
