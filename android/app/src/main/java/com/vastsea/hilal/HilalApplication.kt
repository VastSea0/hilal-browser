package com.vastsea.hilal

import android.app.Application
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.vastsea.hilal.addons.AddonController
import com.vastsea.hilal.browser.Shortcut
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.BoostStore
import com.vastsea.hilal.data.HilalDatabase
import com.vastsea.hilal.data.NewTab
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.gecko.createRuntime
import com.vastsea.hilal.live.LiveExtension
import com.vastsea.hilal.live.LiveUpdates
import com.vastsea.hilal.search.Search
import com.vastsea.hilal.search.Suggestions
import com.vastsea.hilal.ui.theme.Appearance
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.launch
import java.io.File

/**
 * Holds what lives as long as the process. Gecko's own processes run this class too, so everything
 * is made only when it is first used.
 */
class HilalApplication : Application() {
    val scope by lazy { CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate) }

    val settings by lazy { Settings(preferences("hilal_app_prefs")) }
    val newTab by lazy { NewTab(preferences("hilal_newtab_prefs"), File(filesDir, "newtab_wallpaper.jpg")) }
    val boosts by lazy { BoostStore(preferences("hilal_boosts_prefs")) }
    val live by lazy { LiveUpdates(preferences("hilal_live_updates"), File(filesDir, "live-updates.json"), settings) }
    val database by lazy { HilalDatabase.create(this) }
    val downloads by lazy { DownloadController(this, database.downloads()) }

    private val runtime by lazy { createRuntime(this, settings, scope) }
    val tabs: TabStore by lazy {
        TabStore(this, runtime, scope, settings, database.history(), downloads).apply {
            onSession = {
                addons.attach(it)
                liveExtension.attach(it)
            }
            installAddon = { url -> scope.launch { addons.install(url) } }
        }
    }
    val addons by lazy { AddonController(this, runtime, scope, tabs, preferences("hilal_addons")) }
    val appearance by lazy { Appearance(this, settings, tabs, boosts) }
    val liveExtension by lazy { LiveExtension(runtime, scope, tabs, settings, boosts, appearance, live) }

    val search by lazy { Search(settings, live) }
    val suggestions by lazy { Suggestions(tabs, database, search) }

    /** The shortcuts that were pressed. */
    val shortcuts = Channel<Shortcut>(Channel.BUFFERED)

    /** Until the app is left. */
    var privateTabsUnlocked by mutableStateOf(false)

    /** What has to be done once before the first page can be shown. */
    val start by lazy {
        scope.launch {
            downloads.failInterrupted()
            tabs.restore()
            addons.start()
            liveExtension.start()
            live.start(scope)
        }
    }

    private fun preferences(name: String) = getSharedPreferences(name, MODE_PRIVATE)
}

val Context.hilal: HilalApplication get() = applicationContext as HilalApplication
