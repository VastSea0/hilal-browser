package com.vastsea.hilal.gecko

import android.content.Context
import androidx.compose.runtime.snapshotFlow
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.addons.deleteHugeListsOfOldUblock
import com.vastsea.hilal.data.ProtectionLevel
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.ThemeMode
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoPreferenceController
import org.mozilla.geckoview.GeckoPreferenceController.PREF_BRANCH_USER
import org.mozilla.geckoview.GeckoPreferenceController.SetGeckoPreference
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import java.io.File

// The levels are described in docs/PRIVACY_LEVELS.md; the desktop's are in HilalPrivacy.sys.mjs.
private val STRICT = mapOf(
    "browser.cache.disk.enable" to false,
    "dom.event.clipboardevents.enabled" to false,
    "media.peerconnection.enabled" to false,
    "network.IDN_show_punycode" to true,
    "network.http.referer.XOriginPolicy" to 2,
    // Firefox's exceptions for embedded videos and comments
    "privacy.trackingprotection.allow_list.convenience.enabled" to false,
    "security.ssl.require_safe_negotiation" to true,
)
private val MAXIMUM = STRICT + mapOf(
    "permissions.default.camera" to 2,
    "permissions.default.geo" to 2,
    "permissions.default.microphone" to 2,
    "privacy.resistFingerprinting" to true,
)

// Hilal 2.3 and earlier left these in the profile, where they break calls and sign-ins.
private val RETIRED = listOf(
    "browser.cache.disk_cache_ssl",
    "media.peerconnection.ice.no_host",
    "places.history.enabled",
    "privacy.firstparty.isolate",
    "privacy.resistFingerprinting.letterboxing",
    "webgl.disabled",
)

internal fun prefsOf(level: ProtectionLevel): Map<String, Any> = when (level) {
    ProtectionLevel.Balanced -> emptyMap()
    ProtectionLevel.Strict -> STRICT
    ProtectionLevel.Maximum -> MAXIMUM
}

/** Creates the runtime, of which a process can have only one, and keeps it in step with [settings]. */
fun createRuntime(context: Context, settings: Settings, scope: CoroutineScope): GeckoRuntime {
    deleteHugeListsOfOldUblock(context.filesDir)
    val config = File(context.filesDir, "geckoview-config.yaml")
    context.assets.open("geckoview-config.yaml").use { input -> config.outputStream().use(input::copyTo) }

    // What Firefox calls strict protection.
    val blocking = ContentBlocking.Settings.Builder()
        .antiTracking(ContentBlocking.AntiTracking.STRICT)
        .enhancedTrackingProtectionLevel(ContentBlocking.EtpLevel.STRICT)
        .enhancedTrackingProtectionCategory(ContentBlocking.EtpCategory.STRICT)
        .strictSocialTrackingProtection(true)
        .emailTrackerBlockingPrivateMode(true)
        .cookieBehavior(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS)
        .cookieBehaviorPrivateMode(ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS)
        .cookiePurging(true)
        .bounceTrackingProtectionMode(ContentBlocking.BounceTrackingProtectionMode.BOUNCE_TRACKING_PROTECTION_MODE_ENABLED)
        .queryParameterStrippingEnabled(true)
        .queryParameterStrippingPrivateBrowsingEnabled(true)
        .build()
    val runtime = GeckoRuntime.create(
        context,
        GeckoRuntimeSettings.Builder()
            .configFilePath(config.absolutePath)
            .contentBlocking(blocking)
            // Otherwise they run in the main process, where a busy one stops the whole app.
            .extensionsProcessEnabled(true)
            .allowInsecureConnections(GeckoRuntimeSettings.HTTPS_ONLY)
            .globalPrivacyControlEnabled(true)
            .translationsOfferPopup(false)
            .aboutConfigEnabled(true)
            .remoteDebuggingEnabled(BuildConfig.DEBUG)
            .consoleOutput(BuildConfig.DEBUG)
            .build(),
    )
    runtime.settings.setFingerprintingProtection(true)

    scope.launch { snapshotFlow { settings.protectionLevel }.collect { runtime.apply(it) } }
    scope.launch { snapshotFlow { settings.pageColorScheme }.collect { runtime.settings.preferredColorScheme = it } }
    scope.launch { snapshotFlow { settings.language }.collect { runtime.settings.setLocales(it.pageLocales) } }
    return runtime
}

private val Settings.pageColorScheme: Int
    get() = when {
        darkWebsites || themeMode == ThemeMode.Dark -> GeckoRuntimeSettings.COLOR_SCHEME_DARK
        themeMode == ThemeMode.Light -> GeckoRuntimeSettings.COLOR_SCHEME_LIGHT
        else -> GeckoRuntimeSettings.COLOR_SCHEME_SYSTEM
    }

private fun GeckoRuntime.apply(level: ProtectionLevel) {
    settings.javaScriptEnabled = level != ProtectionLevel.Maximum
    val prefs = prefsOf(level)
    for (name in RETIRED + (MAXIMUM.keys - prefs.keys)) GeckoPreferenceController.clearGeckoUserPref(name)
    GeckoPreferenceController.setGeckoPrefs(
        prefs.map { (name, value) ->
            when (value) {
                is Boolean -> SetGeckoPreference.setBoolPref(name, value, PREF_BRANCH_USER)
                else -> SetGeckoPreference.setIntPref(name, value as Int, PREF_BRANCH_USER)
            }
        },
    )
}
