package com.vastsea.hilal.ui

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.ContentTransform
import androidx.compose.animation.core.SeekableTransitionState
import androidx.compose.animation.core.rememberTransition
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.SnackbarHost
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.BrowserEvent
import com.vastsea.hilal.ui.browser.BAR_SPACE
import com.vastsea.hilal.ui.browser.BrowserScreen
import com.vastsea.hilal.ui.browser.SharedBoostQuestion
import com.vastsea.hilal.ui.library.BookmarksScreen
import com.vastsea.hilal.ui.library.DownloadsScreen
import com.vastsea.hilal.ui.library.HistoryScreen
import com.vastsea.hilal.ui.settings.AboutScreen
import com.vastsea.hilal.ui.settings.AddonsScreen
import com.vastsea.hilal.ui.settings.LicensesScreen
import com.vastsea.hilal.ui.settings.SearchScreen
import com.vastsea.hilal.ui.settings.SettingsScreen
import com.vastsea.hilal.ui.settings.ShortcutsScreen
import com.vastsea.hilal.ui.theme.HilalTheme
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.launch

@Composable
fun HilalApp(hilal: HilalApplication) = HilalTheme(hilal.settings, hilal.appearance) {
    val app = rememberAppState(hilal)
    LaunchedEffect(app) { for (shortcut in hilal.shortcuts) app.run(shortcut) }
    LaunchedEffect(Unit) { hilal.newTab.loadWallpaper() }
    Events(app)

    Box(Modifier.fillMaxSize()) {
        if (hilal.settings.welcomeDone) {
            BrowserScreen(app)
            Screens(app)
        } else {
            WelcomeScreen(hilal)
        }
        hilal.tabs.sharedBoost?.let { key(it) { SharedBoostQuestion(app, it) } }
        SnackbarHost(app.messages, Modifier.align(Alignment.BottomCenter).safeDrawingPadding().padding(bottom = BAR_SPACE))
    }
}

/** Shows what has happened to tabs and files, and offers the next step. */
@Composable
private fun Events(app: AppState) {
    val tabs = app.hilal.tabs
    val resources = LocalResources.current
    LaunchedEffect(app, resources) {
        for (event in tabs.events) launch {
            when (event) {
                BrowserEvent.LinkOpened -> app.showPage()
                is BrowserEvent.TabsClosed -> {
                    val text = if (event.count == 1) resources.getString(R.string.tab_closed) else resources.getString(R.string.tabs_closed, event.count)
                    if (app.say(text, R.string.undo)) tabs.undoClose()
                }
                is BrowserEvent.Downloaded ->
                    if (app.say(resources.getString(R.string.downloaded, event.fileName), R.string.show)) app.open(Screen.Downloads)
                is BrowserEvent.DownloadFailed -> app.say(resources.getString(R.string.not_downloaded, event.fileName))
            }
        }
    }
}

/** What was opened above the browser. A swipe back shows what is below before the finger lets go. */
@Composable
private fun Screens(app: AppState) {
    val scope = rememberCoroutineScope()
    val saved = rememberSaveableStateHolder()
    val state = remember { SeekableTransitionState(app.screens) }
    LaunchedEffect(app.screens) {
        state.animateTo(app.screens)
        for (screen in Screen.entries) if (screen !in app.screens) saved.removeState(screen)
    }
    PredictiveBackHandler(app.screens.isNotEmpty()) { gesture ->
        try {
            gesture.collect { state.seekTo(it.progress / 2, app.screens.dropLast(1)) }
            app.closeScreen()
        } catch (e: CancellationException) {
            scope.launch { state.animateTo(app.screens) }
            throw e
        }
    }
    rememberTransition(state, label = "screens").AnimatedContent(
        transitionSpec = { if (targetState.size > initialState.size) opening() else closing() },
        contentKey = { it.lastOrNull() },
    ) { screens ->
        val screen = screens.lastOrNull()
        if (screen == null) Box(Modifier.fillMaxSize())
        else saved.SaveableStateProvider(screen) { ScreenContent(app, screen) }
    }
}

private fun AnimatedContentTransitionScope<List<Screen>>.opening() = ContentTransform(
    slideInHorizontally { it / 3 } + fadeIn(),
    slideOutHorizontally { -it / 8 } + fadeOut(),
    targetContentZIndex = targetState.size.toFloat(),
)

private fun AnimatedContentTransitionScope<List<Screen>>.closing() = ContentTransform(
    scaleIn(initialScale = 0.96f) + fadeIn(),
    scaleOut(targetScale = 0.9f) + slideOutHorizontally { it / 3 } + fadeOut(),
    targetContentZIndex = targetState.size.toFloat(),
)

@Composable
private fun ScreenContent(app: AppState, screen: Screen) {
    val hilal = app.hilal
    val back = app::closeScreen
    val openPage = { url: String -> app.open(url, Target.NewTab) }
    when (screen) {
        Screen.History -> HistoryScreen(hilal.database.history(), back, app::open)
        Screen.Bookmarks -> BookmarksScreen(hilal, back, app::open)
        Screen.Downloads -> DownloadsScreen(hilal.downloads, back)
        Screen.Addons -> AddonsScreen(hilal.addons, back, openPage)
        Screen.Settings -> SettingsScreen(hilal, back, app::open)
        Screen.Search -> SearchScreen(hilal, back)
        Screen.Shortcuts -> ShortcutsScreen(hilal.settings, back)
        Screen.About -> AboutScreen(back, { app.open(Screen.Licenses) }, openPage)
        Screen.Licenses -> LicensesScreen(back, openPage)
    }
}
