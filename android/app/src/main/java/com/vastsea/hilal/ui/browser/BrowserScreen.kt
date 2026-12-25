package com.vastsea.hilal.ui.browser

import androidx.activity.compose.BackHandler
import androidx.activity.compose.LocalActivity
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.data.WideTabs
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Editor
import com.vastsea.hilal.ui.Panel
import com.vastsea.hilal.ui.components.LocalBackdrop
import com.vastsea.hilal.ui.components.behindGlass
import com.vastsea.hilal.ui.components.rememberBackdrop
import com.vastsea.hilal.ui.components.screenBackground
import com.vastsea.hilal.ui.settings.AddonQuestion
import kotlin.math.roundToInt
import org.mozilla.geckoview.GeckoSession

/** The pages with the bars around them, and what opens above them. */
@Composable
fun BrowserScreen(app: AppState) {
    val tab = app.hilal.tabs.active ?: return
    val backdrop = rememberBackdrop()

    FullScreen(tab.isFullscreen)
    BackHandler(tab.isFullscreen || tab.canGoBack) {
        if (tab.isFullscreen) tab.session.exitFullScreen() else tab.session.goBack()
    }
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().behindGlass(backdrop).screenBackground()) {
            Window(app, tab)
            AnimatedVisibility(app.panel == Panel.Overview, enter = fadeIn() + scaleIn(initialScale = 0.94f), exit = fadeOut() + scaleOut(targetScale = 0.94f)) {
                TabOverview(app)
            }
            AnimatedVisibility(app.panel == Panel.Address, enter = fadeIn(), exit = fadeOut()) { AddressField(app, tab) }
        }
        CompositionLocalProvider(LocalBackdrop provides backdrop) { Sheets(app, tab) }
    }
}

@Composable
private fun Sheets(app: AppState, tab: Tab) {
    val hilal = app.hilal
    when (app.panel) {
        Panel.Menu -> PageMenu(app, tab)
        Panel.AddressMenu -> AddressMenu(app, tab)
        Panel.NewTab -> NewTabSheet(hilal.newTab, app::closePanel)
        Panel.SiteInfo -> SiteInfoSheet(app, tab)
        Panel.Boost -> BoostSheet(app, tab)
        Panel.Colors -> ColorSheet(hilal, app::closePanel)
        Panel.Address, Panel.Overview, Panel.Find, null -> Unit
    }
    when (val editor = app.editor) {
        is Editor.ForWorkspace -> WorkspaceSheet(hilal.tabs, editor.workspace) { app.editor = null }
        is Editor.ForFolder -> FolderSheet(hilal.tabs, editor.folder, editor.tab) { app.editor = null }
        null -> Unit
    }
    hilal.addons.popup?.let { AddonSheet(it, hilal.addons::closePopup) }
    hilal.addons.request?.let { AddonQuestion(it) }
    hilal.tabs.requests.find { it.tab == tab }?.let { key(it) { PageQuestion(app, it) } }
}

/** Android's own bars and what else covers the edges of the screen, except for the keyboard: Gecko looks after that itself. */
private val systemEdges: WindowInsets
    @Composable get() = WindowInsets.systemBars.union(WindowInsets.displayCutout)

@Composable
private fun Window(app: AppState, tab: Tab) = BoxWithConstraints(
    if (tab.isFullscreen) Modifier else Modifier.windowInsetsPadding(systemEdges.only(WindowInsetsSides.Horizontal)),
) {
    val place = app.hilal.settings.wideTabs.takeIf { maxWidth >= 600.dp && !tab.isFullscreen }
    Row {
        if (place == WideTabs.Sidebar) TabSidebar(app)
        Column(if (tab.isFullscreen) Modifier else Modifier.windowInsetsPadding(systemEdges.only(WindowInsetsSides.Top))) {
            if (place == WideTabs.Strip) TabStrip(app)
            PagesWithBar(app, tab, hasTabs = place != null)
        }
    }
}

/** Moves the address bar out of the way while the user reads on. */
@Stable
private class BarScroll(private val distance: Float) : GeckoSession.ScrollDelegate {
    var isShown by mutableStateOf(true)
    var isCompact = false
        set(value) {
            field = value
            isShown = !value
        }
    private var top = 0

    /** How far the page has moved in the same direction. */
    private var way = 0

    override fun onScrollChanged(session: GeckoSession, scrollX: Int, scrollY: Int) {
        val step = scrollY - top
        top = scrollY
        way = if ((step > 0) == (way > 0)) way + step else step
        if (way > distance) isShown = false
        else if (!isCompact && (scrollY <= 0 || way < -distance / 2)) isShown = true
    }
}

/** The page and the address bar. If it [hasTabs] beside or above it, these name the workspace. */
@Composable
private fun PagesWithBar(app: AppState, tab: Tab, hasTabs: Boolean) = Box(Modifier.fillMaxSize()) {
    val settings = app.hilal.settings
    val density = LocalDensity.current
    val backdrop = rememberBackdrop()
    val drag = remember { PageDrag() }
    val scroll = remember { BarScroll(with(density) { 24.dp.toPx() }) }
    val isTop = settings.addressBarPosition == AddressBarPosition.Top
    val isCompact = settings.compactMode
    val picking = app.hilal.liveExtension.picking

    LaunchedEffect(tab, tab.url, isCompact) { scroll.isCompact = isCompact }
    DisposableEffect(tab.session) {
        val session = tab.session
        session.scrollDelegate = scroll
        onDispose { session.scrollDelegate = null }
    }

    // At the top the bar has its own place, unless it is hidden most of the time.
    val isFixed = isTop && !isCompact
    val isTool = picking != null || app.panel == Panel.Find
    val isShown = scroll.isShown || isFixed || isTool || !isCompact && (tab.isBlank || tab.error != null)
    val hidden by animateFloatAsState(if (isShown) 0f else 1f, MaterialTheme.motionScheme.defaultSpatialSpec(), label = "hidden")

    val edge = systemEdges.getBottom(density)
    val covered = if (tab.isFullscreen || isCompact || isTop) 0 else with(density) { BAR_SPACE.roundToPx() } + edge
    val pageBar = remember(covered) { PageBar(covered) { (covered * (1 - hidden)).roundToInt().coerceIn(0, covered) } }
    Pages(
        app,
        drag,
        pageBar,
        when {
            tab.isFullscreen -> Modifier
            isFixed -> Modifier.padding(top = BAR_SPACE).windowInsetsPadding(systemEdges.only(WindowInsetsSides.Bottom))
            covered > 0 -> Modifier
            else -> Modifier.windowInsetsPadding(systemEdges.only(WindowInsetsSides.Bottom))
        }.fillMaxSize().behindGlass(backdrop).screenBackground(),
    )
    if (tab.isFullscreen) return@Box

    CompositionLocalProvider(LocalBackdrop provides backdrop) {
        if (isCompact && !isShown) BarHandle(isTop) { scroll.isShown = true }
        val edges = if (isTool) systemEdges.union(WindowInsets.ime) else systemEdges
        val modifier = Modifier
            .align(if (isTop) Alignment.TopCenter else Alignment.BottomCenter)
            .offset { IntOffset(0, (hidden * (BAR_SPACE.roundToPx() + edge) * if (isTop) -1 else 1).roundToInt()) }
            .windowInsetsPadding(if (isTop) WindowInsets() else edges.only(WindowInsetsSides.Bottom))
            .widthIn(max = 640.dp)
        when {
            picking != null -> PickBar(app.hilal.liveExtension, picking, modifier)
            app.panel == Panel.Find -> FindBar(tab.session, app::closePanel, modifier)
            else -> AddressBar(app, drag, settings.showWorkspaceInBar && !hasTabs, modifier)
        }
    }
}

/** Brings the address bar back in the compact mode. */
@Composable
private fun BoxScope.BarHandle(isTop: Boolean, onClick: () -> Unit) = Box(
    contentAlignment = Alignment.Center,
    modifier = Modifier
        .align(if (isTop) Alignment.TopCenter else Alignment.BottomCenter)
        .windowInsetsPadding(systemEdges.only(WindowInsetsSides.Bottom))
        .size(96.dp, 24.dp)
        .clickable(onClickLabel = stringResource(R.string.address_show), onClick = onClick),
) { Box(Modifier.size(48.dp, 5.dp).background(MaterialTheme.colorScheme.outline, CircleShape)) }

/** Hides Android's bars while a page fills the screen, for example with a video. */
@Composable
private fun FullScreen(isOn: Boolean) {
    val window = LocalActivity.current?.window ?: return
    DisposableEffect(isOn) {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        if (isOn) {
            controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            controller.hide(WindowInsetsCompat.Type.systemBars())
        }
        onDispose { if (isOn) controller.show(WindowInsetsCompat.Type.systemBars()) }
    }
}
