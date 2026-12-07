package com.vastsea.hilal.gecko

import com.vastsea.hilal.data.PrivacyProfile
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoRuntimeSettings

class PrivacyAndLockTest {

    @Test
    fun privacyProfilesMatchDesktopAndWebsiteHardeningPromises() {
        val balanced = GeckoProvider.specForProfile(PrivacyProfile.Balanced)
        val strict = GeckoProvider.specForProfile(PrivacyProfile.Strict)
        val maximum = GeckoProvider.specForProfile(PrivacyProfile.Maximum)

        // Balanced: Strict ETP, HTTPS-Only everywhere, WebRTC on with local IP masked, JS on.
        assertEquals(ContentBlocking.EtpLevel.STRICT, balanced.etpLevel)
        assertEquals(ContentBlocking.AntiTracking.STRICT, balanced.antiTracking)
        assertEquals(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS, balanced.cookieBehavior)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY, balanced.httpsOnlyMode)
        assertFalse(balanced.firstPartyIsolation)
        assertTrue(balanced.webrtcEnabled)
        assertTrue(balanced.webrtcRestrictLocalIp)
        assertTrue(balanced.rememberPasswords)
        assertTrue(balanced.diskCacheEnabled)
        assertTrue(balanced.clipboardEventsEnabled)
        assertTrue(balanced.allowJavaScript)
        assertFalse(balanced.blockMediaAndGeoPermissions)
        assertTrue(balanced.recordBrowsingHistory)
        assertFalse(balanced.resistFingerprinting)
        assertFalse(balanced.letterboxing)

        // Strict: Balanced + FPI, WebRTC off, no password saving, no disk cache, no clipboard events.
        assertEquals(ContentBlocking.EtpLevel.STRICT, strict.etpLevel)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY, strict.httpsOnlyMode)
        assertTrue(strict.cookiePurging)
        assertTrue(strict.fingerprintingProtection)
        assertTrue(strict.firstPartyIsolation)
        assertFalse(strict.webrtcEnabled)
        assertFalse(strict.rememberPasswords)
        assertFalse(strict.diskCacheEnabled)
        assertFalse(strict.clipboardEventsEnabled)
        assertTrue(strict.allowJavaScript)
        assertFalse(strict.blockMediaAndGeoPermissions)
        assertTrue(strict.recordBrowsingHistory)

        // Maximum: Strict + JS off, camera/mic/location blocked, no browsing history, RFP + letterboxing.
        assertEquals(ContentBlocking.EtpLevel.STRICT, maximum.etpLevel)
        assertEquals(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY, maximum.cookieBehavior)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY, maximum.httpsOnlyMode)
        assertTrue(maximum.firstPartyIsolation)
        assertFalse(maximum.webrtcEnabled)
        assertFalse(maximum.allowJavaScript)
        assertTrue(maximum.blockMediaAndGeoPermissions)
        assertFalse(maximum.recordBrowsingHistory)
        assertTrue(maximum.resistFingerprinting)
        assertTrue(maximum.letterboxing)
        assertTrue(maximum.fdlibmMath)
    }

    @Test
    fun engineHardeningPrefsReflectEachProfileAndRestartDetection() {
        val balancedPrefs = GeckoProvider.engineHardeningPrefs(PrivacyProfile.Balanced)
        assertEquals(true, balancedPrefs["dom.security.https_only_mode"])
        assertEquals(false, balancedPrefs["browser.formfill.enable"])
        assertEquals(true, balancedPrefs["media.peerconnection.enabled"])
        assertEquals(true, balancedPrefs["media.peerconnection.ice.no_host"])
        assertEquals(false, balancedPrefs["privacy.firstparty.isolate"])
        assertEquals(true, balancedPrefs["javascript.enabled"])

        val strictPrefs = GeckoProvider.engineHardeningPrefs(PrivacyProfile.Strict)
        assertEquals(true, strictPrefs["privacy.firstparty.isolate"])
        assertEquals(false, strictPrefs["media.peerconnection.enabled"])
        assertEquals(false, strictPrefs["signon.rememberSignons"])
        assertEquals(false, strictPrefs["browser.cache.disk.enable"])
        assertEquals(false, strictPrefs["dom.event.clipboardevents.enabled"])
        assertEquals(true, strictPrefs["javascript.enabled"])

        val maxPrefs = GeckoProvider.engineHardeningPrefs(PrivacyProfile.Maximum)
        assertEquals(false, maxPrefs["javascript.enabled"])
        assertEquals(false, maxPrefs["places.history.enabled"])
        assertEquals(true, maxPrefs["privacy.resistFingerprinting"])
        assertEquals(true, maxPrefs["privacy.resistFingerprinting.letterboxing"])
        assertEquals(2, maxPrefs["permissions.default.camera"])
        assertEquals(2, maxPrefs["permissions.default.microphone"])
        assertEquals(2, maxPrefs["permissions.default.geo"])

        assertFalse(GeckoProvider.requiresRuntimeRestart(PrivacyProfile.Balanced, PrivacyProfile.Balanced))
        assertTrue(GeckoProvider.requiresRuntimeRestart(PrivacyProfile.Balanced, PrivacyProfile.Strict))
        assertTrue(GeckoProvider.requiresRuntimeRestart(PrivacyProfile.Strict, PrivacyProfile.Maximum))
    }
}
