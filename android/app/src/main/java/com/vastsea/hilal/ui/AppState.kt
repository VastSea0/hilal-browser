package com.vastsea.hilal.ui

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivity
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Shortcut
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabFolder
import com.vastsea.hilal.browser.Workspace
import com.vastsea.hilal.browser.isWebsite
import com.vastsea.hilal.security.hasScreenLock
import com.vastsea.hilal.security.unlockPrivateTabs
import com.vastsea.hilal.ui.browser.PageView
import java.net.URISyntaxException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

/** What can lie above the page. */
enum class Panel { Address, Overview, Menu, AddressMenu, Find, NewTab, SiteInfo, Boost, Colors }

/** A form for the name and the look of something. */
sealed interface Editor {
    /** Without a [workspace] it makes a new one. */
    data class ForWorkspace(val workspace: Workspace?) : Editor

    /** Without a [folder] it makes a new one, and puts [tab] into it. */
    data class ForFolder(val folder: TabFolder?, val tab: Tab? = null) : Editor
}

/** What is on the screen, and the steps that the bars, the menus and the keyboard share. */
@Stable
class AppState(
    val hilal: HilalApplication,
    private val activity: ComponentActivity,
    private val scope: CoroutineScope,
    screens: MutableState<List<Screen>>,
) {
    private val tabs = hilal.tabs
    private val settings = hilal.settings

    /** What lies above the browser, the last one on top. */
    var screens by screens
    var panel by mutableStateOf<Panel?>(null)
    var editor by mutableStateOf<Editor?>(null)

    val messages = SnackbarHostState()
    val pageViews = mutableSetOf<PageView>()

    val showsWorkspaces: Boolean get() = tabs.workspaces.size > 1 || hilal.live.content.flags["workspaces"] != false

    fun closePanel() {
        panel = null
    }

    fun open(screen: Screen) {
        screens += screen
    }

    fun closeScreen() {
        screens = screens.dropLast(1)
    }

    /** Closes everything above the page. */
    fun showPage() {
        screens = emptyList()
        panel = null
        editor = null
    }

    fun say(message: Int) {
        scope.launch { say(activity.getString(message)) }
    }

    /** Shows [text] in place of the last message. True if the user takes the [action] that comes with it. */
    suspend fun say(text: String, action: Int? = null): Boolean {
        messages.currentSnackbarData?.dismiss()
        val duration = if (action == null) SnackbarDuration.Short else SnackbarDuration.Long
        return messages.showSnackbar(text, action?.let(activity::getString), duration = duration) == SnackbarResult.ActionPerformed
    }

    // Private tabs

    /** Whether private tabs have to be unlocked before they can be seen. */
    val isLocked: Boolean get() = settings.lockPrivateTabs && !hilal.privateTabsUnlocked && activity.hasScreenLock

    fun unlock(next: () -> Unit = {}) {
        scope.launch { if (!isLocked || activity.unlockPrivateTabs()) next() }
    }

    // Tabs and pages

    fun newTab(url: String = "", isPrivate: Boolean = false) {
        if (isPrivate && isLocked) return unlock { newTab(url, isPrivate) }
        showPage()
        tabs.newTab(url, isPrivate)
    }

    fun open(url: String, target: Target = Target.ActiveTab) {
        val tab = tabs.active
        if (tab == null || target != Target.ActiveTab) return newTab(url, target == Target.PrivateTab)
        showPage()
        tabs.load(tab, url)
    }

    /** Selects the tab before or after the one on the screen, and goes around at the end. */
    private fun switchTab(step: Int) =
        tabs.select(tabs.neighbor(step) ?: if (step > 0) tabs.siblings.first() else tabs.siblings.last())

    fun reload() {
        val tab = tabs.active ?: return
        if (tab.error != null) tabs.retry(tab) else tab.session.reload()
    }

    fun showOverview() {
        takePictures()
        panel = Panel.Overview
    }

    /** Lists and gestures show the pages on the screen as they are now. */
    fun takePictures() {
        scope.launch { pageViews.forEach { it.takePicture() } }
    }

    fun toggleSplitView() = if (tabs.second != null) tabs.endSplit() else tabs.splitWithNewTab()

    fun toggleCompactMode() {
        settings.compactMode = !settings.compactMode
    }

    fun copy(link: String) {
        activity.getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText(link, link))
        // Newer versions of Android show themselves what was copied.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) say(R.string.link_copied)
    }

    fun share(text: String) {
        val intent = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
        start(Intent.createChooser(intent, null))
    }

    /** Hands [intent] to another app. False if there is none for it. */
    fun start(intent: Intent): Boolean = try {
        activity.startActivity(intent)
        true
    } catch (_: ActivityNotFoundException) {
        false
    }

    /** Opens a link such as "mailto:" in the app that it belongs to. */
    fun openApp(uri: Uri) {
        if (uri.scheme != "intent") {
            if (!start(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))) say(R.string.no_app)
            return
        }
        val intent = try {
            Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME)
        } catch (_: URISyntaxException) {
            return say(R.string.no_app)
        }
        // A page may only open what the other app offers to all pages.
        intent.addCategory(Intent.CATEGORY_BROWSABLE)
        intent.component = null
        intent.selector = null
        if (start(intent)) return
        val page = intent.getStringExtra("browser_fallback_url")
        if (page != null && isWebsite(page)) open(page) else say(R.string.no_app)
    }

    fun run(shortcut: Shortcut) {
        val tab = tabs.active ?: return
        if (shortcut == Shortcut.Back && screens.isNotEmpty()) return closeScreen()
        screens = emptyList()
        when (shortcut) {
            Shortcut.NewTab -> newTab()
            Shortcut.CloseTab -> tabs.close(tab)
            Shortcut.UndoCloseTab -> tabs.undoClose()
            Shortcut.NewPrivateTab -> newTab(isPrivate = true)
            Shortcut.NextTab -> switchTab(1)
            Shortcut.PreviousTab -> switchTab(-1)
            Shortcut.AddressBar -> panel = Panel.Address
            Shortcut.Back -> tab.session.goBack()
            Shortcut.Forward -> tab.session.goForward()
            Shortcut.Reload -> reload()
            Shortcut.Find -> panel = Panel.Find
            Shortcut.NewWorkspace -> editor = Editor.ForWorkspace(null)
            Shortcut.NextWorkspace -> tabs.switchWorkspace(1)
            Shortcut.PreviousWorkspace -> tabs.switchWorkspace(-1)
            Shortcut.CompactMode -> toggleCompactMode()
            Shortcut.SplitView -> toggleSplitView()
            Shortcut.Boosts -> if (tab.isWebsite) panel = Panel.Boost
            Shortcut.Bookmarks -> open(Screen.Bookmarks)
            Shortcut.History -> open(Screen.History)
            Shortcut.Settings -> open(Screen.Settings)
        }
    }
}

@Composable
fun rememberAppState(hilal: HilalApplication): AppState {
    val activity = LocalActivity.current as ComponentActivity
    val scope = rememberCoroutineScope()
    val screens = rememberSaveable { mutableStateOf(emptyList<Screen>()) }
    return remember(activity) { AppState(hilal, activity, scope, screens) }
}
