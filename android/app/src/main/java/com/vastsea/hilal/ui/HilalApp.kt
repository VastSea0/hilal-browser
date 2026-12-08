package com.vastsea.hilal.ui

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.LocalOverscrollFactory
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalResources
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.browser.BoostShareDialog
import com.vastsea.hilal.ui.browser.BrowserScreen
import com.vastsea.hilal.ui.browser.CustomizeNewTabScreen
import com.vastsea.hilal.ui.browser.WelcomeScreen
import com.vastsea.hilal.ui.glass.LocalLiquidGlassEnabled
import com.vastsea.hilal.ui.glass.isGlassSupported
import com.vastsea.hilal.ui.glass.rememberIosOverscrollFactory
import com.vastsea.hilal.ui.library.BookmarksScreen
import com.vastsea.hilal.ui.library.DownloadsScreen
import com.vastsea.hilal.ui.library.HistoryScreen
import com.vastsea.hilal.ui.settings.AboutScreen
import com.vastsea.hilal.ui.settings.AddonsScreen
import com.vastsea.hilal.ui.settings.BoostGalleryScreen
import com.vastsea.hilal.ui.settings.KeyboardShortcutsScreen
import com.vastsea.hilal.ui.settings.OpenSourceLicensesScreen
import com.vastsea.hilal.ui.settings.SearchSettingsScreen
import com.vastsea.hilal.ui.settings.SettingsScreen
import com.vastsea.hilal.ui.theme.AppLocaleManager
import com.vastsea.hilal.ui.theme.HilalTheme
import com.vastsea.hilal.ui.theme.LocalHaptics
import com.vastsea.hilal.ui.theme.TonalPaletteGenerator
import com.vastsea.hilal.ui.theme.isDarkTheme
import com.vastsea.hilal.ui.theme.rememberHaptics
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.flowOf

enum class Screen {
    History,
    Bookmarks,
    Downloads,
    Addons,
    Settings,
    CustomizeNewTab,
    SearchSettings,
    BoostGallery,
    About,
    Licenses,
    KeyboardShortcuts,
    Welcome,
}

/**
 * Root of the UI. The browser is always composed underneath so its GeckoView and state survive;
 * secondary screens slide over it and follow the predictive back gesture.
 */
@Composable
fun HilalApp(container: AppContainer, onFullscreenChange: (Boolean) -> Unit) {
    val settings by container.settings.settings.collectAsState()
    val workspaces by container.tabs.workspaces.collectAsState()
    val activeWorkspaceId by container.tabs.activeWorkspaceId.collectAsState()
    val tabs by container.tabs.tabs.collectAsState()
    val selectedId by container.tabs.selectedId.collectAsState()
    val splitSecondaryId by container.tabs.splitSecondaryId.collectAsState()
    val splitFocusedSecondary by container.tabs.splitFocusedSecondary.collectAsState()
    val allBoosts by container.boosts.allBoosts.collectAsState()
    val pendingSharedBoost by container.pendingSharedBoost.collectAsState()

    val focusedTabId = if (splitFocusedSecondary && splitSecondaryId != null) splitSecondaryId else selectedId
    val focusedTab = remember(tabs, focusedTabId, selectedId) {
        tabs.firstOrNull { it.id == focusedTabId } ?: tabs.firstOrNull { it.id == selectedId }
    }
    val focusedState by remember(focusedTab) { focusedTab?.state ?: flowOf(null) }.collectAsState(focusedTab?.current)

    val activeWorkspaceColorArgb = remember(workspaces, activeWorkspaceId) {
        workspaces.firstOrNull { it.id == activeWorkspaceId }?.color?.argb ?: Settings.DEFAULT_GLOBAL_ACCENT_ARGB
    }
    val workspaceHueDeg = remember(activeWorkspaceColorArgb) {
        TonalPaletteGenerator.extractHueDegrees(activeWorkspaceColorArgb)
    }
    val dark = isDarkTheme(settings.themeMode)
    val activeHost = remember(focusedState?.url) {
        focusedState?.url?.takeIf { it.startsWith("http") }?.let(InputResolver::host)
    }
    val boostTintArgb = remember(allBoosts, activeHost, dark, workspaceHueDeg) {
        container.boosts.activeBrowserTintForHost(
            rawHost = activeHost,
            isDarkTheme = dark,
            workspaceHueDeg = workspaceHueDeg,
        )
    }

    LaunchedEffect(dark, workspaceHueDeg) {
        container.liveApplier.updateThemeContext(isDarkTheme = dark, workspaceHueDeg = workspaceHueDeg)
    }

    val baseContext = LocalContext.current
    val localizedContext = remember(baseContext, settings.appLanguage) {
        AppLocaleManager.localizedContext(baseContext, settings.appLanguage)
    }
    val liquidGlass = settings.uiStyle == UiStyle.LiquidGlass && isGlassSupported()

    CompositionLocalProvider(
        LocalContext provides localizedContext,
        LocalConfiguration provides localizedContext.resources.configuration,
        LocalResources provides localizedContext.resources,
    ) {
        HilalTheme(
            themeMode = settings.themeMode,
            accentMode = settings.accentMode,
            workspaceColorArgb = activeWorkspaceColorArgb,
            globalAccentArgb = settings.globalAccentArgb,
            siteColorArgb = focusedState?.siteThemeColor,
            boostTintArgb = boostTintArgb,
        ) {
            val iosOverscroll = if (liquidGlass) rememberIosOverscrollFactory() else null
            val provided = buildList {
                add(LocalHaptics provides rememberHaptics(settings.haptics))
                add(LocalLiquidGlassEnabled provides liquidGlass)
                if (iosOverscroll != null) add(LocalOverscrollFactory provides iosOverscroll)
            }.toTypedArray()
            CompositionLocalProvider(*provided) {
                val stack = remember { mutableStateListOf<Screen>() }
                val motion = MaterialTheme.motionScheme
                var backProgress by remember { mutableFloatStateOf(0f) }

                fun open(screen: Screen) {
                    if (stack.lastOrNull() != screen) stack.add(screen)
                }

                fun close() {
                    if (stack.isNotEmpty()) stack.removeAt(stack.lastIndex)
                }

                fun openInBrowser(url: String, newTab: Boolean, isPrivate: Boolean = false) {
                    val tabStore = container.tabs
                    val current = tabStore.activeTab
                    if (newTab || current == null || current.current.isPrivate != isPrivate) {
                        tabStore.newTab(url, isPrivate = isPrivate)
                    } else {
                        tabStore.load(current.id, url)
                    }
                    stack.clear()
                }

                Box(Modifier.fillMaxSize()) {
                    BrowserScreen(container = container, onNavigate = ::open, onFullscreenChange = onFullscreenChange)

                    PredictiveBackHandler(enabled = stack.isNotEmpty()) { events ->
                        try {
                            events.collect { backProgress = it.progress }
                            close()
                        } catch (e: CancellationException) {
                            throw e
                        } finally {
                            backProgress = 0f
                        }
                    }

                    AnimatedContent(
                        targetState = stack.lastOrNull(),
                        transitionSpec = {
                            val spatial = motion.defaultSpatialSpec<androidx.compose.ui.unit.IntOffset>()
                            val effects = motion.defaultEffectsSpec<Float>()
                            if (targetState != null && (initialState == null || stack.size > 1)) {
                                (slideInHorizontally(spatial) { it / 3 } + fadeIn(effects)) togetherWith fadeOut(effects)
                            } else {
                                fadeIn(effects) togetherWith (slideOutHorizontally(spatial) { it / 3 } + fadeOut(effects))
                            }
                        },
                        label = "screens",
                        modifier = Modifier.graphicsLayer {
                            val scale = 1f - 0.1f * backProgress
                            scaleX = scale
                            scaleY = scale
                            transformOrigin = TransformOrigin(1f, 0.5f)
                            shape = androidx.compose.foundation.shape.RoundedCornerShape((32 * backProgress).coerceAtLeast(0f).let { androidx.compose.ui.unit.Dp(it) })
                            clip = backProgress > 0f
                        },
                    ) { screen ->
                        when (screen) {
                            null -> Unit
                            Screen.History -> HistoryScreen(container, onBack = ::close, onOpen = { url, newTab, private -> openInBrowser(url, newTab, private) })
                            Screen.Bookmarks -> BookmarksScreen(container, onBack = ::close, onOpen = { url, newTab, private -> openInBrowser(url, newTab, private) })
                            Screen.Downloads -> DownloadsScreen(container, onBack = ::close)
                            Screen.Addons -> AddonsScreen(container, onBack = ::close, onOpen = { url -> openInBrowser(url, newTab = true) })
                            Screen.Settings -> SettingsScreen(container, onBack = ::close, onOpen = { url -> openInBrowser(url, newTab = true) }, onNavigate = ::open)
                            Screen.CustomizeNewTab -> CustomizeNewTabScreen(container, onBack = ::close)
                            Screen.SearchSettings -> SearchSettingsScreen(container, onBack = ::close)
                            Screen.BoostGallery -> BoostGalleryScreen(container, onBack = ::close, onOpenUrl = { url -> openInBrowser(url, newTab = true) })
                            Screen.About -> AboutScreen(onBack = ::close, onOpenUrl = { url -> openInBrowser(url, newTab = true) }, onNavigate = ::open)
                            Screen.Licenses -> OpenSourceLicensesScreen(onBack = ::close, onOpenUrl = { url -> openInBrowser(url, newTab = true) })
                            Screen.KeyboardShortcuts -> KeyboardShortcutsScreen(container, onBack = ::close)
                            Screen.Welcome -> WelcomeScreen(container, onFinish = ::close)
                        }
                    }

                    if (!settings.welcomeCompleted && Screen.Welcome !in stack) {
                        WelcomeScreen(
                            container = container,
                            onFinish = {},
                        )
                    }

                    pendingSharedBoost?.let { ref ->
                        BoostShareDialog(
                            container = container,
                            ref = ref,
                            fallbackHost = activeHost,
                            onOpenSite = { url -> openInBrowser(url, newTab = true) },
                            onDismiss = { container.setPendingSharedBoost(null) },
                        )
                    }
                }
            }
        }
    }
}
