package com.vastsea.hilal.gecko

import android.content.SharedPreferences
import com.vastsea.hilal.data.PrivacyProfile
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.SettingsRepository
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.mozilla.gecko.util.DebugConfig

class ZeroReportingAndConfigTest {

    @get:Rule
    val tempFolder = TemporaryFolder()

    @Test
    fun defaultsKeepSearchSuggestionsAndLiveUpdatesOffUntilOptIn() {
        val defaults = Settings()
        assertFalse(defaults.searchSuggestions)
        assertFalse(defaults.liveUpdates)
    }

    @Test
    fun legacySharedPreferencesCleanupPurgesAllStaleReportingKeysWhileKeepingUserPrefs() {
        val prefs = InMemorySharedPreferences()
        val legacyPrefix = "telemetry_"
        val kInstall = legacyPrefix + "installation_id"
        val kFirstRun = legacyPrefix + "first_run_sent"
        val kLastPing = legacyPrefix + "last_ping_ms"
        val kOptIn = listOf("anonymous", "telemetry", "enabled").joinToString("_")

        prefs.edit()
            .putString(kInstall, "123e4567-e89b-12d3-a456-426614174000")
            .putBoolean(kFirstRun, true)
            .putLong(kLastPing, 1730000000000L)
            .putBoolean(kOptIn, true)
            .putString("default_search_engine", "Brave")
            .putInt("theme_mode", 2)
            .putBoolean("haptics", true)
            .apply()

        val removedCount = SettingsRepository.purgeLegacyPrefs(prefs)
        assertEquals(4, removedCount)
        assertFalse(prefs.contains(kInstall))
        assertFalse(prefs.contains(kFirstRun))
        assertFalse(prefs.contains(kLastPing))
        assertFalse(prefs.contains(kOptIn))

        assertEquals("Brave", prefs.getString("default_search_engine", null))
        assertEquals(2, prefs.getInt("theme_mode", 0))
        assertTrue(prefs.getBoolean("haptics", false))

        assertEquals(0, SettingsRepository.purgeLegacyPrefs(prefs))
    }

    @Test
    fun geckoConfigYamlParsesThroughGeckoDebugConfigAndDisablesAllReportingAndLeaks() {
        val dir = tempFolder.newFolder("gecko-files")
        val configFile = GeckoProvider.writeConfigFile(dir, PrivacyProfile.Balanced)
        assertTrue(configFile.exists())
        assertEquals(GeckoProvider.CONFIG_FILE_NAME, configFile.name)

        // SnakeYAML inside GeckoView switches from java.beans to Android field access
        // when java.runtime.name indicates Android.
        val prevRuntime = System.getProperty("java.runtime.name")
        val parsedConfig = try {
            System.setProperty("java.runtime.name", "Android Runtime")
            DebugConfig.fromFile(configFile)
        } finally {
            if (prevRuntime != null) System.setProperty("java.runtime.name", prevRuntime)
            else System.clearProperty("java.runtime.name")
        }
        val prefsField = DebugConfig::class.java.getDeclaredField("prefs").apply { isAccessible = true }
        @Suppress("UNCHECKED_CAST")
        val prefs = prefsField.get(parsedConfig) as? Map<String, Any>
        assertNotNull(prefs)
        prefs!!

        assertEquals(false, prefs["datareporting.policy.dataSubmissionEnabled"])
        assertEquals(false, prefs["datareporting.healthreport.uploadEnabled"])
        assertEquals(false, prefs["datareporting.usage.uploadEnabled"])

        assertEquals(false, prefs["toolkit.telemetry.unified"])
        assertEquals(false, prefs["toolkit.telemetry.enabled"])
        assertEquals("data:,", prefs["toolkit.telemetry.server"])
        assertEquals(false, prefs["toolkit.telemetry.archive.enabled"])
        assertEquals(false, prefs["toolkit.telemetry.newProfilePing.enabled"])
        assertEquals(false, prefs["toolkit.telemetry.shutdownPingSender.enabled"])
        assertEquals(false, prefs["toolkit.telemetry.updatePing.enabled"])
        assertEquals(false, prefs["toolkit.telemetry.bhrPing.enabled"])
        assertEquals(false, prefs["toolkit.telemetry.firstShutdownPing.enabled"])
        assertEquals(true, prefs["toolkit.telemetry.coverage.opt-out"])
        assertEquals(true, prefs["toolkit.coverage.opt-out"])
        assertEquals("", prefs["toolkit.coverage.endpoint.base"])
        assertEquals(true, prefs["toolkit.telemetry.user_characteristics_ping.opt-out"])
        assertEquals(false, prefs["toolkit.telemetry.user_characteristics_ping.send-once"])

        assertEquals(false, prefs["app.shield.optoutstudies.enabled"])
        assertEquals(false, prefs["app.normandy.enabled"])
        assertEquals(false, prefs["browser.discovery.enabled"])
        assertEquals(false, prefs["extensions.getAddons.cache.enabled"])
        assertEquals(false, prefs["extensions.htmlaboutaddons.recommendations.enabled"])

        assertEquals("", prefs["breakpad.reportURL"])
        assertEquals(false, prefs["browser.tabs.crashReporting.sendReport"])
        assertEquals(false, prefs["browser.crashReports.unsubmittedCheck.autoSubmit2"])

        assertEquals("", prefs["captivedetect.canonicalURL"])
        assertEquals(false, prefs["network.captive-portal-service.enabled"])
        assertEquals(false, prefs["network.connectivity-service.enabled"])

        assertEquals(0, prefs["network.http.speculative-parallel-limit"])
        assertEquals(true, prefs["network.dns.disablePrefetch"])
        assertEquals(true, prefs["network.dns.disablePrefetchFromHTTPS"])
        assertEquals(false, prefs["network.prefetch-next"])

        assertEquals(false, prefs["browser.safebrowsing.downloads.remote.enabled"])
        assertEquals(false, prefs["security.csp.reporting.enabled"])
        assertEquals(false, prefs["pdfjs.enableScripting"])
        assertEquals(false, prefs["browser.ml.enable"])
        assertEquals(false, prefs["browser.ml.chat.enabled"])
        assertEquals(false, prefs["browser.ml.linkPreview.enabled"])
        assertEquals(false, prefs["extensions.pocket.enabled"])
    }

    @Test
    fun proguardRulesKeepSnakeYamlForGeckoConfigParsing() {
        val rules = java.io.File("proguard-rules.pro").takeIf { it.exists() }
            ?: java.io.File("app/proguard-rules.pro")
        assertTrue("Expected proguard-rules.pro to exist", rules.exists())
        val text = rules.readText()
        assertTrue(
            "R8 must keep org.yaml.snakeyaml.** so GeckoView DebugConfig.fromFile() succeeds in release builds",
            text.contains("-keep class org.yaml.snakeyaml.**"),
        )
    }
}

internal class InMemorySharedPreferences : SharedPreferences {
    private val map = LinkedHashMap<String, Any?>()

    override fun getAll(): MutableMap<String, *> = LinkedHashMap(map)
    override fun getString(key: String?, defValue: String?): String? = map[key] as? String ?: defValue
    @Suppress("UNCHECKED_CAST")
    override fun getStringSet(key: String?, defValues: MutableSet<String>?): MutableSet<String>? =
        (map[key] as? Set<String>)?.toMutableSet() ?: defValues
    override fun getInt(key: String?, defValue: Int): Int = map[key] as? Int ?: defValue
    override fun getLong(key: String?, defValue: Long): Long = map[key] as? Long ?: defValue
    override fun getFloat(key: String?, defValue: Float): Float = map[key] as? Float ?: defValue
    override fun getBoolean(key: String?, defValue: Boolean): Boolean = map[key] as? Boolean ?: defValue
    override fun contains(key: String?): Boolean = map.containsKey(key)
    override fun registerOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener?) = Unit
    override fun unregisterOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener?) = Unit

    override fun edit(): SharedPreferences.Editor = object : SharedPreferences.Editor {
        private val staged = LinkedHashMap<String, Any?>()
        private val removals = LinkedHashSet<String>()
        private var clearAll = false

        override fun putString(key: String, value: String?): SharedPreferences.Editor = apply {
            if (value == null) removals.add(key) else { removals.remove(key); staged[key] = value }
        }

        override fun putStringSet(key: String, values: MutableSet<String>?): SharedPreferences.Editor = apply {
            if (values == null) removals.add(key) else { removals.remove(key); staged[key] = values.toSet() }
        }

        override fun putInt(key: String, value: Int): SharedPreferences.Editor = apply {
            removals.remove(key); staged[key] = value
        }

        override fun putLong(key: String, value: Long): SharedPreferences.Editor = apply {
            removals.remove(key); staged[key] = value
        }

        override fun putFloat(key: String, value: Float): SharedPreferences.Editor = apply {
            removals.remove(key); staged[key] = value
        }

        override fun putBoolean(key: String, value: Boolean): SharedPreferences.Editor = apply {
            removals.remove(key); staged[key] = value
        }

        override fun remove(key: String): SharedPreferences.Editor = apply {
            staged.remove(key); removals.add(key)
        }

        override fun clear(): SharedPreferences.Editor = apply {
            clearAll = true; staged.clear(); removals.clear()
        }

        override fun commit(): Boolean {
            apply()
            return true
        }

        override fun apply() {
            if (clearAll) map.clear()
            removals.forEach(map::remove)
            map.putAll(staged)
        }
    }
}
