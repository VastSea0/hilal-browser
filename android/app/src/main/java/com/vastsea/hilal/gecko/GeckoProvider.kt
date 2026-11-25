package com.vastsea.hilal.gecko

import android.content.Context
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.data.PrivacyProfile
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings

internal data class PrivacyProfileSpec(
    val antiTracking: Int,
    val etpLevel: Int,
    val strictSocialTracking: Boolean,
    val cookieBehavior: Int,
    val cookiePurging: Boolean,
    val emailTrackerBlockingPrivate: Boolean,
    val httpsOnlyMode: Int,
    val fingerprintingProtection: Boolean,
    val fingerprintingProtectionPrivate: Boolean,
    val fdlibmMath: Boolean,
)

object GeckoProvider {

    internal fun specForProfile(profile: PrivacyProfile): PrivacyProfileSpec = when (profile) {
        PrivacyProfile.Balanced -> PrivacyProfileSpec(
            antiTracking = ContentBlocking.AntiTracking.DEFAULT or
                ContentBlocking.AntiTracking.STP or
                ContentBlocking.AntiTracking.CRYPTOMINING or
                ContentBlocking.AntiTracking.FINGERPRINTING,
            etpLevel = ContentBlocking.EtpLevel.DEFAULT,
            strictSocialTracking = false,
            cookieBehavior = ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS,
            cookiePurging = false,
            emailTrackerBlockingPrivate = true,
            httpsOnlyMode = GeckoRuntimeSettings.HTTPS_ONLY_PRIVATE,
            fingerprintingProtection = false,
            fingerprintingProtectionPrivate = true,
            fdlibmMath = false,
        )

        PrivacyProfile.Strict -> PrivacyProfileSpec(
            antiTracking = ContentBlocking.AntiTracking.STRICT,
            etpLevel = ContentBlocking.EtpLevel.STRICT,
            strictSocialTracking = true,
            cookieBehavior = ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS,
            cookiePurging = true,
            emailTrackerBlockingPrivate = true,
            httpsOnlyMode = GeckoRuntimeSettings.HTTPS_ONLY,
            fingerprintingProtection = true,
            fingerprintingProtectionPrivate = true,
            fdlibmMath = false,
        )

        PrivacyProfile.Maximum -> PrivacyProfileSpec(
            antiTracking = ContentBlocking.AntiTracking.STRICT,
            etpLevel = ContentBlocking.EtpLevel.STRICT,
            strictSocialTracking = true,
            cookieBehavior = ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY,
            cookiePurging = true,
            emailTrackerBlockingPrivate = true,
            httpsOnlyMode = GeckoRuntimeSettings.HTTPS_ONLY,
            fingerprintingProtection = true,
            fingerprintingProtectionPrivate = true,
            fdlibmMath = true,
        )
    }

    fun create(context: Context, initialProfile: PrivacyProfile = PrivacyProfile.Balanced): GeckoRuntime {
        val spec = specForProfile(initialProfile)
        val blocking = ContentBlocking.Settings.Builder()
            .antiTracking(spec.antiTracking)
            .enhancedTrackingProtectionLevel(spec.etpLevel)
            .strictSocialTrackingProtection(spec.strictSocialTracking)
            .cookieBehavior(spec.cookieBehavior)
            .cookieBehaviorPrivateMode(spec.cookieBehavior)
            .cookiePurging(spec.cookiePurging)
            .emailTrackerBlockingPrivateMode(spec.emailTrackerBlockingPrivate)
            .safeBrowsing(ContentBlocking.SafeBrowsing.DEFAULT)
            .queryParameterStrippingEnabled(true)
            .queryParameterStrippingPrivateBrowsingEnabled(true)
            .cookieBannerHandlingMode(ContentBlocking.CookieBannerMode.COOKIE_BANNER_MODE_REJECT)
            .cookieBannerHandlingModePrivateBrowsing(ContentBlocking.CookieBannerMode.COOKIE_BANNER_MODE_REJECT)
            .build()

        val settings = GeckoRuntimeSettings.Builder()
            .contentBlocking(blocking)
            .globalPrivacyControlEnabled(true)
            .aboutConfigEnabled(true)
            .remoteDebuggingEnabled(BuildConfig.DEBUG)
            .consoleOutput(BuildConfig.DEBUG)
            .loginAutofillEnabled(false)
            .build()

        val runtime = GeckoRuntime.create(context, settings)
        applyPrivacyProfile(runtime.settings, initialProfile)
        return runtime
    }

    fun applyPrivacyProfile(runtimeSettings: GeckoRuntimeSettings, profile: PrivacyProfile) {
        val spec = specForProfile(profile)
        runtimeSettings.contentBlocking
            .setAntiTracking(spec.antiTracking)
            .setEnhancedTrackingProtectionLevel(spec.etpLevel)
            .setStrictSocialTrackingProtection(spec.strictSocialTracking)
            .setCookieBehavior(spec.cookieBehavior)
            .setCookieBehaviorPrivateMode(spec.cookieBehavior)
            .setCookiePurging(spec.cookiePurging)
            .setEmailTrackerBlockingPrivateBrowsing(spec.emailTrackerBlockingPrivate)
            .setQueryParameterStrippingEnabled(true)
            .setQueryParameterStrippingPrivateBrowsingEnabled(true)
            .setCookieBannerMode(ContentBlocking.CookieBannerMode.COOKIE_BANNER_MODE_REJECT)
            .setCookieBannerModePrivateBrowsing(ContentBlocking.CookieBannerMode.COOKIE_BANNER_MODE_REJECT)

        runtimeSettings
            .setAllowInsecureConnections(spec.httpsOnlyMode)
            .setFingerprintingProtection(spec.fingerprintingProtection)
            .setFingerprintingProtectionPrivateBrowsing(spec.fingerprintingProtectionPrivate)
            .setFdlibmMathEnabled(spec.fdlibmMath)
            .setGlobalPrivacyControl(true)
    }
}
