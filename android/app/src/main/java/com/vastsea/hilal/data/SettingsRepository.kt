package com.vastsea.hilal.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.Immutable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class ThemeMode { System, Light, Dark }

enum class UiStyle { Material, LiquidGlass }

enum class PrivacyProfile { Balanced, Strict, Maximum }

@Immutable
data class Settings(
    val searchEngine: String = "DuckDuckGo",
    val searchSuggestions: Boolean = true,
    val themeMode: ThemeMode = ThemeMode.System,
    val uiStyle: UiStyle = UiStyle.Material,
    val dynamicColor: Boolean = true,
    val darkWebsites: Boolean = false,
    val haptics: Boolean = true,
    val privacyProfile: PrivacyProfile = PrivacyProfile.Balanced,
    val biometricPrivateTabs: Boolean = false,
    val telemetry: Boolean = true,
    val liveUpdates: Boolean = true,
    val trackingProtectionExceptions: Set<String> = emptySet(),
)

/**
 * App settings, kept in the same SharedPreferences file and keys as Hilal 1.x so upgrades keep
 * the user's search engine, website theme and telemetry choice.
 */
class SettingsRepository(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("hilal_app_prefs", Context.MODE_PRIVATE)
    private val _settings = MutableStateFlow(read())
    val settings: StateFlow<Settings> = _settings.asStateFlow()
    val current: Settings get() = _settings.value

    fun update(transform: (Settings) -> Settings) {
        val next = transform(_settings.value)
        prefs.edit()
            .putString(KEY_SEARCH_ENGINE, next.searchEngine)
            .putBoolean(KEY_SUGGESTIONS, next.searchSuggestions)
            .putInt(KEY_THEME, next.themeMode.ordinal)
            .putInt(KEY_UI_STYLE, next.uiStyle.ordinal)
            .putBoolean(KEY_DYNAMIC_COLOR, next.dynamicColor)
            .putBoolean(KEY_DARK_WEBSITES, next.darkWebsites)
            .putBoolean(KEY_HAPTICS, next.haptics)
            .putInt(KEY_PRIVACY_PROFILE, next.privacyProfile.ordinal)
            .putBoolean(KEY_BIOMETRIC_PRIVATE, next.biometricPrivateTabs)
            .putBoolean(KEY_TELEMETRY, next.telemetry)
            .putBoolean(KEY_LIVE_UPDATES, next.liveUpdates)
            .putStringSet(KEY_ETP_EXCEPTIONS, next.trackingProtectionExceptions)
            .apply()
        _settings.value = next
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

    private fun read() = Settings(
        searchEngine = prefs.getString(KEY_SEARCH_ENGINE, null) ?: "DuckDuckGo",
        searchSuggestions = prefs.getBoolean(KEY_SUGGESTIONS, true),
        themeMode = ThemeMode.entries.getOrElse(prefs.getInt(KEY_THEME, 0)) { ThemeMode.System },
        uiStyle = UiStyle.entries.getOrElse(prefs.getInt(KEY_UI_STYLE, 0)) { UiStyle.Material },
        dynamicColor = prefs.getBoolean(KEY_DYNAMIC_COLOR, true),
        darkWebsites = prefs.getBoolean(KEY_DARK_WEBSITES, false),
        haptics = prefs.getBoolean(KEY_HAPTICS, true),
        privacyProfile = PrivacyProfile.entries.getOrElse(prefs.getInt(KEY_PRIVACY_PROFILE, 0)) { PrivacyProfile.Balanced },
        biometricPrivateTabs = prefs.getBoolean(KEY_BIOMETRIC_PRIVATE, false),
        telemetry = prefs.getBoolean(KEY_TELEMETRY, true),
        liveUpdates = prefs.getBoolean(KEY_LIVE_UPDATES, true),
        trackingProtectionExceptions = prefs.getStringSet(KEY_ETP_EXCEPTIONS, null)
            ?.mapNotNull(::normalizeExceptionHost)
            ?.toSet()
            .orEmpty(),
    )

    companion object {
        private const val KEY_SEARCH_ENGINE = "default_search_engine"
        private const val KEY_SUGGESTIONS = "search_suggestions"
        private const val KEY_THEME = "theme_mode"
        private const val KEY_UI_STYLE = "ui_style"
        private const val KEY_DYNAMIC_COLOR = "dynamic_color"
        private const val KEY_DARK_WEBSITES = "dark_websites"
        private const val KEY_HAPTICS = "haptics"
        private const val KEY_PRIVACY_PROFILE = "privacy_profile"
        private const val KEY_BIOMETRIC_PRIVATE = "biometric_private_tabs"
        private const val KEY_TELEMETRY = "anonymous_telemetry_enabled"
        private const val KEY_LIVE_UPDATES = "live_updates"
        private const val KEY_ETP_EXCEPTIONS = "etp_exceptions"

        internal fun normalizeExceptionHost(raw: String?): String? =
            raw?.trim()?.lowercase()?.removePrefix("www.")?.takeIf { it.isNotEmpty() }
    }
}
