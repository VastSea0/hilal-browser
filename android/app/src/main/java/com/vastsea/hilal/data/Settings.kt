package com.vastsea.hilal.data

import android.content.SharedPreferences
import com.vastsea.hilal.browser.decodeShortcuts
import com.vastsea.hilal.browser.encodeShortcuts
import com.vastsea.hilal.search.decodeBangs
import com.vastsea.hilal.search.decodeEngines
import com.vastsea.hilal.search.encodeBangs
import com.vastsea.hilal.search.encodeEngines

enum class ThemeMode { System, Light, Dark }

enum class UiStyle { Material, Glass }

enum class ProtectionLevel { Balanced, Strict, Maximum }

/** Where the accent color comes from. */
enum class AccentMode { Workspace, Own, Wallpaper, Site }

/** Boosts for sites without one of their own; [Compatible] leaves dark pages alone. */
enum class AutoBoostMode { Off, Compatible, All }

enum class AddressBarPosition { Bottom, Top }

/** Where wide screens show the tabs. */
enum class WideTabs { Sidebar, Strip }

enum class Language(val tag: String) {
    System(""),
    English("en"),
    Turkish("tr");

    /** What sites are told; null follows the system. */
    val pageLocales: Array<String>?
        get() = when (this) {
            System -> null
            English -> arrayOf("en-US", "en")
            Turkish -> arrayOf("tr-TR", "tr", "en-US")
        }

    companion object {
        fun of(tag: String): Language = entries.find { it.tag == tag.substringBefore('-').lowercase() } ?: System
    }
}

/** The app's settings. The names of the keys date from the first version. */
class Settings(prefs: SharedPreferences) : Preferences(prefs) {
    init {
        // Up to 2.2 the app counted its installations. Nothing of that stays on the phone.
        val counters = prefs.all.keys.filter { it.startsWith("telemetry_") || it == "anonymous_telemetry_enabled" }
        if (counters.isNotEmpty()) prefs.edit().apply { counters.forEach(::remove) }.apply()
    }

    var welcomeDone by boolean("welcome_completed", false)
    var language by text("app_language", Language.Companion::of, Language::tag)

    var themeMode by choice("theme_mode", ThemeMode.System)
    var uiStyle by choice("ui_style", UiStyle.Material)
    var accentMode by choice("accent_mode", AccentMode.Workspace)
    var ownAccent by long("global_accent_argb", 0xFFAF51F5)
    var darkWebsites by boolean("dark_websites", false)
    var haptics by boolean("haptics", true)

    var searchEngine by string("default_search_engine", "DuckDuckGo")
    var searchSuggestions by boolean("search_suggestions", false)
    var ownEngines by text("custom_search_engines_json", ::decodeEngines, ::encodeEngines)
    var ownBangs by text("custom_bangs_json", ::decodeBangs, ::encodeBangs)

    var protectionLevel by choice("privacy_profile", ProtectionLevel.Balanced)
    var trackersAllowedOn by strings("etp_exceptions")
    var lockPrivateTabs by boolean("biometric_private_tabs", false)
    var liveUpdates by boolean("live_updates", false)

    var autoBoostMode by choice("auto_boost_mode", AutoBoostMode.Off)
    var autoBoostDarken by boolean("auto_boost_darken", true)
    var autoBoostExcluded by strings("auto_boost_excluded_hosts")

    var sharePinnedTabs by boolean("share_pinned_tabs", true)
    var shareTabFolders by boolean("share_tab_folders", false)

    var addressBarPosition by choice("address_bar_position", AddressBarPosition.Bottom)
    var showWorkspaceInBar by boolean("show_workspace_in_bar", true)
    var compactMode by boolean("compact_mode", false)
    var wideTabs by choice("wide_tab_layout", WideTabs.Sidebar)
    var shortcuts by text("keyboard_shortcuts_v1", ::decodeShortcuts, ::encodeShortcuts)
}

/** This set of hosts with [host] in it or not. */
fun Set<String>.with(host: String, included: Boolean): Set<String> = if (included) this + host else this - host
