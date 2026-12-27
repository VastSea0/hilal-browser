package com.vastsea.hilal.data

import com.vastsea.hilal.FakePreferences
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.ownBang
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test

class SettingsTest {
    @Test
    fun `what goes to the network without being asked is off`() {
        val settings = Settings(FakePreferences())
        assertFalse(settings.searchSuggestions)
        assertFalse(settings.liveUpdates)
        assertEquals(AutoBoostMode.Off, settings.autoBoostMode)
    }

    @Test
    fun `settings are kept`() {
        val prefs = FakePreferences()
        Settings(prefs).apply {
            language = Language.Turkish
            themeMode = ThemeMode.Dark
            trackersAllowedOn = trackersAllowedOn.with("a.org", true).with("b.org", true).with("a.org", false)
            ownEngines = listOf(SearchEngine("Mine", "https://a.org/?q=%s"))
            ownBangs = listOf(ownBang("mine", "Mine", "https://a.org/?q=%s"))
        }
        val settings = Settings(prefs)
        assertEquals(Language.Turkish, settings.language)
        assertEquals(ThemeMode.Dark, settings.themeMode)
        assertEquals(setOf("b.org"), settings.trackersAllowedOn)
        assertEquals(listOf(SearchEngine("Mine", "https://a.org/?q=%s")), settings.ownEngines)
        assertEquals("https://a.org", settings.ownBangs.single().home)
    }

    @Test
    fun `settings of 2_3 still count`() {
        val prefs = FakePreferences(
            "telemetry_installation_id" to "123e4567",
            "anonymous_telemetry_enabled" to true,
            "privacy_profile" to 1,
            "wide_tab_layout" to 2,
            "app_language" to "tr",
        )
        val settings = Settings(prefs)
        assertEquals(ProtectionLevel.Strict, settings.protectionLevel)
        // There used to be a third choice.
        assertEquals(WideTabs.Sidebar, settings.wideTabs)
        assertEquals(Language.Turkish, settings.language)
        assertEquals(setOf("privacy_profile", "wide_tab_layout", "app_language"), prefs.all.keys)
    }
}
