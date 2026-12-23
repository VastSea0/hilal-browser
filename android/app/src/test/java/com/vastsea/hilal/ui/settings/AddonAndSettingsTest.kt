package com.vastsea.hilal.ui.settings

import com.vastsea.hilal.addons.AddonController
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.util.zip.ZipFile
import org.mozilla.geckoview.StorageController

class AddonAndSettingsTest {

    @Test
    fun internalLiveExtensionIsFilteredWhileUserAddonsRemainVisible() {
        assertTrue(AddonController.isInternalAddonId("live@hilal.vastsea.com"))
        assertFalse(AddonController.isInternalAddonId("uBlock0@raymondhill.net"))
        assertFalse(AddonController.isInternalAddonId("addon@example.org"))
    }

    @Test
    fun addonVersionsCompareByNumber() {
        assertTrue(AddonController.compareVersions("1.57.2", "1.78.0") < 0)
        assertTrue(AddonController.compareVersions("1.100.0", "1.78.0") > 0)
        assertTrue(AddonController.compareVersions("1.78.0.1", "1.78.0") > 0)
        assertEquals(0, AddonController.compareVersions("1.78", "1.78.0"))
        assertEquals(0, AddonController.compareVersions("1.78.0b2", "1.78.0"))
    }

    @Test
    fun addonUpdatesAreCheckedOnceADay() {
        val day = AddonController.UPDATE_CHECK_INTERVAL_MS
        assertTrue(AddonController.isUpdateCheckDue(last = 0, now = 10 * day))
        assertFalse(AddonController.isUpdateCheckDue(last = 10 * day, now = 11 * day - 1))
        assertTrue(AddonController.isUpdateCheckDue(last = 10 * day, now = 11 * day))
        assertTrue(AddonController.isUpdateCheckDue(last = 10 * day, now = 9 * day))
    }

    @Test
    fun bundledUblockIsTheVersionTheAppUpgradesTo() {
        val xpi = File("src/main/assets/extensions/uBlock0@raymondhill.net.xpi")
        val manifest = ZipFile(xpi).use { zip ->
            zip.getInputStream(zip.getEntry("manifest.json")).bufferedReader().readText()
        }
        assertTrue(manifest.contains("\"version\": \"${AddonController.UBLOCK_VERSION}\""))
    }

    @Test
    fun clearBrowsingDataOptionsMapPreciselyToGeckoStorageFlags() {
        val historyOnly = ClearBrowsingDataOptions(
            history = true,
            cookiesAndSiteData = false,
            cachedFiles = false,
            sitePermissions = false,
            downloads = false,
        )
        assertTrue(historyOnly.hasAnySelection)
        assertEquals(0L, buildGeckoClearFlags(historyOnly))

        val none = ClearBrowsingDataOptions(
            history = false,
            cookiesAndSiteData = false,
            cachedFiles = false,
            sitePermissions = false,
            downloads = false,
        )
        assertFalse(none.hasAnySelection)

        val defaults = ClearBrowsingDataOptions()
        val defaultFlags = buildGeckoClearFlags(defaults)
        assertTrue(defaultFlags and StorageController.ClearFlags.COOKIES != 0L)
        assertTrue(defaultFlags and StorageController.ClearFlags.DOM_STORAGES != 0L)
        assertTrue(defaultFlags and StorageController.ClearFlags.ALL_CACHES != 0L)
        assertEquals(0L, defaultFlags and StorageController.ClearFlags.PERMISSIONS)

        val permissionsOnly = ClearBrowsingDataOptions(
            history = false,
            cookiesAndSiteData = false,
            cachedFiles = false,
            sitePermissions = true,
            downloads = false,
        )
        val permFlags = buildGeckoClearFlags(permissionsOnly)
        assertTrue(permFlags and StorageController.ClearFlags.PERMISSIONS != 0L)
        assertTrue(permFlags and StorageController.ClearFlags.SITE_SETTINGS != 0L)
        assertEquals(0L, permFlags and StorageController.ClearFlags.COOKIES)
    }
}

