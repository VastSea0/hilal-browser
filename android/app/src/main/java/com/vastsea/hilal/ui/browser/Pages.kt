package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.DraggableAnchors
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.gestures.snapTo
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.SwapHoriz
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollDispatcher
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onLayoutRectChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.ProtectionLevel
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.components.Menu
import com.vastsea.hilal.ui.components.Message
import com.vastsea.hilal.ui.components.SiteIcon
import com.vastsea.hilal.ui.components.screenBackground
import com.vastsea.hilal.ui.theme.LocalHaptics
import com.vastsea.hilal.ui.theme.LocalIsGlass
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.math.sign
import kotlinx.coroutines.delay

/** What of the lower end of the page a bar covers, in pixels: at most, and right now. */
class PageBar(val height: Int = 0, val visible: () -> Int = { 0 })

private val PAGE_GAP = 16.dp

/** The page of the tab on the screen, or the two of a split view. */
@Composable
fun Pages(app: AppState, drag: PageDrag, bar: PageBar, modifier: Modifier = Modifier) = BoxWithConstraints(modifier) {
    val tabs = app.hilal.tabs
    val first = tabs.selected ?: return@BoxWithConstraints
    val second = tabs.second
    val isRow = maxWidth > maxHeight
    val share = when {
        second == null || first.isFullscreen -> 1f
        second.isFullscreen -> 0f
        else -> tabs.splitRatio
    }
    fun Modifier.half(share: Float) = if (isRow) fillMaxHeight().fillMaxWidth(share) else fillMaxWidth().fillMaxHeight(share)

    if (second == null) NeighborTabs(tabs, drag, constraints.maxWidth)
    Page(
        app,
        first,
        if (share == 1f || isRow) bar else PageBar(),
        Modifier.align(Alignment.TopStart).half(share).offset { IntOffset(drag.offset.roundToInt(), 0) }.graphicsLayer {
            val scale = 1 - 0.06f * drag.pull
            scaleX = scale
            scaleY = scale
        },
    )
    if (second != null) {
        Page(app, second, bar, Modifier.align(Alignment.BottomEnd).half(1 - share))
        if (share in 0.01f..0.99f) SplitHandle(tabs, isRow, if (isRow) constraints.maxWidth else constraints.maxHeight)
    }
}

private val PageDrag.offset: Float get() = sideways.offset.takeUnless { it.isNaN() } ?: 0f

/** Shows the tab before or after the one on the screen as far as the page is dragged away, and then selects it. */
@Composable
private fun NeighborTabs(tabs: TabStore, drag: PageDrag, width: Int) {
    val distance = width + with(LocalDensity.current) { PAGE_GAP.toPx() }
    val steps = Step.entries.filter { it == Step.Stay || tabs.neighbor(it.by) != null }
    LaunchedEffect(distance, steps) {
        drag.sideways.updateAnchors(DraggableAnchors { for (step in steps) step at -step.by * distance }, Step.Stay)
    }
    LaunchedEffect(drag) {
        snapshotFlow { drag.sideways.settledValue }.collect { step ->
            if (step == Step.Stay) return@collect
            tabs.neighbor(step.by)?.let(tabs::select)
            drag.sideways.snapTo(Step.Stay)
        }
    }
    val direction by remember { derivedStateOf { -drag.offset.sign.toInt() } }
    val neighbor = if (direction == 0) null else tabs.neighbor(direction)
    if (neighbor != null) TabPicture(
        neighbor,
        Modifier.fillMaxSize().offset { IntOffset((drag.offset + direction * distance).roundToInt(), 0) },
    )
}

/** The page of [tab] as it was last on the screen. */
@Composable
fun TabPicture(tab: Tab, modifier: Modifier = Modifier) = Box(modifier.background(MaterialTheme.colorScheme.surfaceContainerLow), Alignment.Center) {
    val picture = tab.thumbnail
    when {
        tab.isBlank -> Image(painterResource(R.drawable.ic_hilal_logo), contentDescription = null, Modifier.size(56.dp))
        picture != null -> Image(picture, contentDescription = null, Modifier.fillMaxSize(), Alignment.TopCenter, ContentScale.FillWidth)
        else -> SiteIcon(hostOf(tab.url), 56.dp)
    }
}

@Composable
private fun Page(app: AppState, tab: Tab, bar: PageBar, modifier: Modifier) {
    val tabs = app.hilal.tabs
    val isSplit = tabs.second != null && !tab.isFullscreen
    val shape = RoundedCornerShape(20.dp)
    val isLocked = tab.isPrivate && app.isLocked
    val error = tab.error
    val padding = PaddingValues(bottom = with(LocalDensity.current) { bar.height.toDp() })

    var isPulled by remember(tab) { mutableStateOf(false) }
    LaunchedEffect(tab, tab.isLoading) { if (!tab.isLoading) isPulled = false }

    PullToRefreshBox(
        isPulled,
        onRefresh = {
            isPulled = true
            tab.isLoading = true
            tab.session.reload()
        },
        enabled = !isLocked && error == null && !tab.isBlank,
        modifier = if (!isSplit) modifier else modifier
            .padding(4.dp)
            .border(2.dp, with(MaterialTheme.colorScheme) { if (tab == tabs.active) primary else outlineVariant }, shape)
            .clip(shape)
            .pointerInput(tab) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                    if (tab != tabs.active) tabs.select(tab)
                }
            },
    ) {
        // A video that fills the screen stays in the view that it began in.
        val isTexture = tabs.second != null || LocalIsGlass.current
        key(isTexture) { GeckoPage(app, tab, isTexture, bar) }
        when {
            isLocked -> {
                LaunchedEffect(tab) { app.unlock() }
                LockedTabs(app::unlock, Modifier.padding(padding))
            }
            error != null -> {
                val hasJavaScript = app.hilal.settings.protectionLevel != ProtectionLevel.Maximum
                ErrorPage(tab, error, { tabs.retry(tab) }, if (hasJavaScript) ({ tabs.openInsecure(tab) }) else null, Modifier.padding(padding))
            }
            tab.isBlank -> StartPage(app, tab.isPrivate, padding)
            !tab.isPainted -> {
                if (tab.thumbnail != null) TabPicture(tab) else Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background))
                LaunchedEffect(tab.session) {
                    // Gecko may have nothing new to draw.
                    delay(1_000)
                    tab.isPainted = true
                }
            }
        }
    }
}

/** In the place of private tabs until the user has unlocked them. */
@Composable
fun LockedTabs(onUnlock: () -> Unit, modifier: Modifier = Modifier) = Message(
    Icons.Outlined.Lock,
    stringResource(R.string.private_locked),
    stringResource(R.string.private_locked_text),
    Modifier.screenBackground().then(modifier),
) { Button(onUnlock) { Text(stringResource(R.string.unlock)) } }

@Composable
private fun GeckoPage(app: AppState, tab: Tab, isTexture: Boolean, bar: PageBar) {
    val background = MaterialTheme.colorScheme.background.toArgb()
    val nestedScroll = remember { NestedScrollDispatcher() }
    var view by remember { mutableStateOf<PageView?>(null) }
    LaunchedEffect(tab, tab.isPainted, tab.isLoading) {
        if (!tab.isPainted || tab.isLoading) return@LaunchedEffect
        delay(500)
        view?.takePicture()
    }
    AndroidView(
        factory = { context ->
            PageView(context, nestedScroll, background, isTexture).also {
                view = it
                app.pageViews += it
            }
        },
        modifier = Modifier
            .fillMaxSize()
            .onLayoutRectChanged { view?.onMoved() }
            .nestedScroll(remember { object : NestedScrollConnection {} }, nestedScroll),
        onRelease = {
            app.pageViews -= it
            it.releaseSession()
        },
        update = {
            it.show(tab)
            it.setBar(bar.height, bar.visible())
        },
    )
}

/** Moves the border between the two pages of a split view. A tap offers to swap or to end them. */
@Composable
private fun BoxScope.SplitHandle(tabs: TabStore, isRow: Boolean, length: Int) {
    val haptics = LocalHaptics.current
    var isMenuOpen by remember { mutableStateOf(false) }
    var position by remember { mutableFloatStateOf(0f) }
    val label = stringResource(R.string.split_view)
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .align(if (isRow) Alignment.CenterStart else Alignment.TopCenter)
            .offset {
                val start = (tabs.splitRatio * length).roundToInt() - 12.dp.roundToPx()
                if (isRow) IntOffset(start, 0) else IntOffset(0, start)
            }
            .size(if (isRow) 24.dp else 72.dp, if (isRow) 72.dp else 24.dp)
            .draggable(
                rememberDraggableState { delta ->
                    position += delta / length
                    val ratio = if (abs(position - 0.5f) < 0.03f) 0.5f else position.coerceIn(0.25f, 0.75f)
                    if (ratio == 0.5f && tabs.splitRatio != 0.5f) haptics.threshold()
                    tabs.splitRatio = ratio
                },
                if (isRow) Orientation.Horizontal else Orientation.Vertical,
                onDragStarted = { position = tabs.splitRatio },
            )
            .clickable(onClickLabel = label) { isMenuOpen = true },
    ) {
        Box(
            Modifier
                .size(if (isRow) 6.dp else 48.dp, if (isRow) 48.dp else 6.dp)
                .background(MaterialTheme.colorScheme.outline, CircleShape),
        )
        Menu(isMenuOpen, { isMenuOpen = false }) {
            Item(stringResource(R.string.split_view_swap), Icons.Outlined.SwapHoriz) { tabs.swapHalves() }
            Item(stringResource(R.string.split_view_end), Icons.Outlined.Close) { tabs.endSplit() }
        }
    }
}
