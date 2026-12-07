package com.vastsea.hilal.gecko

import android.content.Context
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.data.PrivacyProfile
import org.mozilla.geckoview.ContentBlocking
import org.mozilla.geckoview.GeckoPreferenceController
import org.mozilla.geckoview.GeckoPreferenceController.SetGeckoPreference
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import java.io.File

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
    val firstPartyIsolation: Boolean,
    val webrtcEnabled: Boolean,
    val webrtcRestrictLocalIp: Boolean,
    val rememberPasswords: Boolean,
    val diskCacheEnabled: Boolean,
    val clipboardEventsEnabled: Boolean,
    val allowJavaScript: Boolean,
    val blockMediaAndGeoPermissions: Boolean,
    val recordBrowsingHistory: Boolean,
    val resistFingerprinting: Boolean,
    val letterboxing: Boolean,
)

object GeckoProvider {

    const val CONFIG_FILE_NAME = "geckoview-config.yaml"

    /**
     * Engine version reported by GeckoView's own BuildConfig (e.g. "153.0").
     */
    val engineVersion: String
        get() = org.mozilla.geckoview.BuildConfig.MOZILLA_VERSION

    fun requiresRuntimeRestart(bootProfile: PrivacyProfile, targetProfile: PrivacyProfile): Boolean =
        bootProfile != targetProfile

    internal fun specForProfile(profile: PrivacyProfile): PrivacyProfileSpec = when (profile) {
        PrivacyProfile.Balanced -> PrivacyProfileSpec(
            antiTracking = ContentBlocking.AntiTracking.STRICT,
            etpLevel = ContentBlocking.EtpLevel.STRICT,
            strictSocialTracking = true,
            cookieBehavior = ContentBlocking.CookieBehavior.ACCEPT_FIRST_PARTY_AND_ISOLATE_OTHERS,
            cookiePurging = false,
            emailTrackerBlockingPrivate = true,
            httpsOnlyMode = GeckoRuntimeSettings.HTTPS_ONLY,
            fingerprintingProtection = false,
            fingerprintingProtectionPrivate = true,
            fdlibmMath = false,
            firstPartyIsolation = false,
            webrtcEnabled = true,
            webrtcRestrictLocalIp = true,
            rememberPasswords = true,
            diskCacheEnabled = true,
            clipboardEventsEnabled = true,
            allowJavaScript = true,
            blockMediaAndGeoPermissions = false,
            recordBrowsingHistory = true,
            resistFingerprinting = false,
            letterboxing = false,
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
            firstPartyIsolation = true,
            webrtcEnabled = false,
            webrtcRestrictLocalIp = true,
            rememberPasswords = false,
            diskCacheEnabled = false,
            clipboardEventsEnabled = false,
            allowJavaScript = true,
            blockMediaAndGeoPermissions = false,
            recordBrowsingHistory = true,
            resistFingerprinting = false,
            letterboxing = false,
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
            firstPartyIsolation = true,
            webrtcEnabled = false,
            webrtcRestrictLocalIp = true,
            rememberPasswords = false,
            diskCacheEnabled = false,
            clipboardEventsEnabled = false,
            allowJavaScript = false,
            blockMediaAndGeoPermissions = true,
            recordBrowsingHistory = false,
            resistFingerprinting = true,
            letterboxing = true,
        )
    }

    /**
     * Engine-level prefs mirrored from desktop `firefox-branding.js` and `docs/PRIVACY_LEVELS.md`
     * so GeckoView sends zero Mozilla reporting and enforces every profile hardening promise.
     */
    internal fun engineHardeningPrefs(profile: PrivacyProfile = PrivacyProfile.Balanced): Map<String, Any> {
        val spec = specForProfile(profile)
        return LinkedHashMap<String, Any>().apply {
            // Data reporting, health reports, usage pings, and Glean / legacy reporting endpoints.
            put("datareporting.policy.dataSubmissionEnabled", false)
            put("datareporting.policy.dataSubmissionPolicyBypassNotification", true)
            put("datareporting.healthreport.uploadEnabled", false)
            put("datareporting.usage.uploadEnabled", false)
            put("toolkit.telemetry.unified", false)
            put("toolkit.telemetry.enabled", false)
            put("toolkit.telemetry.server", "data:,")
            put("toolkit.telemetry.archive.enabled", false)
            put("toolkit.telemetry.newProfilePing.enabled", false)
            put("toolkit.telemetry.shutdownPingSender.enabled", false)
            put("toolkit.telemetry.shutdownPingSender.enabledFirstSession", false)
            put("toolkit.telemetry.updatePing.enabled", false)
            put("toolkit.telemetry.bhrPing.enabled", false)
            put("toolkit.telemetry.firstShutdownPing.enabled", false)
            put("toolkit.telemetry.coverage.opt-out", true)
            put("toolkit.coverage.opt-out", true)
            put("toolkit.coverage.endpoint.base", "")
            put("toolkit.telemetry.user_characteristics_ping.opt-out", true)
            put("toolkit.telemetry.user_characteristics_ping.send-once", false)
            put("toolkit.telemetry.user_characteristics_ping.current_version", 0)
            put("telemetry.fog.init_on_shutdown", false)

            // Studies, Normandy rollouts, discovery, add-on recommendations, and Mozilla promos.
            put("app.shield.optoutstudies.enabled", false)
            put("app.normandy.enabled", false)
            put("app.normandy.api_url", "")
            put("browser.discovery.enabled", false)
            put("browser.discovery.containers.enabled", false)
            put("extensions.getAddons.cache.enabled", false)
            put("extensions.getAddons.showPane", false)
            put("extensions.htmlaboutaddons.recommendations.enabled", false)
            put("permissions.manager.defaultsUrl", "")
            put("browser.newtabpage.activity-stream.feeds.telemetry", false)
            put("browser.newtabpage.activity-stream.telemetry", false)
            put("browser.newtabpage.activity-stream.telemetry.privatePing.enabled", false)
            put("extensions.pocket.enabled", false)

            // Crash report submission.
            put("breakpad.reportURL", "")
            put("browser.tabs.crashReporting.sendReport", false)
            put("browser.crashReports.unsubmittedCheck.autoSubmit2", false)
            put("browser.crashReports.unsubmittedCheck.enabled", false)

            // Captive portal and background connectivity checks.
            put("captivedetect.canonicalURL", "")
            put("network.captive-portal-service.enabled", false)
            put("network.connectivity-service.enabled", false)

            // Speculative connections and DNS/link prefetching.
            put("network.http.speculative-parallel-limit", 0)
            put("network.dns.disablePrefetch", true)
            put("network.dns.disablePrefetchFromHTTPS", true)
            put("network.prefetch-next", false)
            put("network.predictor.enabled", false)
            put("network.predictor.enable-prefetch", false)
            put("browser.urlbar.speculativeConnect.enabled", false)
            put("browser.places.speculativeConnect.enabled", false)

            // Remote download lookups, CSP reporting, PDF scripting, and ML/AI features.
            put("browser.safebrowsing.downloads.remote.enabled", false)
            put("browser.safebrowsing.downloads.remote.url", "")
            put("security.csp.reporting.enabled", false)
            put("security.ssl.treat_unsafe_negotiation_as_broken", true)
            put("security.tls.enable_0rtt_data", false)
            put("pdfjs.enableScripting", false)
            put("browser.ai.control.default", "blocked")
            put("browser.ml.enable", false)
            put("browser.ml.chat.enabled", false)
            put("browser.ml.chat.menu", false)
            put("browser.ml.linkPreview.enabled", false)
            put("browser.tabs.groups.smart.enabled", false)

            // Unsolicited search/form suggestions and privacy signals (Balanced baseline).
            put("browser.contentblocking.category", "strict")
            put("dom.security.https_only_mode", true)
            put("dom.security.https_only_mode_pbm", true)
            put("privacy.query_stripping.enabled", true)
            put("privacy.query_stripping.enabled.pbmode", true)
            put("browser.search.suggest.enabled", false)
            put("browser.urlbar.suggest.searches", false)
            put("browser.urlbar.quicksuggest.enabled", false)
            put("browser.formfill.enable", false)
            put("extensions.formautofill.addresses.enabled", false)
            put("extensions.formautofill.creditCards.enabled", false)
            put("browser.search.update", false)
            put("privacy.globalprivacycontrol.enabled", true)
            put("privacy.globalprivacycontrol.functionality.enabled", true)
            put("privacy.donottrackheader.enabled", true)
            put("privacy.donottrackheader.value", 1)
            put("privacy.antitracking.isolateContentScriptResources", true)
            put("geo.provider.network.url", "https://beacondb.net/v1/geolocate")

            // Profile-dependent hardening rules (Balanced vs Strict vs Maximum).
            put("privacy.firstparty.isolate", spec.firstPartyIsolation)
            put("media.peerconnection.enabled", spec.webrtcEnabled)
            put("media.peerconnection.ice.no_host", spec.webrtcRestrictLocalIp)
            put("media.peerconnection.ice.default_address_only", spec.webrtcRestrictLocalIp)
            put("media.peerconnection.ice.proxy_only_if_behind_proxy", spec.webrtcRestrictLocalIp)
            put("signon.rememberSignons", spec.rememberPasswords)
            put("signon.autofillForms", spec.rememberPasswords)
            put("browser.cache.disk.enable", spec.diskCacheEnabled)
            put("browser.cache.disk_cache_ssl", spec.diskCacheEnabled)
            put("dom.event.clipboardevents.enabled", spec.clipboardEventsEnabled)
            put("javascript.enabled", spec.allowJavaScript)
            put("places.history.enabled", spec.recordBrowsingHistory)
            put("privacy.resistFingerprinting", spec.resistFingerprinting)
            put("privacy.resistFingerprinting.letterboxing", spec.letterboxing)
            put("webgl.disabled", profile == PrivacyProfile.Maximum)

            if (spec.blockMediaAndGeoPermissions) {
                put("permissions.default.camera", 2)
                put("permissions.default.microphone", 2)
                put("permissions.default.geo", 2)
            } else {
                put("permissions.default.camera", 0)
                put("permissions.default.microphone", 0)
                put("permissions.default.geo", 0)
            }
        }
    }

    internal fun buildConfigYaml(profile: PrivacyProfile = PrivacyProfile.Balanced): String {
        val prefs = engineHardeningPrefs(profile)
        return buildString(prefs.size * 48 + 16) {
            appendLine("prefs:")
            for ((key, value) in prefs) {
                append("  ")
                append(key)
                append(": ")
                when (value) {
                    is Boolean -> appendLine(if (value) "true" else "false")
                    is Int -> appendLine(value)
                    is Long -> appendLine(value)
                    is String -> {
                        append('"')
                        for (ch in value) {
                            when (ch) {
                                '\\' -> append("\\\\")
                                '"' -> append("\\\"")
                                '\n' -> append("\\n")
                                '\r' -> append("\\r")
                                else -> append(ch)
                            }
                        }
                        appendLine('"')
                    }
                    else -> error("Unsupported Gecko config pref value type for $key: ${value::class.java}")
                }
            }
        }
    }

    internal fun writeConfigFile(filesDir: File, profile: PrivacyProfile = PrivacyProfile.Balanced): File {
        filesDir.mkdirs()
        val target = File(filesDir, CONFIG_FILE_NAME)
        val tmp = File(filesDir, "$CONFIG_FILE_NAME.tmp")
        tmp.writeText(buildConfigYaml(profile), Charsets.UTF_8)
        if (!tmp.renameTo(target)) {
            target.writeText(buildConfigYaml(profile), Charsets.UTF_8)
            tmp.delete()
        }
        return target
    }

    private fun pushPrefsToRunningEngine(profile: PrivacyProfile) {
        val branch = GeckoPreferenceController.PREF_BRANCH_USER
        val updates = engineHardeningPrefs(profile).mapNotNull { (key, value) ->
            when (value) {
                is Boolean -> SetGeckoPreference.setBoolPref(key, value, branch)
                is Int -> SetGeckoPreference.setIntPref(key, value, branch)
                is String -> SetGeckoPreference.setStringPref(key, value, branch)
                else -> null
            }
        }
        runCatching { GeckoPreferenceController.setGeckoPrefs(updates) }
    }

    fun create(context: Context, initialProfile: PrivacyProfile = PrivacyProfile.Balanced): GeckoRuntime {
        val configFile = writeConfigFile(context.filesDir, initialProfile)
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
            .configFilePath(configFile.absolutePath)
            .crashHandler(null)
            .crashPullNeverShowAgain(true)
            .experimentDelegate(null)
            .translationsOfferPopup(false)
            .javaScriptEnabled(spec.allowJavaScript)
            .contentBlocking(blocking)
            .globalPrivacyControlEnabled(true)
            .aboutConfigEnabled(true)
            .remoteDebuggingEnabled(BuildConfig.DEBUG)
            .consoleOutput(BuildConfig.DEBUG)
            .loginAutofillEnabled(spec.rememberPasswords)
            .build()

        val runtime = GeckoRuntime.create(context, settings)
        runCatching { runtime.setCrashPullDelegate(null) }
        applyPrivacyProfile(runtime.settings, initialProfile)
        pushPrefsToRunningEngine(initialProfile)
        return runtime
    }

    fun applyPrivacyProfile(
        runtimeSettings: GeckoRuntimeSettings,
        profile: PrivacyProfile,
        filesDir: File? = null,
    ) {
        filesDir?.let { writeConfigFile(it, profile) }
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
            .setJavaScriptEnabled(spec.allowJavaScript)
            .setLoginAutofillEnabled(spec.rememberPasswords)
            .setFingerprintingProtection(spec.fingerprintingProtection)
            .setFingerprintingProtectionPrivateBrowsing(spec.fingerprintingProtectionPrivate)
            .setFdlibmMathEnabled(spec.fdlibmMath)
            .setGlobalPrivacyControl(true)
            .setRemoteSettingCrashPullNeverShowAgain(true)
        pushPrefsToRunningEngine(profile)
    }
}
