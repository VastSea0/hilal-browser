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
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.SwapHoriz
import androidx.compose.material.icons.outlined.SwapVert
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.BrowserEvent
import com.vastsea.hilal.browser.ShortcutAction
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabState
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.data.WideTabLayout
import com.vastsea.hilal.search.BrowserCommandId
import com.vastsea.hilal.security.DeviceAuth
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.GlassSpring
import com.vastsea.hilal.ui.glass.LocalAppBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.layerBackdrop
import com.vastsea.hilal.ui.glass.backdrop.backdrops.rememberLayerBackdrop
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isGlassSupported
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

private enum class Overlay { None, Editor, Overview, Menu, QuickActions, Find, CustomizeNewTab, SiteInfo, Boost, ColorPanel }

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
    val folders by store.folders.collectAsState()
    val selectedId by store.selectedId.collectAsState()
    val splitSecondaryId by store.splitSecondaryId.collectAsState()
    val splitRatio by store.splitRatio.collectAsState()
    val splitFocusedSecondary by store.splitFocusedSecondary.collectAsState()
    val thumbnails by store.thumbnails.collectAsState()
    val workspaces by store.workspaces.collectAsState()
    val activeWorkspaceId by store.activeWorkspaceId.collectAsState()
    val requests by store.requests.collectAsState()
    val activeAddonPopup by container.addons.activePopup.collectAsState()
    val live by container.live.config.collectAsState()
    val settings by container.settings.settings.collectAsState()
    val privateTabsUnlocked by container.privateTabsUnlocked.collectAsState()

    val primaryTab: Tab? = tabs.firstOrNull { it.id == selectedId }
    val primaryState: TabState? by remember(primaryTab) { primaryTab?.state ?: flowOf(null) }.collectAsState(primaryTab?.current)
    val secondaryTab: Tab? = splitSecondaryId?.let { sid -> tabs.firstOrNull { it.id == sid } }
    val secondaryState: TabState? by remember(secondaryTab) { secondaryTab?.state ?: flowOf(null) }.collectAsState(secondaryTab?.current)

    val isSplitActive = secondaryTab != null && primaryTab != null && secondaryTab.id != primaryTab.id
    val activeTab: Tab? = if (isSplitActive && splitFocusedSecondary) secondaryTab else primaryTab
    val state: TabState? = if (isSplitActive && splitFocusedSecondary) secondaryState else primaryState

    var overlay by rememberSaveable { mutableStateOf(Overlay.None) }
    var editorInitialText by remember { mutableStateOf<String?>(null) }
    var pendingNewPrivateTabAfterUnlock by remember { mutableStateOf(false) }
    var sidebarCollapsed by rememberSaveable { mutableStateOf(false) }
    var compactRevealed by rememberSaveable { mutableStateOf(false) }
    val snackbar = remember { SnackbarHostState() }
    val primaryHost = rememberGeckoHostState()
    val secondaryHost = rememberGeckoHostState()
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

    LaunchedEffect(settings.compactMode, activeTab?.id, state?.url) {
        if (settings.compactMode) compactRevealed = false
    }

    val visibleWorkspaceTabs = remember(tabs, folders, isPrivate, activeWorkspaceId, settings.sharePinnedTabs, settings.shareTabFolders) {
        store.visibleTabs(isPrivate = isPrivate, workspaceId = activeWorkspaceId)
    }
    val visibleFolders = remember(folders, activeWorkspaceId, settings.shareTabFolders, isPrivate) {
        if (isPrivate) emptyList() else store.visibleFolders(activeWorkspaceId)
    }
    val activeWorkspace = remember(workspaces, activeWorkspaceId) {
        workspaces.firstOrNull { it.id == activeWorkspaceId }
    }
    val fullscreen = primaryState?.isFullscreen == true || secondaryState?.isFullscreen == true
    val barAtTop = settings.addressBarPosition == AddressBarPosition.Top
    val chromeHiddenByCompact = settings.compactMode && !compactRevealed && state?.isBlank == false

    LaunchedEffect(fullscreen) { onFullscreenChange(fullscreen) }

    val navInsetPx = WindowInsets.navigationBars.getBottom(density)
    val bottomBarMaxPx = if (barAtTop || chromeHiddenByCompact) 0 else with(density) { (BarHeight + BarVerticalPadding * 2).roundToPx() } + navInsetPx
    val barHide = remember { Animatable(0f) }
    val bottomBarVisiblePx = {
        if (fullscreen || barAtTop || chromeHiddenByCompact) 0
        else (bottomBarMaxPx - barHide.value).roundToInt().coerceAtLeast(0)
    }

    val hideDistancePx = with(density) { 24.dp.roundToPx() }
    val showDistancePx = with(density) { 12.dp.roundToPx() }
    val barTargetHidden = remember { booleanArrayOf(false) }

    val refreshMaxPullPx = with(density) { 132.dp.toPx() }
    val refreshTriggerPx = with(density) { 76.dp.toPx() }
    val refreshRestingPx = with(density) { 60.dp.toPx() }
    val refreshOffset = remember { Animatable(0f) }
    var isPageAtTop by remember(activeTab?.id) { mutableStateOf(true) }
    var pullRefreshing by remember(activeTab?.id) { mutableStateOf(false) }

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

    DisposableEffect(activeTab?.session, bottomBarMaxPx, barAtTop, settings.compactMode) {
        val session = activeTab?.session
        isPageAtTop = true
        var lastY = 0
        var travel = 0
        session?.scrollDelegate = object : GeckoSession.ScrollDelegate {
            override fun onScrollChanged(session: GeckoSession, scrollX: Int, scrollY: Int) {
                isPageAtTop = scrollY <= 0
                if (barAtTop || settings.compactMode) {
                    if (settings.compactMode && scrollY > lastY + hideDistancePx) {
                        compactRevealed = false
                    }
                    lastY = scrollY
                    return
                }
                val dy = scrollY - lastY
                lastY = scrollY
                travel = if (dy.sign() == travel.sign()) travel + dy else dy
                when {
                    scrollY <= 0 && (barTargetHidden[0] || (!barHide.isRunning && barHide.value > 0f)) -> showBar()
                    travel > hideDistancePx && !barTargetHidden[0] && overlay == Overlay.None -> {
                        barTargetHidden[0] = true
                        scope.launch { barHide.animateTo(bottomBarMaxPx.toFloat(), motion.defaultSpatialSpec()) }
                    }
                    travel < -showDistancePx && (barTargetHidden[0] || (!barHide.isRunning && barHide.value > 0f)) -> showBar()
                }
            }
        }
        onDispose { session?.scrollDelegate = null }
    }
    LaunchedEffect(activeTab?.id, state?.url) { showBar() }

    val swipe = remember {
        TabSwipe(
            scope = scope,
            haptics = { currentHaptics },
            spatialSpec = { motion.fastSpatialSpec() },
            neighbours = {
                val list = store.visibleTabs(isPrivate = store.activeTab?.current?.isPrivate == true)
                val i = list.indexOfFirst { it.id == store.activeTab?.id }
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
        primaryHost.capture()?.let { store.setThumbnail(id, it) }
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
                if (isSplitActive) return
                if (abs(swipe.offset.value) < 1f && swipe.revealing == null) {
                    scope.launch { captureSelected() }
                }
                swipe.drag(delta)
            }

            override fun onHorizontalEnd(velocity: Float) {
                if (isSplitActive) return
                swipe.revealing?.let { target ->
                    val willCommit = abs(swipe.offset.value) >= swipe.width * 0.3f || abs(velocity) > 1800f
                    if (willCommit) cover = target
                }
                swipe.end(velocity)
            }

            override fun onVerticalDrag(delta: Float) = pull.drag(if (barAtTop) -delta else delta)
            override fun onVerticalEnd(velocity: Float) {
                pull.end(if (barAtTop) -velocity else velocity)
            }
        }
    }

    fun executeCommand(cmd: BrowserCommandId) {
        overlay = Overlay.None
        when (cmd) {
            BrowserCommandId.NewTab -> {
                store.newTab(isPrivate = false)
                overlay = Overlay.Editor
            }
            BrowserCommandId.NewPrivateTab -> {
                if (privateTabsLocked) requestPrivateUnlock(openNewPrivateTabOnSuccess = true)
                else {
                    store.newTab(isPrivate = true)
                    overlay = Overlay.Editor
                }
            }
            BrowserCommandId.BoostSite -> {
                if (state?.isBlank == false) overlay = Overlay.Boost
                else onNavigate(Screen.BoostGallery)
            }
            BrowserCommandId.CommunityBoosts -> onNavigate(Screen.BoostGallery)
            BrowserCommandId.ColorPanel -> overlay = Overlay.ColorPanel
            BrowserCommandId.ToggleSplitView -> {
                if (isSplitActive) store.closeSplitView()
                else {
                    store.startSplitWithNewTab()
                    overlay = Overlay.Editor
                }
            }
            BrowserCommandId.ToggleCompactMode -> {
                container.settings.update { it.copy(compactMode = !it.compactMode) }
            }
            BrowserCommandId.NewWorkspace -> overlay = Overlay.Overview
            BrowserCommandId.ClearBrowsingData -> onNavigate(Screen.Settings)
            BrowserCommandId.OpenBookmarks -> onNavigate(Screen.Bookmarks)
            BrowserCommandId.OpenHistory -> onNavigate(Screen.History)
            BrowserCommandId.OpenDownloads -> onNavigate(Screen.Downloads)
            BrowserCommandId.OpenAddons -> onNavigate(Screen.Addons)
            BrowserCommandId.OpenSettings -> onNavigate(Screen.Settings)
            BrowserCommandId.ToggleDarkTheme -> {
                val next = when (settings.themeMode) {
                    ThemeMode.System -> ThemeMode.Dark
                    ThemeMode.Dark -> ThemeMode.Light
                    ThemeMode.Light -> ThemeMode.System
                }
                container.settings.update { it.copy(themeMode = next) }
            }
            BrowserCommandId.ToggleUiStyle -> {
                if (isGlassSupported()) {
                    val next = if (settings.uiStyle == UiStyle.Material) UiStyle.LiquidGlass else UiStyle.Material
                    container.settings.update { it.copy(uiStyle = next) }
                }
            }
            BrowserCommandId.KeyboardShortcuts -> onNavigate(Screen.KeyboardShortcuts)
            BrowserCommandId.OpenWelcome -> onNavigate(Screen.Welcome)
        }
    }

    LaunchedEffect(overlay) {
        if (overlay == Overlay.Overview) captureSelected()
        if (overlay != Overlay.None) showBar()
    }

    // Events from Gecko, LiveApplier (zaps + site theme-color), and Hardware Keyboard Shortcuts.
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
                    container.boosts.removeLastZapSelector(zapped.host, zapped.selector, zapped.boostId)
                }
            }
        }
        launch {
            container.liveApplier.siteColorEvents.collect { ev ->
                store.updateSiteThemeColor(ev.url, ev.host, ev.colorArgb)
            }
        }
        launch {
            container.shortcutEvents.collect { action ->
                when (action) {
                    ShortcutAction.NewTab -> executeCommand(BrowserCommandId.NewTab)
                    ShortcutAction.NewPrivateTab -> executeCommand(BrowserCommandId.NewPrivateTab)
                    ShortcutAction.CloseTab -> store.activeTab?.let { store.close(it.id) }
                    ShortcutAction.UndoCloseTab -> store.undoClose()
                    ShortcutAction.FocusAddressBar -> {
                        editorInitialText = null
                        overlay = Overlay.Editor
                    }
                    ShortcutAction.FindInPage -> if (store.activeTab?.current?.isBlank == false) overlay = Overlay.Find
                    ShortcutAction.ReloadPage -> store.activeTab?.session?.reload()
                    ShortcutAction.NavigateBack -> if (store.activeTab?.current?.canGoBack == true) store.activeTab?.session?.goBack()
                    ShortcutAction.NavigateForward -> if (store.activeTab?.current?.canGoForward == true) store.activeTab?.session?.goForward()
                    ShortcutAction.NextTab -> {
                        val cur = store.activeTab
                        val list = store.visibleTabs(isPrivate = cur?.current?.isPrivate == true)
                        if (list.size > 1) {
                            val idx = list.indexOfFirst { it.id == cur?.id }.coerceAtLeast(0)
                            store.select(list[(idx + 1) % list.size].id)
                        }
                    }
                    ShortcutAction.PreviousTab -> {
                        val cur = store.activeTab
                        val list = store.visibleTabs(isPrivate = cur?.current?.isPrivate == true)
                        if (list.size > 1) {
                            val idx = list.indexOfFirst { it.id == cur?.id }.coerceAtLeast(0)
                            store.select(list[(idx - 1 + list.size) % list.size].id)
                        }
                    }
                    ShortcutAction.NewWorkspace -> overlay = Overlay.Overview
                    ShortcutAction.NextWorkspace -> store.switchAdjacentWorkspace(1)
                    ShortcutAction.PreviousWorkspace -> store.switchAdjacentWorkspace(-1)
                    ShortcutAction.ToggleSplitView -> executeCommand(BrowserCommandId.ToggleSplitView)
                    ShortcutAction.ToggleCompactMode -> executeCommand(BrowserCommandId.ToggleCompactMode)
                    ShortcutAction.OpenBoosts -> executeCommand(BrowserCommandId.BoostSite)
                    ShortcutAction.OpenBookmarks -> onNavigate(Screen.Bookmarks)
                    ShortcutAction.OpenHistory -> onNavigate(Screen.History)
                    ShortcutAction.OpenSettings -> onNavigate(Screen.Settings)
                }
            }
        }
        store.events.collect { event ->
            when (event) {
                is BrowserEvent.OpenExternal -> openExternal(context, event.uri) { fallback ->
                    store.activeTab?.let { store.load(it.id, fallback) }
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
                is BrowserEvent.SharedBoostDetected -> container.setPendingSharedBoost(event.ref)
            }
        }
    }

    BackHandler(enabled = overlay != Overlay.None) { overlay = Overlay.None }
    BackHandler(enabled = overlay == Overlay.None && fullscreen) { activeTab?.session?.exitFullScreen() }
    BackHandler(enabled = overlay == Overlay.None && !fullscreen && state?.canGoBack == true) {
        activeTab?.session?.goBack()
    }

    @Composable
    fun RenderWebPane(
        paneTab: Tab?,
        paneState: TabState?,
        hostState: GeckoHostState,
        isPrimaryPane: Boolean,
        isFocusedPane: Boolean,
        bottomPadDp: Dp,
        modifier: Modifier = Modifier,
    ) {
        val panePrivate = paneState?.isPrivate == true
        val showFocusBorder = isSplitActive && isFocusedPane
        Box(
            modifier = modifier
                .background(MaterialTheme.colorScheme.surface)
                .then(
                    if (showFocusBorder) Modifier.border(2.dp, MaterialTheme.colorScheme.primary, RoundedCornerShape(14.dp))
                    else Modifier,
                )
                .clip(if (isSplitActive) RoundedCornerShape(14.dp) else RoundedCornerShape(0.dp)),
        ) {
            GeckoHost(
                state = hostState,
                session = paneTab?.session,
                toolbarMaxHeightPx = if (fullscreen) 0 else bottomBarMaxPx,
                toolbarVisibleHeightPx = bottomBarVisiblePx,
                modifier = Modifier.fillMaxSize(),
                useTextureBackend = glass || isSplitActive,
                pullEnabled = isFocusedPane && paneState?.isBlank == false && paneState.pageError == null && !fullscreen && overlay == Overlay.None && !pullRefreshing,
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
                        paneTab?.session?.reload()
                        scope.launch {
                            refreshOffset.animateTo(refreshRestingPx, GlassSpring)
                            delay(1_200)
                            if (pullRefreshing && paneState?.isLoading != true) {
                                pullRefreshing = false
                                refreshOffset.animateTo(0f, GlassSpring)
                            }
                        }
                    } else {
                        scope.launch { refreshOffset.animateTo(0f, GlassSpring) }
                    }
                },
                onTouchDown = {
                    if (isSplitActive) {
                        store.setSplitFocus(secondary = !isPrimaryPane)
                    }
                },
            )
            if (paneState?.isBlank == true) {
                Box(
                    Modifier
                        .fillMaxSize()
                        .clickable(
                            enabled = isSplitActive && !isFocusedPane,
                            indication = null,
                            interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                        ) { store.setSplitFocus(secondary = !isPrimaryPane) },
                ) {
                    StartPage(
                        container = container,
                        isPrivate = panePrivate,
                        bottomPadding = bottomPadDp,
                        onOpen = { url ->
                            if (isSplitActive) store.setSplitFocus(secondary = !isPrimaryPane)
                            paneTab?.let { store.load(it.id, url) }
                        },
                        onNavigate = onNavigate,
                        onOpenSearch = {
                            if (isSplitActive) store.setSplitFocus(secondary = !isPrimaryPane)
                            editorInitialText = null
                            overlay = Overlay.Editor
                        },
                        onOpenCustomize = { overlay = Overlay.CustomizeNewTab },
                    )
                }
            }
            val loadError = paneState?.pageError
            if (loadError != null && paneTab != null) {
                ErrorPageOverlay(
                    error = loadError,
                    canGoBack = paneState.canGoBack,
                    bottomPadding = bottomPadDp,
                    onRetry = { store.retryFailedLoad(paneTab.id) },
                    onGoBack = { paneTab.session.goBack() },
                    modifier = Modifier.fillMaxSize(),
                )
            }
            if (isPrimaryPane) {
                cover?.let { id ->
                    thumbnails[id]?.let { bitmap ->
                        Image(bitmap, null, contentScale = ContentScale.Crop, alignment = Alignment.TopCenter, modifier = Modifier.fillMaxSize())
                    }
                }
            }
            if (panePrivate && privateTabsLocked) {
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
    }

    CompositionLocalProvider(LocalAppBackdrop provides browserBackdrop) {
        BoxWithConstraints(
            Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceContainer),
        ) {
            val isWideScreen = maxWidth >= 600.dp && !fullscreen
            val isHorizontalSplit = maxWidth >= 600.dp || maxWidth > maxHeight
            val showSidebar = isWideScreen && !chromeHiddenByCompact &&
                (settings.wideTabLayout == WideTabLayout.Sidebar || settings.wideTabLayout == WideTabLayout.Both)
            val showTopTabStrip = isWideScreen && !chromeHiddenByCompact &&
                (settings.wideTabLayout == WideTabLayout.TopStrip || settings.wideTabLayout == WideTabLayout.Both)

            Row(Modifier.fillMaxSize()) {
                if (showSidebar) {
                    WideBrowserSidebar(
                        tabs = visibleWorkspaceTabs,
                        folders = visibleFolders,
                        selectedId = selectedId,
                        splitSecondaryId = splitSecondaryId,
                        workspaces = workspaces,
                        activeWorkspaceId = activeWorkspaceId,
                        isPrivate = isPrivate,
                        collapsed = sidebarCollapsed,
                        onToggleCollapsed = { sidebarCollapsed = !sidebarCollapsed },
                        onSelectTab = { id -> store.select(id) },
                        onCloseTab = store::close,
                        onPinTab = store::setPinned,
                        onOpenInSplit = store::openInSplitView,
                        onMoveTabToFolder = store::setTabFolder,
                        onMoveTabToWorkspace = store::moveToWorkspace,
                        onToggleFolderCollapsed = store::toggleFolderCollapsed,
                        onCreateFolder = { overlay = Overlay.Overview },
                        onSwitchWorkspace = store::switchWorkspace,
                        onOpenColorPanel = { overlay = Overlay.ColorPanel },
                        onNewTab = {
                            store.newTab(isPrivate = isPrivate)
                            overlay = Overlay.Editor
                        },
                    )
                }

                BoxWithConstraints(Modifier.weight(1f).fillMaxHeight()) {
                    val paneAreaWidthPx = constraints.maxWidth.toFloat().coerceAtLeast(1f)
                    val paneAreaHeightPx = constraints.maxHeight.toFloat().coerceAtLeast(1f)
                    val gapPx = with(density) { 16.dp.toPx() }
                    swipe.width = paneAreaWidthPx
                    swipe.gap = gapPx
                    pull.distance = with(density) { 140.dp.toPx() }
                    val bottomPadDp = with(density) { bottomBarMaxPx.toDp() }

                    Column(Modifier.fillMaxSize()) {
                        if (showTopTabStrip) {
                            WideTopTabStrip(
                                tabs = visibleWorkspaceTabs,
                                folders = visibleFolders,
                                selectedId = selectedId,
                                splitSecondaryId = splitSecondaryId,
                                activeWorkspace = activeWorkspace,
                                isPrivate = isPrivate,
                                onSelectTab = store::select,
                                onCloseTab = store::close,
                                onToggleFolderCollapsed = store::toggleFolderCollapsed,
                                onNewTab = {
                                    store.newTab(isPrivate = isPrivate)
                                    overlay = Overlay.Editor
                                },
                                onOpenOverview = { overlay = Overlay.Overview },
                                modifier = if (!showSidebar) Modifier.windowInsetsPadding(WindowInsets.statusBars) else Modifier,
                            )
                        }

                        if (!fullscreen && barAtTop && !chromeHiddenByCompact) {
                            AddressBar(
                                tab = state,
                                tabCount = visibleWorkspaceTabs.size,
                                gestures = gestures,
                                onTabsClick = { overlay = Overlay.Overview },
                                onMenuClick = { overlay = Overlay.Menu },
                                onSiteInfoClick = if (state?.isBlank == false) ({ overlay = Overlay.SiteInfo }) else null,
                                workspaces = workspaces,
                                activeWorkspace = activeWorkspace,
                                showWorkspaceBadge = settings.showWorkspaceInBar,
                                onSwitchWorkspace = store::switchWorkspace,
                                isPressed = barPressed,
                                swipeOffset = { swipe.offset.value },
                                swipeWidth = { paneAreaWidthPx },
                                pullProgress = { pull.progress },
                                modifier = if (!showTopTabStrip && !showSidebar) Modifier.windowInsetsPadding(WindowInsets.statusBars) else Modifier,
                            )
                        }

                        Box(Modifier.weight(1f).fillMaxWidth()) {
                            val needsTopStatusInset = !fullscreen && !showTopTabStrip && !(barAtTop && !chromeHiddenByCompact) && !showSidebar
                            val pageModifier = Modifier
                                .fillMaxSize()
                                .then(if (needsTopStatusInset) Modifier.windowInsetsPadding(WindowInsets.statusBars) else Modifier)
                                .graphicsLayer {
                                    translationX = swipe.offset.value
                                    val p = pull.progress
                                    val s = 1f - 0.07f * p
                                    scaleX = s
                                    scaleY = s
                                    val moving = abs(swipe.offset.value) > 0.5f || p > 0.01f
                                    clip = moving
                                    shape = RoundedCornerShape((28 * (if (p > 0f) p.coerceAtMost(1f) else (abs(swipe.offset.value) / paneAreaWidthPx * 6f).coerceAtMost(1f))).dp)
                                }

                            Box(
                                Modifier
                                    .fillMaxSize()
                                    .then(if (glass) Modifier.layerBackdrop(browserBackdrop) else Modifier),
                            ) {
                                if (!isSplitActive) {
                                    RenderWebPane(
                                        paneTab = primaryTab,
                                        paneState = primaryState,
                                        hostState = primaryHost,
                                        isPrimaryPane = true,
                                        isFocusedPane = true,
                                        bottomPadDp = bottomPadDp,
                                        modifier = pageModifier,
                                    )
                                } else if (isHorizontalSplit) {
                                    Row(
                                        modifier = pageModifier.padding(4.dp),
                                    ) {
                                        RenderWebPane(
                                            paneTab = primaryTab,
                                            paneState = primaryState,
                                            hostState = primaryHost,
                                            isPrimaryPane = true,
                                            isFocusedPane = !splitFocusedSecondary,
                                            bottomPadDp = bottomPadDp,
                                            modifier = Modifier.weight(splitRatio).fillMaxHeight(),
                                        )
                                        SplitDividerHandle(
                                            horizontalLayout = true,
                                            totalSpanPx = paneAreaWidthPx,
                                            currentRatio = splitRatio,
                                            onRatioChange = store::setSplitRatio,
                                            onCrossCenter = { currentHaptics.threshold() },
                                        )
                                        RenderWebPane(
                                            paneTab = secondaryTab,
                                            paneState = secondaryState,
                                            hostState = secondaryHost,
                                            isPrimaryPane = false,
                                            isFocusedPane = splitFocusedSecondary,
                                            bottomPadDp = bottomPadDp,
                                            modifier = Modifier.weight((1f - splitRatio).coerceAtLeast(0.1f)).fillMaxHeight(),
                                        )
                                    }
                                } else {
                                    Column(
                                        modifier = pageModifier.padding(4.dp),
                                    ) {
                                        RenderWebPane(
                                            paneTab = primaryTab,
                                            paneState = primaryState,
                                            hostState = primaryHost,
                                            isPrimaryPane = true,
                                            isFocusedPane = !splitFocusedSecondary,
                                            bottomPadDp = 12.dp,
                                            modifier = Modifier.weight(splitRatio).fillMaxWidth(),
                                        )
                                        SplitDividerHandle(
                                            horizontalLayout = false,
                                            totalSpanPx = paneAreaHeightPx,
                                            currentRatio = splitRatio,
                                            onRatioChange = store::setSplitRatio,
                                            onCrossCenter = { currentHaptics.threshold() },
                                        )
                                        RenderWebPane(
                                            paneTab = secondaryTab,
                                            paneState = secondaryState,
                                            hostState = secondaryHost,
                                            isPrimaryPane = false,
                                            isFocusedPane = splitFocusedSecondary,
                                            bottomPadDp = bottomPadDp,
                                            modifier = Modifier.weight((1f - splitRatio).coerceAtLeast(0.1f)).fillMaxWidth(),
                                        )
                                    }
                                }

                                if (!isSplitActive) {
                                    swipe.revealing?.let { id ->
                                        val direction = if (swipe.offset.value < 0) 1 else -1
                                        val neighbour = tabs.firstOrNull { it.id == id }
                                        Box(
                                            Modifier
                                                .fillMaxSize()
                                                .then(if (needsTopStatusInset) Modifier.windowInsetsPadding(WindowInsets.statusBars) else Modifier)
                                                .graphicsLayer { translationX = swipe.offset.value + direction * (paneAreaWidthPx + gapPx) }
                                                .clip(RoundedCornerShape(28.dp)),
                                        ) {
                                            TabPreview(neighbour?.current, thumbnails[id])
                                        }
                                    }
                                }
                            }

                            if (isSplitActive && !fullscreen) {
                                SplitControlPill(
                                    horizontalLayout = isHorizontalSplit,
                                    onSwap = store::swapSplitPanes,
                                    onClose = { store.closeSplitView() },
                                    modifier = Modifier
                                        .align(Alignment.TopEnd)
                                        .then(if (needsTopStatusInset) Modifier.windowInsetsPadding(WindowInsets.statusBars) else Modifier)
                                        .padding(10.dp),
                                )
                            }

                            if (!fullscreen && chromeHiddenByCompact) {
                                CompactEdgeRevealPill(
                                    atTop = barAtTop,
                                    onClick = { compactRevealed = true },
                                    modifier = Modifier
                                        .align(if (barAtTop) Alignment.TopCenter else Alignment.BottomCenter)
                                        .then(
                                            if (barAtTop) Modifier.windowInsetsPadding(WindowInsets.statusBars)
                                            else Modifier.windowInsetsPadding(WindowInsets.navigationBars),
                                        )
                                        .padding(vertical = 6.dp),
                                )
                            }
                        }
                    }

                    val overviewVisibleState = remember { MutableTransitionState(false) }
                    overviewVisibleState.targetState = overlay == Overlay.Overview
                    val overviewOpaque = overviewVisibleState.currentState && overviewVisibleState.targetState

                    val bottomBarVisible by remember(glass, bottomBarMaxPx, barAtTop, chromeHiddenByCompact) {
                        derivedStateOf { !barAtTop && !chromeHiddenByCompact && (!glass || barHide.value < bottomBarMaxPx - 0.5f) }
                    }
                    val hasGlassRequest = requests.any {
                        it.tabId == activeTab?.id && it is com.vastsea.hilal.browser.PageRequest.ContextMenu
                    }
                    val hasRefreshIndicator by remember {
                        derivedStateOf { refreshOffset.value > 0.5f || pullRefreshing }
                    }
                    browserBackdrop.recordingEnabled = glass && !overviewOpaque && (
                        (!fullscreen && (bottomBarVisible || (barAtTop && !chromeHiddenByCompact))) ||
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

                    if (!fullscreen && bottomBarVisible && !overviewOpaque) {
                        AddressBar(
                            tab = state,
                            tabCount = visibleWorkspaceTabs.size,
                            gestures = gestures,
                            onTabsClick = { overlay = Overlay.Overview },
                            onMenuClick = { overlay = Overlay.Menu },
                            onSiteInfoClick = if (state?.isBlank == false) ({ overlay = Overlay.SiteInfo }) else null,
                            workspaces = workspaces,
                            activeWorkspace = activeWorkspace,
                            showWorkspaceBadge = settings.showWorkspaceInBar,
                            onSwitchWorkspace = store::switchWorkspace,
                            isPressed = barPressed,
                            swipeOffset = { swipe.offset.value },
                            swipeWidth = { paneAreaWidthPx },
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
                            .padding(bottom = if (barAtTop || chromeHiddenByCompact) 16.dp else BarHeight + BarVerticalPadding * 2),
                    )

                    androidx.compose.animation.AnimatedVisibility(
                        visible = overlay == Overlay.Find,
                        enter = slideInVertically(motion.defaultSpatialSpec()) { it } + fadeIn(motion.fastEffectsSpec()),
                        exit = slideOutVertically(motion.fastSpatialSpec()) { it } + fadeOut(motion.fastEffectsSpec()),
                        modifier = Modifier.align(Alignment.BottomCenter),
                    ) {
                        activeTab?.let { FindBar(session = it.session, onClose = { overlay = Overlay.None }) }
                    }
                }
            }

            val overviewVisibleState = remember { MutableTransitionState(false) }
            overviewVisibleState.targetState = overlay == Overlay.Overview

            AnimatedVisibility(
                visibleState = overviewVisibleState,
                enter = fadeIn(motion.defaultEffectsSpec()) + scaleIn(motion.defaultSpatialSpec(), initialScale = 1.08f),
                exit = fadeOut(motion.fastEffectsSpec()) + scaleOut(motion.fastSpatialSpec(), targetScale = 1.08f),
            ) {
                TabOverview(
                    tabs = tabs,
                    folders = folders,
                    sharePinnedTabs = settings.sharePinnedTabs,
                    shareTabFolders = settings.shareTabFolders,
                    selectedId = activeTab?.id ?: selectedId,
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
                    onPinTab = store::setPinned,
                    onOpenInSplit = { id ->
                        store.openInSplitView(id)
                        overlay = Overlay.None
                    },
                    onCreateFolder = { edit, assignTabId ->
                        store.createFolder(edit.name, edit.color, activeWorkspaceId, initialTabId = assignTabId)
                    },
                    onUpdateFolder = { id, edit -> store.updateFolder(id, edit.name, edit.color) },
                    onToggleFolderCollapsed = store::toggleFolderCollapsed,
                    onDeleteFolder = { id -> store.deleteFolder(id, closeTabs = false) },
                    onMoveTabToFolder = store::setTabFolder,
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
                    currentUrl = state?.url?.takeUnless { state.isBlank }.orEmpty(),
                    initialText = editorInitialText,
                    isPrivate = isPrivate,
                    onSubmit = { url ->
                        overlay = Overlay.None
                        val tab = store.activeTab ?: store.newTab(isPrivate = isPrivate)
                        store.load(tab.id, url)
                    },
                    onSelectTab = { id ->
                        overlay = Overlay.None
                        store.select(id)
                    },
                    onSwitchWorkspace = { wsId ->
                        overlay = Overlay.None
                        store.switchWorkspace(wsId)
                    },
                    onExecuteCommand = ::executeCommand,
                    onDismiss = { overlay = Overlay.None },
                )
            }

            if (overlay == Overlay.Menu) {
                PageMenu(
                    container = container,
                    state = state,
                    session = activeTab?.session,
                    isSplitActive = isSplitActive,
                    compactMode = settings.compactMode,
                    onBack = { activeTab?.session?.goBack() },
                    onForward = { activeTab?.session?.goForward() },
                    onReload = { if (state?.isLoading == true) activeTab?.session?.stop() else activeTab?.session?.reload() },
                    onShare = { state?.let { shareUrl(context, it.url, it.title) } },
                    onFind = { overlay = Overlay.Find },
                    onSiteInfo = { overlay = Overlay.SiteInfo },
                    onBoost = { overlay = Overlay.Boost },
                    onColorPanel = { overlay = Overlay.ColorPanel },
                    onToggleSplitView = { executeCommand(BrowserCommandId.ToggleSplitView) },
                    onToggleCompactMode = { next ->
                        container.settings.update { it.copy(compactMode = next) }
                        compactRevealed = false
                    },
                    onToggleDesktop = { enabled ->
                        activeTab?.let { store.setDesktopMode(it.id, enabled) }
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
                    url = state?.url?.takeUnless { state.isBlank },
                    onPasteAndGo = { text ->
                        overlay = Overlay.None
                        val engine = com.vastsea.hilal.search.SearchEngines.byName(settings.searchEngine)
                        activeTab?.let { store.load(it.id, com.vastsea.hilal.search.InputResolver.resolve(text, engine)) }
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
                val currentUrl = state?.url?.takeUnless { state.isBlank }
                if (currentUrl != null) {
                    BoostSheet(
                        container = container,
                        url = currentUrl,
                        onOpenCommunityGallery = { onNavigate(Screen.BoostGallery) },
                        onSharedRefDetected = { ref -> container.setPendingSharedBoost(ref) },
                        onDismiss = { if (overlay == Overlay.Boost) overlay = Overlay.None },
                    )
                } else {
                    overlay = Overlay.None
                }
            }

            if (overlay == Overlay.ColorPanel) {
                ColorPanelSheet(
                    container = container,
                    currentUrl = state?.url?.takeUnless { state.isBlank },
                    onDismiss = { if (overlay == Overlay.ColorPanel) overlay = Overlay.None },
                )
            }

            ExtensionPopupHost(container = container)
            PageRequestHost(container = container, selectedTabId = activeTab?.id)
            AddonPermissionHost(container = container)
        }
    }
}

@Composable
private fun SplitDividerHandle(
    horizontalLayout: Boolean,
    totalSpanPx: Float,
    currentRatio: Float,
    onRatioChange: (Float) -> Unit,
    onCrossCenter: () -> Unit,
) {
    var wasNearCenter by remember { mutableStateOf(abs(currentRatio - 0.5f) < 0.02f) }
    val dragState = rememberDraggableState { deltaPx ->
        val next = (currentRatio + deltaPx / totalSpanPx.coerceAtLeast(1f)).coerceIn(0.25f, 0.75f)
        val nearCenter = abs(next - 0.5f) < 0.018f
        if (nearCenter && !wasNearCenter) onCrossCenter()
        wasNearCenter = nearCenter
        onRatioChange(if (nearCenter) 0.5f else next)
    }

    if (horizontalLayout) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .width(14.dp)
                .fillMaxHeight()
                .draggable(orientation = Orientation.Horizontal, state = dragState),
        ) {
            Box(
                modifier = Modifier
                    .width(4.dp)
                    .height(42.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.outlineVariant),
            )
        }
    } else {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .fillMaxWidth()
                .height(14.dp)
                .draggable(orientation = Orientation.Vertical, state = dragState),
        ) {
            Box(
                modifier = Modifier
                    .width(42.dp)
                    .height(4.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.outlineVariant),
            )
        }
    }
}

@Composable
private fun SplitControlPill(
    horizontalLayout: Boolean,
    onSwap: () -> Unit,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val content: @Composable () -> Unit = {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp),
        ) {
            IconButton(onClick = onSwap, modifier = Modifier.size(34.dp)) {
                Icon(
                    if (horizontalLayout) Icons.Outlined.SwapHoriz else Icons.Outlined.SwapVert,
                    contentDescription = stringResource(R.string.split_view_swap),
                    tint = fgColor,
                    modifier = Modifier.size(18.dp),
                )
            }
            IconButton(onClick = onClose, modifier = Modifier.size(34.dp)) {
                Icon(
                    Icons.Outlined.Close,
                    contentDescription = stringResource(R.string.split_view_close),
                    tint = fgColor,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }

    if (glass) {
        Box(modifier = modifier.liquidGlass(CircleShape)) { content() }
    } else {
        Surface(
            shape = CircleShape,
            color = MaterialTheme.colorScheme.surfaceContainerHighest.copy(alpha = 0.92f),
            shadowElevation = 4.dp,
            modifier = modifier,
        ) { content() }
    }
}

@Composable
private fun CompactEdgeRevealPill(
    atTop: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val label = stringResource(R.string.compact_mode_reveal)
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(width = 76.dp, height = 22.dp)
            .clip(CircleShape)
            .clickable(onClick = onClick)
            .semantics { contentDescription = label },
    ) {
        Surface(
            shape = CircleShape,
            color = MaterialTheme.colorScheme.primary.copy(alpha = 0.55f),
            shadowElevation = 2.dp,
            modifier = Modifier.size(width = 52.dp, height = 6.dp),
        ) {}
        Spacer(Modifier.height(if (atTop) 0.dp else 0.dp))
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
