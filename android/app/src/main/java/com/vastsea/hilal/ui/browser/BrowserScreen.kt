package com.vastsea.hilal.ui.browser

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.BrowserEvent
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabState
import com.vastsea.hilal.security.DeviceAuth
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.GlassSpring
import com.vastsea.hilal.ui.glass.LocalAppBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.layerBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.rememberLayerBackdrop
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.liquidGlass
import com.vastsea.hilal.ui.glass.rememberBackdropPainter
import com.vastsea.hilal.ui.settings.AddonPermissionHost
import com.vastsea.hilal.ui.theme.LocalHaptics
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoSession
import kotlin.math.abs
import kotlin.math.roundToInt

private enum class Overlay { None, Editor, Overview, Menu, QuickActions, Find, CustomizeNewTab, SiteInfo, Boost }

@Composable
fun BrowserScreen(
    container: AppContainer,
    onNavigate: (Screen) -> Unit,
    onFullscreenChange: (Boolean) -> Unit,
) {
    val store = container.tabs
    val context = LocalContext.current
    val density = LocalDensity.current
    val scope = rememberCoroutineScope()
    val haptics = LocalHaptics.current
    val currentHaptics by rememberUpdatedState(haptics)
    val motion = MaterialTheme.motionScheme

    val tabs by store.tabs.collectAsState()
    val selectedId by store.selectedId.collectAsState()
    val thumbnails by store.thumbnails.collectAsState()
    val workspaces by store.workspaces.collectAsState()
    val activeWorkspaceId by store.activeWorkspaceId.collectAsState()
    val requests by store.requests.collectAsState()
    val activeAddonPopup by container.addons.activePopup.collectAsState()
    val live by container.live.config.collectAsState()
    val selected: Tab? = tabs.firstOrNull { it.id == selectedId }
    val state: TabState? by remember(selected) { selected?.state ?: flowOf(null) }.collectAsState(selected?.current)
    val settings by container.settings.settings.collectAsState()
    val privateTabsUnlocked by container.privateTabsUnlocked.collectAsState()

    var overlay by rememberSaveable { mutableStateOf(Overlay.None) }
    var editorInitialText by remember { mutableStateOf<String?>(null) }
    var pendingNewPrivateTabAfterUnlock by remember { mutableStateOf(false) }
    val snackbar = remember { SnackbarHostState() }
    val host = rememberGeckoHostState()
    var barPressed by remember { mutableStateOf(false) }

    val glass = isLiquidGlassActive()
    val browserBackdrop = rememberLayerBackdrop(onDraw = rememberBackdropPainter())

    val isPrivate = state?.isPrivate == true
    val privateTabsLocked = settings.biometricPrivateTabs && !privateTabsUnlocked
    val authTitle = stringResource(R.string.biometric_prompt_title)
    val authSubtitle = stringResource(R.string.biometric_prompt_subtitle)
    val cancelLabel = stringResource(R.string.cancel)

    val legacyUnlockLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { res ->
        if (res.resultCode == Activity.RESULT_OK) {
            container.setPrivateTabsUnlocked(true)
            if (pendingNewPrivateTabAfterUnlock) {
                pendingNewPrivateTabAfterUnlock = false
                store.newTab(isPrivate = true)
                overlay = Overlay.Editor
            }
        } else {
            pendingNewPrivateTabAfterUnlock = false
        }
    }

    fun requestPrivateUnlock(openNewPrivateTabOnSuccess: Boolean = false) {
        if (!settings.biometricPrivateTabs || container.privateTabsUnlocked.value) {
            container.setPrivateTabsUnlocked(true)
            if (openNewPrivateTabOnSuccess) {
                store.newTab(isPrivate = true)
                overlay = Overlay.Editor
            }
            return
        }
        pendingNewPrivateTabAfterUnlock = openNewPrivateTabOnSuccess
        DeviceAuth.authenticate(
            context = context,
            title = authTitle,
            subtitle = authSubtitle,
            cancelLabel = cancelLabel,
            onResult = { ok ->
                if (ok) {
                    container.setPrivateTabsUnlocked(true)
                    if (pendingNewPrivateTabAfterUnlock) {
                        pendingNewPrivateTabAfterUnlock = false
                        store.newTab(isPrivate = true)
                        overlay = Overlay.Editor
                    }
                } else {
                    pendingNewPrivateTabAfterUnlock = false
                }
            },
            onLegacyIntentRequired = { intent ->
                legacyUnlockLauncher.launch(intent)
            },
        )
    }

    LaunchedEffect(isPrivate, privateTabsLocked, overlay) {
        if (isPrivate && privateTabsLocked && overlay == Overlay.None) {
            requestPrivateUnlock()
        }
    }
    val sameModeTabs = tabs.filter { it.current.isPrivate == isPrivate && (isPrivate || it.current.workspaceId == activeWorkspaceId) }
    val fullscreen = state?.isFullscreen == true

    LaunchedEffect(fullscreen) { onFullscreenChange(fullscreen) }

    // Bar geometry. The bar floats over the page; Gecko is told how much of the page it covers.
    val navInsetPx = WindowInsets.navigationBars.getBottom(density)
    val barMaxPx = with(density) { (BarHeight + BarVerticalPadding * 2).roundToPx() } + navInsetPx
    val barHide = remember { Animatable(0f) }
    val barVisiblePx = { if (fullscreen) 0 else (barMaxPx - barHide.value).roundToInt().coerceAtLeast(0) }

    val hideDistancePx = with(density) { 24.dp.roundToPx() }
    val showDistancePx = with(density) { 12.dp.roundToPx() }
    val barTargetHidden = remember { booleanArrayOf(false) }

    val refreshMaxPullPx = with(density) { 132.dp.toPx() }
    val refreshTriggerPx = with(density) { 76.dp.toPx() }
    val refreshRestingPx = with(density) { 60.dp.toPx() }
    val refreshOffset = remember { Animatable(0f) }
    var isPageAtTop by remember(selectedId) { mutableStateOf(true) }
    var pullRefreshing by remember(selectedId) { mutableStateOf(false) }

    LaunchedEffect(state?.isLoading, pullRefreshing) {
        if (pullRefreshing && state?.isLoading == false) {
            delay(180)
            pullRefreshing = false
            refreshOffset.animateTo(0f, GlassSpring)
        }
    }

    fun showBar() {
        barTargetHidden[0] = false
        scope.launch { barHide.animateTo(0f, motion.defaultSpatialSpec()) }
    }

    // Hide the bar while reading downward, bring it back on any upward scroll.
    DisposableEffect(selected?.session, barMaxPx) {
        val session = selected?.session
        isPageAtTop = true
        var lastY = 0
        var travel = 0
        session?.scrollDelegate = object : GeckoSession.ScrollDelegate {
            override fun onScrollChanged(session: GeckoSession, scrollX: Int, scrollY: Int) {
                isPageAtTop = scrollY <= 0
                val dy = scrollY - lastY
                lastY = scrollY
                travel = if (dy.sign() == travel.sign()) travel + dy else dy
                when {
                    scrollY <= 0 && (barTargetHidden[0] || (!barHide.isRunning && barHide.value > 0f)) -> showBar()
                    travel > hideDistancePx && !barTargetHidden[0] && overlay == Overlay.None -> {
                        barTargetHidden[0] = true
                        scope.launch { barHide.animateTo(barMaxPx.toFloat(), motion.defaultSpatialSpec()) }
                    }
                    travel < -showDistancePx && (barTargetHidden[0] || (!barHide.isRunning && barHide.value > 0f)) -> showBar()
                }
            }
        }
        onDispose { session?.scrollDelegate = null }
    }
    LaunchedEffect(selectedId, state?.url) { showBar() }

    val swipe = remember {
        TabSwipe(
            scope = scope,
            haptics = { currentHaptics },
            spatialSpec = { motion.fastSpatialSpec() },
            neighbours = {
                val list = store.visibleTabs(isPrivate = store.selected?.current?.isPrivate == true)
                val i = list.indexOfFirst { it.id == store.selectedId.value }
                list.getOrNull(i - 1)?.id to list.getOrNull(i + 1)?.id
            },
            onCommit = { id -> store.select(id) },
        )
    }
    val pull = remember {
        OverviewPull(
            scope = scope,
            haptics = { currentHaptics },
            spatialSpec = { motion.defaultSpatialSpec() },
            onOpen = { overlay = Overlay.Overview },
        )
    }
    // While a swipe is committing, keep the incoming tab's screenshot over the page until
    // the newly attached session has had a moment to paint.
    var cover by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(selectedId) {
        if (cover != null) {
            delay(220)
            cover = null
        }
    }

    suspend fun captureSelected() {
        val id = store.selectedId.value ?: return
        if (store.selected?.current?.isBlank == true) return
        host.capture()?.let { store.setThumbnail(id, it) }
    }

    val gestures = remember {
        object : BarGestureHandler {
            override fun onPressChange(pressed: Boolean) {
                barPressed = pressed
            }

            override fun onTap() {
                editorInitialText = null
                overlay = Overlay.Editor
            }

            override fun onLongPress() {
                currentHaptics.longPress()
                overlay = Overlay.QuickActions
            }

            override fun onHorizontalDrag(delta: Float) {
                if (abs(swipe.offset.value) < 1f && swipe.revealing == null) {
                    scope.launch { captureSelected() }
                }
                swipe.drag(delta)
            }

            override fun onHorizontalEnd(velocity: Float) {
                swipe.revealing?.let { target ->
                    val willCommit = abs(swipe.offset.value) >= swipe.width * 0.3f || abs(velocity) > 1800f
                    if (willCommit) cover = target
                }
                swipe.end(velocity)
            }

            override fun onVerticalDrag(delta: Float) = pull.drag(delta)
            override fun onVerticalEnd(velocity: Float) {
                pull.end(velocity)
            }
        }
    }

    LaunchedEffect(overlay) {
        if (overlay == Overlay.Overview) captureSelected()
        if (overlay != Overlay.None) showBar()
    }

    // Events from Gecko: external links, downloads, closed tabs, and Element Zapper feedback.
    LaunchedEffect(Unit) {
        launch {
            container.liveApplier.zappedEvents.collect { zapped ->
                snackbar.currentSnackbarData?.dismiss()
                val result = snackbar.showSnackbar(
                    message = context.getString(R.string.boost_element_hidden, zapped.host),
                    actionLabel = context.getString(R.string.undo),
                    duration = SnackbarDuration.Short,
                )
                if (result == SnackbarResult.ActionPerformed) {
                    container.boosts.removeLastZapSelector(zapped.host, zapped.selector)
                }
            }
        }
        store.events.collect { event ->
            when (event) {
                is BrowserEvent.OpenExternal -> openExternal(context, event.uri) { fallback ->
                    store.selected?.let { store.load(it.id, fallback) }
                } ?: scope.launch { snackbar.showSnackbar(context.getString(R.string.open_in_app_failed)) }
                is BrowserEvent.DownloadStarted ->
                    scope.launch { snackbar.showSnackbar(context.getString(R.string.download_started, event.fileName)) }
                is BrowserEvent.DownloadFailed ->
                    scope.launch { snackbar.showSnackbar(context.getString(R.string.download_failed, event.fileName)) }
                is BrowserEvent.TabClosed -> scope.launch {
                    snackbar.currentSnackbarData?.dismiss()
                    val result = snackbar.showSnackbar(
                        message = context.getString(if (event.isPrivate) R.string.private_tab_closed else R.string.tab_closed),
                        actionLabel = context.getString(R.string.undo),
                        duration = SnackbarDuration.Short,
                    )
                    if (result == SnackbarResult.ActionPerformed) store.undoClose()
                }
                is BrowserEvent.SharedBoostDetected -> Unit
            }
        }
    }

    // Back: close overlays first, then leave fullscreen, then go back in the page.
    BackHandler(enabled = overlay != Overlay.None) { overlay = Overlay.None }
    BackHandler(enabled = overlay == Overlay.None && fullscreen) { selected?.session?.exitFullScreen() }
    BackHandler(enabled = overlay == Overlay.None && !fullscreen && state?.canGoBack == true) {
        selected?.session?.goBack()
    }

    CompositionLocalProvider(LocalAppBackdrop provides browserBackdrop) {
        BoxWithConstraints(
            Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceContainer)
        ) {
            val widthPx = constraints.maxWidth.toFloat()
            val gapPx = with(density) { 16.dp.toPx() }
            swipe.width = widthPx
            swipe.gap = gapPx
            pull.distance = with(density) { 140.dp.toPx() }

            val pageModifier = Modifier
                .fillMaxSize()
                .then(if (fullscreen) Modifier else Modifier.windowInsetsPadding(WindowInsets.statusBars))
                .graphicsLayer {
                    translationX = swipe.offset.value
                    val p = pull.progress
                    val s = 1f - 0.07f * p
                    scaleX = s
                    scaleY = s
                    val moving = abs(swipe.offset.value) > 0.5f || p > 0.01f
                    clip = moving
                    shape = RoundedCornerShape((28 * (if (p > 0f) p.coerceAtMost(1f) else (abs(swipe.offset.value) / widthPx * 6f).coerceAtMost(1f))).dp)
                }

            Box(
                Modifier
                    .fillMaxSize()
                    .then(if (glass) Modifier.layerBackdrop(browserBackdrop) else Modifier)
            ) {
                Box(pageModifier.background(MaterialTheme.colorScheme.surface)) {
                    GeckoHost(
                        state = host,
                        session = selected?.session,
                        toolbarMaxHeightPx = if (fullscreen) 0 else barMaxPx,
                        toolbarVisibleHeightPx = barVisiblePx,
                        modifier = Modifier.fillMaxSize(),
                        useTextureBackend = glass,
                        pullEnabled = state?.isBlank == false && !fullscreen && overlay == Overlay.None && !pullRefreshing,
                        isPageAtTop = isPageAtTop,
                        maxPullPx = refreshMaxPullPx,
                        triggerPullPx = refreshTriggerPx,
                        onPullOffsetChanged = { offsetPx ->
                            scope.launch { refreshOffset.snapTo(offsetPx) }
                        },
                        onPullThresholdCrossed = { currentHaptics.threshold() },
                        onPullFinished = { triggered ->
                            if (triggered) {
                                pullRefreshing = true
                                selected?.session?.reload()
                                scope.launch {
                                    refreshOffset.animateTo(refreshRestingPx, GlassSpring)
                                    // Safety timeout if page finishes synchronously or ignores reload
                                    delay(1_200)
                                    if (pullRefreshing && state?.isLoading != true) {
                                        pullRefreshing = false
                                        refreshOffset.animateTo(0f, GlassSpring)
                                    }
                                }
                            } else {
                                scope.launch { refreshOffset.animateTo(0f, GlassSpring) }
                            }
                        },
                    )
                    if (state?.isBlank == true) {
                        StartPage(
                            container = container,
                            isPrivate = isPrivate,
                            bottomPadding = with(density) { barMaxPx.toDp() },
                            onOpen = { url -> selected?.let { store.load(it.id, url) } },
                            onNavigate = onNavigate,
                            onOpenSearch = {
                                editorInitialText = null
                                overlay = Overlay.Editor
                            },
                            onOpenCustomize = {
                                overlay = Overlay.CustomizeNewTab
                            },
                        )
                    }
                    cover?.let { id ->
                        thumbnails[id]?.let { bitmap ->
                            Image(bitmap, null, contentScale = ContentScale.Crop, alignment = Alignment.TopCenter, modifier = Modifier.fillMaxSize())
                        }
                    }
                    if (isPrivate && privateTabsLocked) {
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainer,
                            modifier = Modifier.fillMaxSize(),
                        ) {
                            Box(Modifier.fillMaxSize()) {
                                if (glass) {
                                    GlassAmbientCanvas(
                                        accentColor = MaterialTheme.colorScheme.tertiary,
                                        secondaryColor = MaterialTheme.colorScheme.primary,
                                    )
                                }
                                PrivateTabsLockedPrompt(
                                    useGlass = glass,
                                    onUnlock = { requestPrivateUnlock() },
                                    modifier = Modifier.fillMaxSize(),
                                )
                            }
                        }
                    }
                }

                // The tab sliding in next to the page during a swipe.
                swipe.revealing?.let { id ->
                    val direction = if (swipe.offset.value < 0) 1 else -1
                    val neighbour = tabs.firstOrNull { it.id == id }
                    Box(
                        Modifier
                            .fillMaxSize()
                            .windowInsetsPadding(WindowInsets.statusBars)
                            .graphicsLayer { translationX = swipe.offset.value + direction * (widthPx + gapPx) }
                            .clip(RoundedCornerShape(28.dp))
                    ) {
                        TabPreview(neighbour?.current, thumbnails[id])
                    }
                }
            }

            val overviewVisibleState = remember { MutableTransitionState(false) }
            overviewVisibleState.targetState = overlay == Overlay.Overview
            val overviewOpaque = overviewVisibleState.currentState && overviewVisibleState.targetState

            val barVisible by remember(glass, barMaxPx) {
                derivedStateOf { !glass || barHide.value < barMaxPx - 0.5f }
            }
            val hasGlassRequest = requests.any {
                it.tabId == selectedId && it is com.vastsea.hilal.browser.PageRequest.ContextMenu
            }
            val hasRefreshIndicator by remember {
                derivedStateOf { refreshOffset.value > 0.5f || pullRefreshing }
            }
            browserBackdrop.recordingEnabled = glass && !overviewOpaque && (
                (!fullscreen && barVisible) ||
                    hasRefreshIndicator ||
                    activeAddonPopup != null ||
                    (overlay != Overlay.None && overlay != Overlay.Overview) ||
                    hasGlassRequest
                )
            if (hasRefreshIndicator && !overviewOpaque) {
                PullToRefreshIndicator(
                    offsetPx = { refreshOffset.value },
                    triggerPx = refreshTriggerPx,
                    isRefreshing = pullRefreshing,
                    useGlass = glass,
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .windowInsetsPadding(WindowInsets.statusBars),
                )
            }
            if (!fullscreen && barVisible && !overviewOpaque) {
                AddressBar(
                    tab = state,
                    tabCount = sameModeTabs.size,
                    gestures = gestures,
                    onTabsClick = { overlay = Overlay.Overview },
                    onMenuClick = { overlay = Overlay.Menu },
                    onSiteInfoClick = if (state?.isBlank == false) {
                        { overlay = Overlay.SiteInfo }
                    } else {
                        null
                    },
                    isPressed = barPressed,
                    swipeOffset = { swipe.offset.value },
                    swipeWidth = { widthPx },
                    pullProgress = { pull.progress },
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .offset { IntOffset(0, (barHide.value + pull.offset.value * 0.35f).roundToInt()) }
                        .windowInsetsPadding(WindowInsets.navigationBars),
                )
            }

        SnackbarHost(
            snackbar,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .windowInsetsPadding(WindowInsets.navigationBars)
                .padding(bottom = BarHeight + BarVerticalPadding * 2),
        )

        AnimatedVisibility(
            visible = overlay == Overlay.Find,
            enter = slideInVertically(motion.defaultSpatialSpec()) { it } + fadeIn(motion.fastEffectsSpec()),
            exit = slideOutVertically(motion.fastSpatialSpec()) { it } + fadeOut(motion.fastEffectsSpec()),
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            selected?.let { FindBar(session = it.session, onClose = { overlay = Overlay.None }) }
        }

        AnimatedVisibility(
            visibleState = overviewVisibleState,
            enter = fadeIn(motion.defaultEffectsSpec()) + scaleIn(motion.defaultSpatialSpec(), initialScale = 1.08f),
            exit = fadeOut(motion.fastEffectsSpec()) + scaleOut(motion.fastSpatialSpec(), targetScale = 1.08f),
        ) {
            TabOverview(
                tabs = tabs,
                selectedId = selectedId,
                thumbnails = thumbnails,
                workspaces = workspaces,
                activeWorkspaceId = activeWorkspaceId,
                showWorkspaces = live.flag("workspaces", true) || workspaces.size > 1,
                initialPrivate = isPrivate,
                privateTabsLocked = privateTabsLocked,
                onUnlockPrivateTabs = { requestPrivateUnlock() },
                onSelect = { id ->
                    store.select(id)
                    overlay = Overlay.None
                },
                onClose = store::close,
                onCloseAll = store::closeAll,
                onSwitchWorkspace = store::switchWorkspace,
                onMoveTab = store::moveToWorkspace,
                onCreateWorkspace = { edit -> store.createWorkspace(edit.name, edit.icon, edit.color, edit.isolated) },
                onUpdateWorkspace = { id, edit -> store.updateWorkspace(id, edit.name, edit.icon, edit.color, edit.isolated) },
                onDeleteWorkspace = store::deleteWorkspace,
                onNewTab = { private ->
                    store.newTab(isPrivate = private)
                    overlay = Overlay.Editor
                },
                onDismiss = { overlay = Overlay.None },
            )
        }

        AnimatedVisibility(
            visible = overlay == Overlay.Editor,
            enter = fadeIn(motion.fastEffectsSpec()) + slideInVertically(motion.defaultSpatialSpec()) { it / 6 },
            exit = fadeOut(motion.fastEffectsSpec()) + slideOutVertically(motion.fastSpatialSpec()) { it / 6 },
        ) {
            AddressEditor(
                container = container,
                currentUrl = state?.url?.takeUnless { state?.isBlank == true }.orEmpty(),
                initialText = editorInitialText,
                isPrivate = isPrivate,
                onSubmit = { url ->
                    overlay = Overlay.None
                    val tab = store.selected ?: store.newTab(isPrivate = isPrivate)
                    store.load(tab.id, url)
                },
                onDismiss = { overlay = Overlay.None },
            )
        }

        if (overlay == Overlay.Menu) {
            PageMenu(
                container = container,
                state = state,
                session = selected?.session,
                onBack = { selected?.session?.goBack() },
                onForward = { selected?.session?.goForward() },
                onReload = { if (state?.isLoading == true) selected?.session?.stop() else selected?.session?.reload() },
                onShare = { state?.let { shareUrl(context, it.url, it.title) } },
                onFind = { overlay = Overlay.Find },
                onSiteInfo = { overlay = Overlay.SiteInfo },
                onBoost = { overlay = Overlay.Boost },
                onToggleDesktop = { enabled ->
                    selected?.let { store.setDesktopMode(it.id, enabled) }
                },
                onNewTab = { private ->
                    if (private && privateTabsLocked) {
                        requestPrivateUnlock(openNewPrivateTabOnSuccess = true)
                    } else {
                        store.newTab(isPrivate = private)
                        overlay = Overlay.Editor
                    }
                },
                onNavigate = { screen ->
                    overlay = Overlay.None
                    onNavigate(screen)
                },
                onDismiss = { if (overlay == Overlay.Menu) overlay = Overlay.None },
            )
        }

        if (overlay == Overlay.QuickActions) {
            QuickActionsSheet(
                url = state?.url?.takeUnless { state?.isBlank == true },
                onPasteAndGo = { text ->
                    overlay = Overlay.None
                    val engine = com.vastsea.hilal.search.SearchEngines.byName(settings.searchEngine)
                    selected?.let { store.load(it.id, com.vastsea.hilal.search.InputResolver.resolve(text, engine)) }
                },
                onCopied = { scope.launch { snackbar.showSnackbar(context.getString(R.string.link_copied)) } },
                onShare = { state?.let { shareUrl(context, it.url, it.title) } },
                onEdit = { text ->
                    editorInitialText = text
                    overlay = Overlay.Editor
                },
                onDismiss = { if (overlay == Overlay.QuickActions) overlay = Overlay.None },
            )
        }

        if (overlay == Overlay.CustomizeNewTab) {
            CustomizeNewTabSheet(
                container = container,
                onDismiss = { if (overlay == Overlay.CustomizeNewTab) overlay = Overlay.None },
            )
        }

        if (overlay == Overlay.SiteInfo) {
            val currentState = state
            if (currentState != null && !currentState.isBlank) {
                SiteInfoSheet(
                    container = container,
                    state = currentState,
                    onClearedSiteData = { hostLabel ->
                        scope.launch {
                            snackbar.showSnackbar(context.getString(R.string.site_cookies_cleared, hostLabel))
                        }
                    },
                    onDismiss = { if (overlay == Overlay.SiteInfo) overlay = Overlay.None },
                )
            } else {
                overlay = Overlay.None
            }
        }

        if (overlay == Overlay.Boost) {
            val currentUrl = state?.url?.takeUnless { state?.isBlank == true }
            if (currentUrl != null) {
                BoostSheet(
                    container = container,
                    url = currentUrl,
                    onDismiss = { if (overlay == Overlay.Boost) overlay = Overlay.None },
                )
            } else {
                overlay = Overlay.None
            }
        }

            ExtensionPopupHost(container = container)
            PageRequestHost(container = container, selectedTabId = selectedId)
            AddonPermissionHost(container = container)
        }
    }
}

@Composable
private fun PullToRefreshIndicator(
    offsetPx: () -> Float,
    triggerPx: Float,
    isRefreshing: Boolean,
    useGlass: Boolean,
    modifier: Modifier = Modifier,
) {
    val density = LocalDensity.current
    val baseRisePx = with(density) { 48.dp.toPx() }
    val progress = { (offsetPx() / triggerPx.coerceAtLeast(1f)).coerceIn(0f, 1.25f) }

    val content: @Composable () -> Unit = {
        val tint = if (useGlass) glassContentColor() else MaterialTheme.colorScheme.primary
        if (isRefreshing) {
            CircularProgressIndicator(
                modifier = Modifier.size(22.dp),
                strokeWidth = 2.4.dp,
                color = tint,
            )
        } else {
            Icon(
                imageVector = Icons.Outlined.Refresh,
                contentDescription = stringResource(R.string.reload),
                tint = tint,
                modifier = Modifier
                    .size(22.dp)
                    .graphicsLayer {
                        rotationZ = progress() * 240f
                    },
            )
        }
    }

    val indicatorModifier = modifier
        .offset { IntOffset(0, (offsetPx() - baseRisePx).roundToInt()) }
        .size(44.dp)
        .graphicsLayer {
            val p = progress()
            val scale = if (isRefreshing) 1f else (0.55f + 0.45f * p.coerceAtMost(1f)) + (p - 1f).coerceAtLeast(0f) * 0.25f
            scaleX = scale
            scaleY = scale
            alpha = if (isRefreshing) 1f else (p * 1.4f).coerceIn(0f, 1f)
        }

    if (useGlass) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = indicatorModifier.liquidGlass(CircleShape),
        ) {
            content()
        }
    } else {
        Surface(
            shape = CircleShape,
            color = MaterialTheme.colorScheme.surfaceContainerHigh,
            shadowElevation = 4.dp,
            modifier = indicatorModifier,
        ) {
            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                content()
            }
        }
    }
}

@Composable
private fun TabPreview(tab: TabState?, thumbnail: androidx.compose.ui.graphics.ImageBitmap?) {
    Surface(color = MaterialTheme.colorScheme.surface, modifier = Modifier.fillMaxSize()) {
        if (thumbnail != null) {
            Image(thumbnail, null, contentScale = ContentScale.Crop, alignment = Alignment.TopCenter, modifier = Modifier.fillMaxSize())
        } else {
            TabPlaceholder(tab)
        }
    }
}

private fun Int.sign() = if (this > 0) 1 else if (this < 0) -1 else 0

/**
 * Hands a non-web link (tel:, mailto:, intent:, market: …) to Android. For intent: links that
 * no app can handle, falls back to their browser_fallback_url in the page. Returns null if
 * nothing could open it.
 */
private fun openExternal(context: android.content.Context, uri: Uri, loadFallback: (String) -> Unit): Unit? {
    val intent = if (uri.scheme == "intent") {
        runCatching { Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME) }.getOrNull()?.apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
            component = null
            selector = null
        }
    } else {
        Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)
    } ?: return null
    return try {
        context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (_: ActivityNotFoundException) {
        intent.getStringExtra("browser_fallback_url")?.takeIf { it.startsWith("http") }?.let(loadFallback)
    }
}

fun shareUrl(context: android.content.Context, url: String, title: String) {
    val send = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, url)
        if (title.isNotBlank()) putExtra(Intent.EXTRA_SUBJECT, title)
    }
    context.startActivity(Intent.createChooser(send, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
}
