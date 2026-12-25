package com.vastsea.hilal.ui.theme

import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.data.BoostStore
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.browserAccent
import com.vastsea.hilal.search.hostOf

/** Whether the app is dark and which color it has. Boosts can make pages follow both. */
class Appearance(
    private val context: Context,
    private val settings: Settings,
    private val tabs: TabStore,
    private val boosts: BoostStore,
) {
    private var isSystemDark by mutableStateOf(context.resources.configuration.isDark)

    init {
        context.registerComponentCallbacks(object : ComponentCallbacks {
            override fun onConfigurationChanged(newConfig: Configuration) {
                isSystemDark = newConfig.isDark
            }

            @Deprecated("Android no longer calls it")
            override fun onLowMemory() = Unit
        })
    }

    val isDark: Boolean
        get() = when (settings.themeMode) {
            ThemeMode.System -> isSystemDark
            ThemeMode.Light -> false
            ThemeMode.Dark -> true
        }

    private val boostAccent by derivedStateOf {
        tabs.active?.let { boosts.active(hostOf(it.url)) }?.takeIf { isDark || !it.onlyInDark }?.browserAccent
    }

    /** Whether Android's own palette, which goes with the wallpaper, takes the place of [accent]. */
    val usesWallpaper: Boolean
        get() = settings.accentMode == AccentMode.Wallpaper && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && boostAccent == null

    val accent: Color
        get() = boostAccent ?: when (settings.accentMode) {
            AccentMode.Own -> Color(settings.ownAccent)
            AccentMode.Site -> tabs.active?.siteColor
            AccentMode.Wallpaper ->
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) null
                else Color(context.getColor(android.R.color.system_accent1_500))
            AccentMode.Workspace -> null
        } ?: Color(tabs.workspace.color.argb)
}

private val Configuration.isDark get() = uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
