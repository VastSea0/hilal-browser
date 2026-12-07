package com.vastsea.hilal.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.Immutable
import com.vastsea.hilal.browser.KeyboardShortcuts
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.Bangs
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.SearchEngines
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class ThemeMode { System, Light, Dark }

enum class UiStyle { Material, LiquidGlass }

enum class PrivacyProfile { Balanced, Strict, Maximum }

enum class AccentMode { Workspace, Global, Wallpaper, FollowSite }

enum class AutoBoostMode { Off, Compatible, All }

enum class AddressBarPosition { Bottom, Top }

enum class WideTabLayout { Sidebar, TopStrip, Both }

enum class AppLanguage(val tag: String) {
    System(""),
    English("en"),
    Turkish("tr");

    companion object {
        fun fromTag(raw: String?): AppLanguage = when (raw?.trim()?.lowercase()?.substringBefore('-')) {
            "en" -> English
            "tr" -> Turkish
            else -> System
        }
    }
}

@Immutable
data class Settings(
    val searchEngine: String = "DuckDuckGo",
    val searchSuggestions: Boolean = false,
    val themeMode: ThemeMode = ThemeMode.System,
    val uiStyle: UiStyle = UiStyle.Material,
    val accentMode: AccentMode = AccentMode.Workspace,
    val globalAccentArgb: Long = DEFAULT_GLOBAL_ACCENT_ARGB,
    val dynamicColor: Boolean = false,
    val darkWebsites: Boolean = false,
    val haptics: Boolean = true,
    val privacyProfile: PrivacyProfile = PrivacyProfile.Balanced,
    val biometricPrivateTabs: Boolean = false,
    val liveUpdates: Boolean = false,
    val autoBoostMode: AutoBoostMode = AutoBoostMode.Off,
    val autoBoostDarken: Boolean = true,
    val autoBoostExcludedHosts: Set<String> = emptySet(),
    val dissolveOnZap: Boolean = true,
    val sharePinnedTabs: Boolean = true,
    val shareTabFolders: Boolean = false,
    val showWorkspaceInBar: Boolean = true,
    val addressBarPosition: AddressBarPosition = AddressBarPosition.Bottom,
    val compactMode: Boolean = false,
    val wideTabLayout: WideTabLayout = WideTabLayout.Sidebar,
    val appLanguage: AppLanguage = AppLanguage.System,
    val welcomeCompleted: Boolean = false,
    val keyboardShortcuts: Map<String, String> = emptyMap(),
    val trackingProtectionExceptions: Set<String> = emptySet(),
    val customSearchEngines: List<SearchEngine> = emptyList(),
    val customBangs: List<Bang> = emptyList(),
) {
    companion object {
        const val DEFAULT_GLOBAL_ACCENT_ARGB = 0xFFAF51F5L
    }
}

/**
 * App settings, kept in the same SharedPreferences file and keys as Hilal 1.x so upgrades keep
 * the user's search engine and website theme while purging legacy reporting keys on first launch.
 */
class SettingsRepository(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("hilal_app_prefs", Context.MODE_PRIVATE)
    private val _settings: MutableStateFlow<Settings>

    init {
        purgeLegacyPrefs(prefs)
        _settings = MutableStateFlow(read().also(::syncSearchRegistries))
    }

    val settings: StateFlow<Settings> = _settings.asStateFlow()
    val current: Settings get() = _settings.value

    fun update(transform: (Settings) -> Settings) {
        val rawNext = transform(_settings.value)
        val next = rawNext.copy(
            dynamicColor = rawNext.accentMode == AccentMode.Wallpaper,
            autoBoostExcludedHosts = rawNext.autoBoostExcludedHosts.mapNotNull(::normalizeExceptionHost).toSet(),
        )
        syncSearchRegistries(next)
        prefs.edit()
            .putString(KEY_SEARCH_ENGINE, next.searchEngine)
            .putBoolean(KEY_SUGGESTIONS, next.searchSuggestions)
            .putInt(KEY_THEME, next.themeMode.ordinal)
            .putInt(KEY_UI_STYLE, next.uiStyle.ordinal)
            .putInt(KEY_ACCENT_MODE, next.accentMode.ordinal)
            .putLong(KEY_GLOBAL_ACCENT, next.globalAccentArgb)
            .putBoolean(KEY_DYNAMIC_COLOR, next.dynamicColor)
            .putBoolean(KEY_DARK_WEBSITES, next.darkWebsites)
            .putBoolean(KEY_HAPTICS, next.haptics)
            .putInt(KEY_PRIVACY_PROFILE, next.privacyProfile.ordinal)
            .putBoolean(KEY_BIOMETRIC_PRIVATE, next.biometricPrivateTabs)
            .putBoolean(KEY_LIVE_UPDATES, next.liveUpdates)
            .putInt(KEY_AUTO_BOOST_MODE, next.autoBoostMode.ordinal)
            .putBoolean(KEY_AUTO_BOOST_DARKEN, next.autoBoostDarken)
            .putStringSet(KEY_AUTO_BOOST_EXCLUDED, next.autoBoostExcludedHosts)
            .putBoolean(KEY_DISSOLVE_ON_ZAP, next.dissolveOnZap)
            .putBoolean(KEY_SHARE_PINNED_TABS, next.sharePinnedTabs)
            .putBoolean(KEY_SHARE_TAB_FOLDERS, next.shareTabFolders)
            .putBoolean(KEY_SHOW_WORKSPACE_IN_BAR, next.showWorkspaceInBar)
            .putInt(KEY_BAR_POSITION, next.addressBarPosition.ordinal)
            .putBoolean(KEY_COMPACT_MODE, next.compactMode)
            .putInt(KEY_WIDE_TAB_LAYOUT, next.wideTabLayout.ordinal)
            .putString(KEY_APP_LANGUAGE, next.appLanguage.tag)
            .putBoolean(KEY_WELCOME_COMPLETED, next.welcomeCompleted)
            .putString(KEY_KEYBOARD_SHORTCUTS, KeyboardShortcuts.encodeOverrides(next.keyboardShortcuts))
            .putStringSet(KEY_ETP_EXCEPTIONS, next.trackingProtectionExceptions)
            .putString(KEY_CUSTOM_ENGINES, encodeCustomEngines(next.customSearchEngines))
            .putString(KEY_CUSTOM_BANGS, encodeCustomBangs(next.customBangs))
            .apply()
        _settings.value = next
    }

    private fun syncSearchRegistries(settings: Settings) {
        SearchEngines.custom = settings.customSearchEngines
        Bangs.custom = settings.customBangs
    }

    fun isTrackingProtectionEnabledForHost(host: String?): Boolean {
        val normalized = normalizeExceptionHost(host) ?: return true
        return normalized !in _settings.value.trackingProtectionExceptions
    }

    fun setTrackingProtectionForHost(host: String, enabled: Boolean) {
        val normalized = normalizeExceptionHost(host) ?: return
        update { cur ->
            val updated = if (enabled) {
                cur.trackingProtectionExceptions - normalized
            } else {
                cur.trackingProtectionExceptions + normalized
            }
            cur.copy(trackingProtectionExceptions = updated)
        }
    }

    fun isAutoBoostExcluded(host: String?): Boolean {
        val normalized = normalizeExceptionHost(host) ?: return false
        return normalized in _settings.value.autoBoostExcludedHosts
    }

    fun setAutoBoostExcluded(host: String, excluded: Boolean) {
        val normalized = normalizeExceptionHost(host) ?: return
        update { cur ->
            val updated = if (excluded) cur.autoBoostExcludedHosts + normalized
            else cur.autoBoostExcludedHosts - normalized
            cur.copy(autoBoostExcludedHosts = updated)
        }
    }

    private fun read(): Settings {
        val accentMode = if (prefs.contains(KEY_ACCENT_MODE)) {
            AccentMode.entries.getOrElse(prefs.getInt(KEY_ACCENT_MODE, 0)) { AccentMode.Workspace }
        } else {
            AccentMode.Workspace
        }
        return Settings(
            searchEngine = prefs.getString(KEY_SEARCH_ENGINE, null) ?: "DuckDuckGo",
            searchSuggestions = prefs.getBoolean(KEY_SUGGESTIONS, false),
            themeMode = ThemeMode.entries.getOrElse(prefs.getInt(KEY_THEME, 0)) { ThemeMode.System },
            uiStyle = UiStyle.entries.getOrElse(prefs.getInt(KEY_UI_STYLE, 0)) { UiStyle.Material },
            accentMode = accentMode,
            globalAccentArgb = prefs.getLong(KEY_GLOBAL_ACCENT, Settings.DEFAULT_GLOBAL_ACCENT_ARGB),
            dynamicColor = accentMode == AccentMode.Wallpaper,
            darkWebsites = prefs.getBoolean(KEY_DARK_WEBSITES, false),
            haptics = prefs.getBoolean(KEY_HAPTICS, true),
            privacyProfile = PrivacyProfile.entries.getOrElse(prefs.getInt(KEY_PRIVACY_PROFILE, 0)) { PrivacyProfile.Balanced },
            biometricPrivateTabs = prefs.getBoolean(KEY_BIOMETRIC_PRIVATE, false),
            liveUpdates = prefs.getBoolean(KEY_LIVE_UPDATES, false),
            autoBoostMode = AutoBoostMode.entries.getOrElse(prefs.getInt(KEY_AUTO_BOOST_MODE, 0)) { AutoBoostMode.Off },
            autoBoostDarken = prefs.getBoolean(KEY_AUTO_BOOST_DARKEN, true),
            autoBoostExcludedHosts = prefs.getStringSet(KEY_AUTO_BOOST_EXCLUDED, null)
                ?.mapNotNull(::normalizeExceptionHost)
                ?.toSet()
                .orEmpty(),
            dissolveOnZap = prefs.getBoolean(KEY_DISSOLVE_ON_ZAP, true),
            sharePinnedTabs = prefs.getBoolean(KEY_SHARE_PINNED_TABS, true),
            shareTabFolders = prefs.getBoolean(KEY_SHARE_TAB_FOLDERS, false),
            showWorkspaceInBar = prefs.getBoolean(KEY_SHOW_WORKSPACE_IN_BAR, true),
            addressBarPosition = AddressBarPosition.entries.getOrElse(prefs.getInt(KEY_BAR_POSITION, 0)) { AddressBarPosition.Bottom },
            compactMode = prefs.getBoolean(KEY_COMPACT_MODE, false),
            wideTabLayout = WideTabLayout.entries.getOrElse(prefs.getInt(KEY_WIDE_TAB_LAYOUT, 0)) { WideTabLayout.Sidebar },
            appLanguage = AppLanguage.fromTag(prefs.getString(KEY_APP_LANGUAGE, null)),
            welcomeCompleted = prefs.getBoolean(KEY_WELCOME_COMPLETED, false),
            keyboardShortcuts = KeyboardShortcuts.decodeOverrides(prefs.getString(KEY_KEYBOARD_SHORTCUTS, null)),
            trackingProtectionExceptions = prefs.getStringSet(KEY_ETP_EXCEPTIONS, null)
                ?.mapNotNull(::normalizeExceptionHost)
                ?.toSet()
                .orEmpty(),
            customSearchEngines = decodeCustomEngines(prefs.getString(KEY_CUSTOM_ENGINES, null)),
            customBangs = decodeCustomBangs(prefs.getString(KEY_CUSTOM_BANGS, null)),
        )
    }

    companion object {
        private const val KEY_SEARCH_ENGINE = "default_search_engine"
        private const val KEY_SUGGESTIONS = "search_suggestions"
        private const val KEY_THEME = "theme_mode"
        private const val KEY_UI_STYLE = "ui_style"
        private const val KEY_ACCENT_MODE = "accent_mode"
        private const val KEY_GLOBAL_ACCENT = "global_accent_argb"
        private const val KEY_DYNAMIC_COLOR = "dynamic_color"
        private const val KEY_DARK_WEBSITES = "dark_websites"
        private const val KEY_HAPTICS = "haptics"
        private const val KEY_PRIVACY_PROFILE = "privacy_profile"
        private const val KEY_BIOMETRIC_PRIVATE = "biometric_private_tabs"
        private const val KEY_LIVE_UPDATES = "live_updates"
        private const val KEY_AUTO_BOOST_MODE = "auto_boost_mode"
        private const val KEY_AUTO_BOOST_DARKEN = "auto_boost_darken"
        private const val KEY_AUTO_BOOST_EXCLUDED = "auto_boost_excluded_hosts"
        private const val KEY_DISSOLVE_ON_ZAP = "boost_dissolve_on_zap"
        private const val KEY_SHARE_PINNED_TABS = "share_pinned_tabs"
        private const val KEY_SHARE_TAB_FOLDERS = "share_tab_folders"
        private const val KEY_SHOW_WORKSPACE_IN_BAR = "show_workspace_in_bar"
        private const val KEY_BAR_POSITION = "address_bar_position"
        private const val KEY_COMPACT_MODE = "compact_mode"
        private const val KEY_WIDE_TAB_LAYOUT = "wide_tab_layout"
        private const val KEY_APP_LANGUAGE = "app_language"
        private const val KEY_WELCOME_COMPLETED = "welcome_completed"
        private const val KEY_KEYBOARD_SHORTCUTS = "keyboard_shortcuts_v1"
        private const val KEY_ETP_EXCEPTIONS = "etp_exceptions"
        private const val KEY_CUSTOM_ENGINES = "custom_search_engines_json"
        private const val KEY_CUSTOM_BANGS = "custom_bangs_json"
        private const val LEGACY_PING_PREFIX = "telemetry_"
        private val LEGACY_OPT_IN_KEY = listOf("anonymous", "telemetry", "enabled").joinToString("_")

        fun readSavedLanguage(context: Context): AppLanguage {
            val prefs = context.getSharedPreferences("hilal_app_prefs", Context.MODE_PRIVATE)
            return AppLanguage.fromTag(prefs.getString(KEY_APP_LANGUAGE, null))
        }

        internal fun keysToPurgeOnUpgrade(keys: Set<String>): Set<String> =
            keys.filterTo(LinkedHashSet()) { key ->
                key.startsWith(LEGACY_PING_PREFIX) || key == LEGACY_OPT_IN_KEY
            }

        internal fun purgeLegacyPrefs(prefs: SharedPreferences): Int {
            val staleKeys = keysToPurgeOnUpgrade(prefs.all.keys)
            if (staleKeys.isEmpty()) return 0
            val editor = prefs.edit()
            staleKeys.forEach(editor::remove)
            editor.apply()
            return staleKeys.size
        }

        internal fun normalizeExceptionHost(raw: String?): String? =
            raw?.trim()?.lowercase()?.removePrefix("www.")?.takeIf { it.isNotEmpty() }

        internal fun encodeCustomEngines(engines: List<SearchEngine>): String =
            engines.joinToString("\n") { engine ->
                listOf(
                    escapeField(engine.name),
                    escapeField(engine.searchUrl),
                    escapeField(engine.suggestUrl.orEmpty()),
                ).joinToString("\t")
            }

        internal fun decodeCustomEngines(raw: String?): List<SearchEngine> {
            if (raw.isNullOrBlank()) return emptyList()
            return raw.lineSequence().mapNotNull { line ->
                if (line.isBlank()) return@mapNotNull null
                val parts = line.split('\t')
                if (parts.size < 2) return@mapNotNull null
                val name = unescapeField(parts[0]).trim().takeIf { it.isNotEmpty() } ?: return@mapNotNull null
                val searchUrl = unescapeField(parts[1]).trim().takeIf(SearchEngines::isValidTemplate) ?: return@mapNotNull null
                val suggestUrl = parts.getOrNull(2)?.let(::unescapeField)?.trim()?.takeIf(SearchEngines::isValidTemplate)
                SearchEngine(name, searchUrl, suggestUrl)
            }.toList()
        }

        internal fun encodeCustomBangs(bangs: List<Bang>): String =
            bangs.joinToString("\n") { bang ->
                val defaultHome = Bang.deriveHomeUrl(bang.urlTemplate)
                if (bang.homeUrl == defaultHome) {
                    listOf(
                        escapeField(bang.trigger),
                        escapeField(bang.name),
                        escapeField(bang.urlTemplate),
                    ).joinToString("\t")
                } else {
                    listOf(
                        escapeField(bang.trigger),
                        escapeField(bang.name),
                        escapeField(bang.urlTemplate),
                        escapeField(bang.homeUrl),
                    ).joinToString("\t")
                }
            }

        internal fun decodeCustomBangs(raw: String?): List<Bang> {
            if (raw.isNullOrBlank()) return emptyList()
            return raw.lineSequence().mapNotNull { line ->
                if (line.isBlank()) return@mapNotNull null
                val parts = line.split('\t')
                if (parts.size < 3) return@mapNotNull null
                val trigger = Bangs.normalizeTrigger(unescapeField(parts[0])) ?: return@mapNotNull null
                val name = unescapeField(parts[1]).trim().ifEmpty { trigger }
                val url = unescapeField(parts[2]).trim().takeIf(SearchEngines::isValidTemplate) ?: return@mapNotNull null
                val customHome = parts.getOrNull(3)?.let(::unescapeField)?.trim()
                    ?.takeIf { it.startsWith("https://", true) || it.startsWith("http://", true) }
                if (customHome != null) Bang(trigger, name, url, customHome) else Bang(trigger, name, url)
            }.toList()
        }

        private fun escapeField(value: String): String = buildString(value.length) {
            for (ch in value) {
                when (ch) {
                    '\\' -> append("\\\\")
                    '\t' -> append("\\t")
                    '\n' -> append("\\n")
                    '\r' -> append("\\r")
                    else -> append(ch)
                }
            }
        }

        private fun unescapeField(value: String): String = buildString(value.length) {
            var i = 0
            while (i < value.length) {
                val ch = value[i]
                if (ch == '\\' && i + 1 < value.length) {
                    when (val next = value[i + 1]) {
                        '\\' -> append('\\')
                        't' -> append('\t')
                        'n' -> append('\n')
                        'r' -> append('\r')
                        else -> append(next)
                    }
                    i += 2
                } else {
                    append(ch)
                    i++
                }
            }
        }
    }
}
