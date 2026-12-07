package com.vastsea.hilal.live

import android.util.Log
import com.vastsea.hilal.data.AutoBoostMode
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.data.SiteBoost
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.Bangs
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.SearchEngines
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.WebExtension
import java.util.Locale

data class ZappedElementEvent(val host: String, val selector: String, val boostId: String?)

data class SiteThemeColorEvent(val url: String, val host: String, val colorArgb: Long?)

data class ZapperLabels(
    val hintText: String,
    val countTemplate: String,
    val undoText: String,
    val unzapAllText: String,
    val doneText: String,
)

data class FocusPickerLabels(
    val hintText: String,
    val autoText: String,
    val cancelText: String,
)

/**
 * Puts a live update bundle, per-site Boosts, Automatic Boosts, and site theme-color detection
 * into effect through the built-in local Hilal Live extension (zero network calls).
 */
class LiveApplier(
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val updates: LiveUpdates,
    private val boosts: BoostRepository,
    private val settings: SettingsRepository? = null,
) {
    private var port: WebExtension.Port? = null
    private var started = false

    private val isDarkThemeState = MutableStateFlow(false)
    private val activeWorkspaceHueState = MutableStateFlow(265f)

    private val _zappedEvents = MutableSharedFlow<ZappedElementEvent>(extraBufferCapacity = 8)
    val zappedEvents: SharedFlow<ZappedElementEvent> = _zappedEvents.asSharedFlow()

    private val _siteColorEvents = MutableSharedFlow<SiteThemeColorEvent>(extraBufferCapacity = 16)
    val siteColorEvents: SharedFlow<SiteThemeColorEvent> = _siteColorEvents.asSharedFlow()

    fun updateThemeContext(isDarkTheme: Boolean, workspaceHueDeg: Float) {
        isDarkThemeState.value = isDarkTheme
        activeWorkspaceHueState.value = workspaceHueDeg
    }

    fun start() {
        if (started) return
        started = true
        runtime.webExtensionController
            .ensureBuiltIn(EXTENSION_URL, EXTENSION_ID)
            .accept({ extension ->
                if (extension == null) return@accept
                extension.setMessageDelegate(messageDelegate, NATIVE_APP)
                if (!extension.metaData.allowedInPrivateBrowsing) {
                    runtime.webExtensionController.setAllowedInPrivateBrowsing(extension, true)
                }
            }, { error -> Log.w(TAG, "Hilal Live extension did not load", error) })

        scope.launch {
            updates.config.collect { config ->
                SearchEngines.live = parseEngines(config.searchEngines)
                Bangs.live = parseBangs(config.bangs)
                sendFixes(config)
            }
        }
        scope.launch {
            combine(
                boosts.allBoosts,
                isDarkThemeState,
                activeWorkspaceHueState,
            ) { list, isDark, wsHue -> Triple(list, isDark, wsHue) }
                .collect { (list, isDark, wsHue) ->
                    sendBoosts(list, isDark, wsHue)
                    sendAutoBoost(list, isDark, wsHue)
                }
        }
        if (settings != null) {
            scope.launch {
                settings.settings.collect {
                    sendAutoBoost(boosts.allBoosts.value, isDarkThemeState.value, activeWorkspaceHueState.value)
                }
            }
        }
    }

    fun startElementZapper(rawHost: String, hintText: String, cancelText: String) {
        startElementZapper(
            rawHost = rawHost,
            labels = ZapperLabels(
                hintText = hintText,
                countTemplate = "%d zapped",
                undoText = "Undo",
                unzapAllText = "Restore all",
                doneText = cancelText,
            ),
        )
    }

    fun startElementZapper(
        rawHost: String,
        labels: ZapperLabels,
        boostId: String? = null,
        initialCount: Int = 0,
        dissolve: Boolean = true,
    ) {
        val activePort = port ?: return
        val normalizedHost = BoostRepository.normalizeHost(rawHost) ?: return
        activePort.postMessage(
            JSONObject()
                .put("type", "startZapper")
                .put("host", normalizedHost)
                .put("boostId", boostId.orEmpty())
                .put("hintText", labels.hintText)
                .put("countTemplate", labels.countTemplate)
                .put("undoText", labels.undoText)
                .put("unzapAllText", labels.unzapAllText)
                .put("doneText", labels.doneText)
                .put("initialCount", initialCount)
                .put("dissolve", dissolve),
        )
    }

    fun startFocusPicker(
        rawHost: String,
        labels: FocusPickerLabels,
        boostId: String? = null,
    ) {
        val activePort = port ?: return
        val normalizedHost = BoostRepository.normalizeHost(rawHost) ?: return
        activePort.postMessage(
            JSONObject()
                .put("type", "startFocusPicker")
                .put("host", normalizedHost)
                .put("boostId", boostId.orEmpty())
                .put("hintText", labels.hintText)
                .put("autoText", labels.autoText)
                .put("cancelText", labels.cancelText),
        )
    }

    private val messageDelegate = object : WebExtension.MessageDelegate {
        override fun onConnect(port: WebExtension.Port) {
            this@LiveApplier.port = port
            port.setDelegate(object : WebExtension.PortDelegate {
                override fun onPortMessage(message: Any, port: WebExtension.Port) {
                    val obj = message as? JSONObject ?: return
                    when (obj.optString("type")) {
                        "elementZapped" -> {
                            val host = BoostRepository.normalizeHost(obj.optString("host")) ?: return
                            val selector = obj.optString("selector").trim().takeIf { it.isNotEmpty() } ?: return
                            val boostId = obj.optString("boostId").takeIf { it.isNotBlank() }
                            boosts.appendZapSelector(host, selector, boostId = boostId)
                            _zappedEvents.tryEmit(ZappedElementEvent(host, selector, boostId))
                        }
                        "elementUnzapped" -> {
                            val host = BoostRepository.normalizeHost(obj.optString("host")) ?: return
                            val selector = obj.optString("selector").trim().takeIf { it.isNotEmpty() }
                            val boostId = obj.optString("boostId").takeIf { it.isNotBlank() }
                            boosts.removeLastZapSelector(host, selector, boostId = boostId)
                        }
                        "allElementsUnzapped" -> {
                            val host = BoostRepository.normalizeHost(obj.optString("host")) ?: return
                            val boostId = obj.optString("boostId").takeIf { it.isNotBlank() }
                            boosts.clearZapSelectors(host, boostId = boostId)
                        }
                        "elementFocused" -> {
                            val host = BoostRepository.normalizeHost(obj.optString("host")) ?: return
                            val selector = obj.optString("selector").trim().takeIf { it.isNotEmpty() } ?: return
                            val boostId = obj.optString("boostId").takeIf { it.isNotBlank() }
                            boosts.setFocusSelectors(host, listOf(selector), boostId = boostId)
                        }
                        "siteThemeColor" -> {
                            val url = obj.optString("url")
                            val host = BoostRepository.normalizeHost(obj.optString("host")).orEmpty()
                            val hex = obj.optString("color").trim()
                            val parsedArgb = parseHexColorArgb(hex)
                            _siteColorEvents.tryEmit(SiteThemeColorEvent(url, host, parsedArgb))
                        }
                    }
                }

                override fun onDisconnect(port: WebExtension.Port) {
                    if (this@LiveApplier.port == port) this@LiveApplier.port = null
                }
            })
            sendFixes(updates.config.value)
            val list = boosts.allBoosts.value
            val isDark = isDarkThemeState.value
            val wsHue = activeWorkspaceHueState.value
            sendBoosts(list, isDark, wsHue)
            sendAutoBoost(list, isDark, wsHue)
        }

        override fun onMessage(nativeApp: String, message: Any, sender: WebExtension.MessageSender): GeckoResult<Any>? = null
    }

    private fun sendFixes(config: LiveConfig) {
        val port = port ?: return
        val fixes = JSONArray()
        config.siteFixes.forEach { fix ->
            fixes.put(JSONObject().apply {
                put("id", fix.id)
                put("matches", JSONArray(fix.matches))
                put("runAt", fix.runAt)
                fix.css?.let { put("css", it) }
                fix.js?.let { put("js", it) }
            })
        }
        port.postMessage(JSONObject().put("type", "siteFixes").put("fixes", fixes))
    }

    private fun sendBoosts(
        allBoosts: List<SiteBoost>,
        isDarkTheme: Boolean,
        workspaceHueDeg: Float,
    ) {
        val activePort = port ?: return
        val arr = JSONArray()
        val byHost = allBoosts.groupBy { it.host }
        for ((host, hostBoosts) in byHost) {
            val css = BoostRepository.compileDomainCss(
                boosts = hostBoosts,
                isDarkTheme = isDarkTheme,
                workspaceHueDeg = workspaceHueDeg,
            )
            if (css.isNotEmpty()) {
                val patterns = BoostRepository.matchPatternsForHost(host)
                if (patterns.isNotEmpty()) {
                    arr.put(
                        JSONObject()
                            .put("host", host)
                            .put("matches", JSONArray(patterns))
                            .put("css", css),
                    )
                }
            }
        }
        activePort.postMessage(JSONObject().put("type", "boosts").put("boosts", arr))
    }

    private fun sendAutoBoost(
        allBoosts: List<SiteBoost>,
        isDarkTheme: Boolean,
        workspaceHueDeg: Float,
    ) {
        val activePort = port ?: return
        val curSettings = settings?.current
        val mode = when (curSettings?.autoBoostMode ?: AutoBoostMode.Off) {
            AutoBoostMode.Off -> "off"
            AutoBoostMode.Compatible -> "compatible"
            AutoBoostMode.All -> "all"
        }
        val activeBoostHosts = allBoosts
            .filter { it.enabled && it.hasActiveChanges && (!it.nightOnly || isDarkTheme) }
            .map { it.host }
            .distinct()
        val cfg = JSONObject()
            .put("mode", mode)
            .put("darken", curSettings?.autoBoostDarken ?: true)
            .put("isDarkTheme", isDarkTheme)
            .put("hue", workspaceHueDeg.toDouble())
            .put("excluded", JSONArray(curSettings?.autoBoostExcludedHosts.orEmpty().toList()))
            .put("boostedHosts", JSONArray(activeBoostHosts))
        activePort.postMessage(JSONObject().put("type", "autoBoost").put("config", cfg))
    }

    private fun parseEngines(array: JSONArray?): List<SearchEngine> = array.objects().mapNotNull { o ->
        val name = o.optString("name").takeIf { it.isNotBlank() } ?: return@mapNotNull null
        val search = o.optString("searchUrl").takeIf(::isTemplate) ?: return@mapNotNull null
        SearchEngine(name, search, o.optString("suggestUrl").takeIf(::isTemplate))
    }

    private fun parseBangs(array: JSONArray?): List<Bang> = array.objects().mapNotNull { o ->
        val trigger = o.optString("trigger").takeIf { it.isNotBlank() && ' ' !in it } ?: return@mapNotNull null
        val url = o.optString("url").takeIf(::isTemplate) ?: return@mapNotNull null
        val home = o.optString("home").takeIf { it.startsWith("https://") }
        if (home != null) Bang(trigger, o.optString("name").ifBlank { trigger }, url, home)
        else Bang(trigger, o.optString("name").ifBlank { trigger }, url)
    }

    private fun isTemplate(url: String) = url.startsWith("https://") && ("%s" in url || "{query}" in url)

    private fun JSONArray?.objects(): List<JSONObject> =
        if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }

    companion object {
        private const val TAG = "HilalLive"
        internal const val EXTENSION_ID = "live@hilal.vastsea.com"
        private const val EXTENSION_URL = "resource://android/assets/extensions/hilal-live/"
        private const val NATIVE_APP = "hilal"

        internal fun parseHexColorArgb(rawHex: String?): Long? {
            val clean = rawHex?.trim()?.removePrefix("#")?.uppercase(Locale.ROOT) ?: return null
            if (clean.length != 6 || clean.any { it !in '0'..'9' && it !in 'A'..'F' }) return null
            val rgb = clean.toLongOrNull(16) ?: return null
            return 0xFF000000L or rgb
        }
    }
}
