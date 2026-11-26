package com.vastsea.hilal.ui.settings

import com.vastsea.hilal.addons.AddonController
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.mozilla.geckoview.StorageController

class AddonAndSettingsTest {

    @Test
    fun internalLiveExtensionIsFilteredWhileUserAddonsRemainVisible() {
        assertTrue(AddonController.isInternalAddonId("live@hilal.vastsea.com"))
        assertFalse(AddonController.isInternalAddonId("uBlock0@raymondhill.net"))
        assertFalse(AddonController.isInternalAddonId("addon@example.org"))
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

