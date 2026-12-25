package com.vastsea.hilal.live

import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.graphics.Color
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.browser.TabStore
import com.vastsea.hilal.data.AutoBoostMode
import com.vastsea.hilal.data.Boost
import com.vastsea.hilal.data.BoostStore
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.covers
import com.vastsea.hilal.data.isSelector
import com.vastsea.hilal.data.styleSheet
import com.vastsea.hilal.gecko.await
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.theme.Appearance
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.WebExtension

/** The user picks elements of the page in [tab] for [boost]: to hide them, or to show nothing else. */
class Picking(val tab: Tab, boost: Boost, val isFocus: Boolean) {
    var boost by mutableStateOf(boost)
        internal set
}

/**
 * The app's side of the extension in assets/extensions/hilal-live. That one gives pages the look
 * of their Boost, adds the site fixes of a live update, tells the colors of a page and lets the
 * user pick elements.
 */
class LiveExtension(
    private val runtime: GeckoRuntime,
    private val scope: CoroutineScope,
    private val tabs: TabStore,
    private val settings: Settings,
    private val boosts: BoostStore,
    private val appearance: Appearance,
    private val live: LiveUpdates,
) {
    private var extension: WebExtension? = null
    private var background by mutableStateOf<WebExtension.Port?>(null)

    /** Also those that a tab can go back to. */
    private val pages = mutableListOf<Page>()

    /** Which sites are dark by themselves, as far as this process has seen them. */
    private val darkSites = HashMap<String, Boolean>()

    fun isDark(host: String): Boolean = darkSites[host] == true

    var picking by mutableStateOf<Picking?>(null)
        private set

    fun start() {
        scope.launch {
            val controller = runtime.webExtensionController
            val extension = try {
                controller.ensureBuiltIn(ADDRESS, ID).await() ?: return@launch
            } catch (e: Exception) {
                Log.e("HilalLive", "Pages get no Boosts and no fixes", e)
                return@launch
            }
            if (!extension.metaData.allowedInPrivateBrowsing) controller.setAllowedInPrivateBrowsing(extension, true).await()
            extension.setMessageDelegate(
                object : WebExtension.MessageDelegate {
                    override fun onConnect(port: WebExtension.Port) {
                        port.setDelegate(object : WebExtension.PortDelegate {})
                        background = port
                    }
                },
                APP,
            )
            this@LiveExtension.extension = extension
            tabs.tabs.forEach(::attach)
        }
        scope.launch {
            snapshotFlow { background to scripts() }.collect { (background, scripts) ->
                if (background == null) return@collect
                background.postMessage(JSONObject().put("scripts", JSONArray(scripts)))
                delay(500)
            }
        }
        scope.launch {
            snapshotFlow {
                listOf(
                    boosts.boosts, appearance.isDark, appearance.accent,
                    settings.autoBoostMode, settings.autoBoostDarken, settings.autoBoostExcluded,
                )
            }.collect {
                pages.forEach(Page::update)
                // A finger that moves a slider changes a Boost many times.
                delay(80)
            }
        }
    }

    /** Makes the pages of [tab] reach the app. */
    fun attach(tab: Tab) {
        val extension = extension ?: return
        tab.session.webExtensionController.setMessageDelegate(
            extension,
            object : WebExtension.MessageDelegate {
                override fun onConnect(port: WebExtension.Port) {
                    if (picking?.tab == tab) picking = null
                    pages += Page(tab, port)
                }
            },
            APP,
        )
    }

    private inner class Page(val tab: Tab, private val port: WebExtension.Port) : WebExtension.PortDelegate {
        private val host = hostOf(port.sender.url)
        private var css: String? = null

        init {
            port.setDelegate(this)
            update()
        }

        fun update() {
            val next = boostFor(host)?.styleSheet(appearance.accent).orEmpty()
            if (next != css) {
                css = next
                port.postMessage(JSONObject().put("css", next))
            }
        }

        fun pick(what: String) = port.postMessage(JSONObject().put("pick", what))

        override fun onPortMessage(message: Any, port: WebExtension.Port) {
            message as JSONObject
            val selector = message.optString("picked")
            if (selector.isNotEmpty()) {
                if (picking?.tab == tab && isSelector(selector)) add(selector)
                return
            }
            // The page is on the screen, for the first time or again.
            pages -= this
            pages += this
            val accent = message.optString("accent")
            tab.siteColor = if (accent.isEmpty()) null else Color(android.graphics.Color.parseColor(accent))
            val isDark = message.optBoolean("isDark")
            darkSites[host] = isDark
            boosts.active(host)?.let { if (it.onDarkPage != isDark) boosts.save(it.copy(onDarkPage = isDark)) }
            css = null
            update()
        }

        override fun onDisconnect(port: WebExtension.Port) {
            pages -= this
        }
    }

    /** The user's Boost for a site, or else the one that Hilal makes. */
    private fun boostFor(host: String): Boost? {
        boosts.active(host)?.let { return it.takeIf { appearance.isDark || !it.onlyInDark } }
        val isDark = darkSites[host]
        val isWanted = when (settings.autoBoostMode) {
            AutoBoostMode.Off -> false
            AutoBoostMode.Compatible -> isDark == false
            AutoBoostMode.All -> true
        }
        if (!isWanted || settings.autoBoostExcluded.any { it.covers(host) }) return null
        return Boost(
            host = host,
            recolor = true,
            useAccent = true,
            onDarkPage = isDark == true,
            invert = isDark == false && appearance.isDark && settings.autoBoostDarken,
        )
    }

    /** What the extension registers, each as browser.contentScripts.register() takes it. */
    private fun scripts(): List<Map<String, Any>> {
        val fixes = live.content.siteFixes.map { fix ->
            buildMap {
                put("matches", fix.matches)
                put("runAt", fix.runAt)
                if (fix.css.isNotEmpty()) put("css", listOf(mapOf("code" to fix.css)))
                if (fix.js.isNotEmpty()) put("js", listOf(mapOf("code" to fix.js)))
            }
        }
        // Pages ask for their Boost themselves, but the answer can come after they are first drawn.
        val looks = boosts.boosts.filter { it.enabled }.sortedBy { it.host.length }.map { boost ->
            val css = boostFor(boost.host)?.styleSheet(appearance.accent).orEmpty()
            mapOf(
                "matches" to listOf("*://${boost.host}/*", "*://*.${boost.host}/*"),
                "runAt" to "document_start",
                "js" to listOf(mapOf("code" to "setBoost(${JSONObject.quote(css)})")),
            )
        }
        return fixes + looks
    }

    // Picking elements

    private fun pageOf(tab: Tab) = pages.lastOrNull { it.tab == tab }

    fun pick(tab: Tab, boost: Boost, isFocus: Boolean) {
        val page = pageOf(tab) ?: return
        picking = Picking(tab, boost, isFocus)
        page.pick(if (isFocus) "focus" else "zap")
    }

    /** Picks what looks like the main text of the page. */
    fun pickArticle() {
        picking?.let { pageOf(it.tab)?.pick("article") }
    }

    fun stopPicking() {
        picking?.let { pageOf(it.tab)?.pick("") }
        picking = null
    }

    fun undoPick() = change { it.copy(zapped = it.zapped.dropLast(1)) }

    fun undoAllPicks() = change { it.copy(zapped = emptyList()) }

    private fun add(selector: String) {
        if (picking?.isFocus == true) {
            change { it.copy(focused = listOf(selector)) }
            stopPicking()
        } else {
            change { it.copy(zapped = it.zapped + selector) }
        }
    }

    private fun change(change: (Boost) -> Boost) {
        val picking = picking ?: return
        picking.boost = change(picking.boost)
        boosts.save(picking.boost)
    }

    companion object {
        const val ID = "live@hilal.vastsea.com"
        private const val ADDRESS = "resource://android/assets/extensions/hilal-live/"

        /** The name under which the extension finds the app. */
        private const val APP = "hilal"
    }
}
