package com.vastsea.hilal.live

import android.util.Log
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.data.SiteBoost
import com.vastsea.hilal.search.Bang
import com.vastsea.hilal.search.Bangs
import com.vastsea.hilal.search.SearchEngine
import com.vastsea.hilal.search.SearchEngines
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.WebExtension

data class ZappedElementEvent(val host: String, val selector: String)

/**
 * Puts a live update bundle and user-defined per-site Boosts into effect through the built-in
 * Hilal Live extension.
 */
class LiveApplier(
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val updates: LiveUpdates,
    private val boosts: BoostRepository,
) {
    private var port: WebExtension.Port? = null
    private var started = false

    private val _zappedEvents = MutableSharedFlow<ZappedElementEvent>(extraBufferCapacity = 4)
    val zappedEvents: SharedFlow<ZappedElementEvent> = _zappedEvents.asSharedFlow()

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
            boosts.boosts.collect { map ->
                sendBoosts(map.values)
            }
        }
    }

    fun startElementZapper(rawHost: String, hintText: String, cancelText: String) {
        val activePort = port ?: return
        val normalizedHost = BoostRepository.normalizeHost(rawHost) ?: return
        activePort.postMessage(
            JSONObject()
                .put("type", "startZapper")
                .put("host", normalizedHost)
                .put("hintText", hintText)
                .put("cancelText", cancelText),
        )
    }

    private val messageDelegate = object : WebExtension.MessageDelegate {
        override fun onConnect(port: WebExtension.Port) {
            this@LiveApplier.port = port
            port.setDelegate(object : WebExtension.PortDelegate {
                override fun onPortMessage(message: Any, port: WebExtension.Port) {
                    val obj = message as? JSONObject ?: return
                    if (obj.optString("type") == "elementZapped") {
                        val host = BoostRepository.normalizeHost(obj.optString("host")) ?: return
                        val selector = obj.optString("selector").trim().takeIf { it.isNotEmpty() } ?: return
                        boosts.appendZapSelector(host, selector)
                        _zappedEvents.tryEmit(ZappedElementEvent(host, selector))
                    }
                }

                override fun onDisconnect(port: WebExtension.Port) {
                    if (this@LiveApplier.port == port) this@LiveApplier.port = null
                }
            })
            sendFixes(updates.config.value)
            sendBoosts(boosts.boosts.value.values)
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

    private fun sendBoosts(allBoosts: Collection<SiteBoost>) {
        val activePort = port ?: return
        val arr = JSONArray()
        allBoosts.forEach { boost ->
            val css = BoostRepository.compileCss(boost)
            if (css.isNotEmpty()) {
                val patterns = BoostRepository.matchPatternsForHost(boost.host)
                if (patterns.isNotEmpty()) {
                    arr.put(
                        JSONObject()
                            .put("host", boost.host)
                            .put("matches", JSONArray(patterns))
                            .put("css", css),
                    )
                }
            }
        }
        activePort.postMessage(JSONObject().put("type", "boosts").put("boosts", arr))
    }

    private fun parseEngines(array: JSONArray?): List<SearchEngine> = array.objects().mapNotNull { o ->
        val name = o.optString("name").takeIf { it.isNotBlank() } ?: return@mapNotNull null
        val search = o.optString("searchUrl").takeIf(::isTemplate) ?: return@mapNotNull null
        SearchEngine(name, search, o.optString("suggestUrl").takeIf(::isTemplate))
    }

    private fun parseBangs(array: JSONArray?): List<Bang> = array.objects().mapNotNull { o ->
        val trigger = o.optString("trigger").takeIf { it.isNotBlank() && ' ' !in it } ?: return@mapNotNull null
        val url = o.optString("url").takeIf(::isTemplate) ?: return@mapNotNull null
        Bang(trigger, o.optString("name").ifBlank { trigger }, url)
    }

    private fun isTemplate(url: String) = url.startsWith("https://") && "%s" in url

    private fun JSONArray?.objects(): List<JSONObject> =
        if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }

    companion object {
        private const val TAG = "HilalLive"
        internal const val EXTENSION_ID = "live@hilal.vastsea.com"
        private const val EXTENSION_URL = "resource://android/assets/extensions/hilal-live/"
        private const val NATIVE_APP = "hilal"
    }
}
