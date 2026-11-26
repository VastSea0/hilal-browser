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
    fun privacyProfilesEscalateEngineProtectionsDeterministically() {
        val balanced = GeckoProvider.specForProfile(PrivacyProfile.Balanced)
        val strict = GeckoProvider.specForProfile(PrivacyProfile.Strict)
        val maximum = GeckoProvider.specForProfile(PrivacyProfile.Maximum)

        assertEquals(ContentBlocking.EtpLevel.DEFAULT, balanced.etpLevel)
        assertEquals(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS, balanced.cookieBehavior)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY_PRIVATE, balanced.httpsOnlyMode)
        assertFalse(balanced.fingerprintingProtection)
        assertTrue(balanced.fingerprintingProtectionPrivate)

        assertEquals(ContentBlocking.EtpLevel.STRICT, strict.etpLevel)
        assertEquals(ContentBlocking.AntiTracking.STRICT, strict.antiTracking)
        assertEquals(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS, strict.cookieBehavior)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY, strict.httpsOnlyMode)
        assertTrue(strict.cookiePurging)
        assertTrue(strict.fingerprintingProtection)
        assertFalse(strict.fdlibmMath)

        assertEquals(ContentBlocking.EtpLevel.STRICT, maximum.etpLevel)
        assertEquals(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY, maximum.cookieBehavior)
        assertEquals(GeckoRuntimeSettings.HTTPS_ONLY, maximum.httpsOnlyMode)
        assertTrue(maximum.fingerprintingProtection)
        assertTrue(maximum.fdlibmMath)
    }
}

