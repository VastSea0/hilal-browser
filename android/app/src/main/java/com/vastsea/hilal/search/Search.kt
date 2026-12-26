package com.vastsea.hilal.search

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.live.LiveUpdates
import java.net.URLEncoder

/** The addresses have "%s" where the search terms go; [suggestUrl] answers with OpenSearch JSON. */
@Immutable
data class SearchEngine(val name: String, val searchUrl: String, val suggestUrl: String? = null)

/** Typing "!" and one of the [triggers] sends the other words to a site, or opens its home page. */
@Immutable
data class Bang(val name: String, val home: String, val searchUrl: String, val triggers: List<String>)

private val ENGINES = listOf(
    SearchEngine("DuckDuckGo", "https://duckduckgo.com/?q=%s", "https://duckduckgo.com/ac/?q=%s&type=list"),
    SearchEngine("Google", "https://www.google.com/search?q=%s", "https://suggestqueries.google.com/complete/search?client=firefox&q=%s"),
    SearchEngine("Brave", "https://search.brave.com/search?q=%s", "https://search.brave.com/api/suggest?q=%s"),
    SearchEngine("Bing", "https://www.bing.com/search?q=%s", "https://api.bing.com/osjson.aspx?query=%s"),
    SearchEngine("Ecosia", "https://www.ecosia.org/search?q=%s", "https://ac.ecosia.org/autocomplete?q=%s&type=list"),
    SearchEngine("Startpage", "https://www.startpage.com/do/search?q=%s"),
    SearchEngine("Yandex", "https://yandex.com/search/?text=%s", "https://suggest.yandex.com/suggest-ff.cgi?part=%s"),
)

/** The desktop's list in HilalBangs.sys.mjs, and Turkish Wikipedia, OpenStreetMap and MDN. */
val BANGS = listOf(
    bang("Google", "https://www.google.com", "https://www.google.com/search?q=%s", "g", "google"),
    bang("YouTube", "https://www.youtube.com", "https://www.youtube.com/results?search_query=%s", "yt", "youtube"),
    bang("Wikipedia", "https://www.wikipedia.org", "https://en.wikipedia.org/wiki/Special:Search?search=%s", "w", "wiki", "wikipedia"),
    bang("Vikipedi", "https://tr.wikipedia.org", "https://tr.wikipedia.org/wiki/Special:Search?search=%s", "wtr"),
    bang("DuckDuckGo", "https://duckduckgo.com", "https://duckduckgo.com/?q=%s", "d", "ddg", "duckduckgo"),
    bang("GitHub", "https://github.com", "https://github.com/search?q=%s", "gh", "github"),
    bang("Reddit", "https://www.reddit.com", "https://www.reddit.com/search/?q=%s", "r", "reddit"),
    bang("Amazon", "https://www.amazon.com", "https://www.amazon.com/s?k=%s", "a", "amazon"),
    bang("Netflix", "https://www.netflix.com", "https://www.netflix.com/search?q=%s", "n", "netflix"),
    bang("IMDb", "https://www.imdb.com", "https://www.imdb.com/find?q=%s", "imdb"),
    bang("Google Translate", "https://translate.google.com", "https://translate.google.com/?sl=auto&tl=en&text=%s", "tr", "translate"),
    bang("Twitter", "https://twitter.com", "https://twitter.com/search?q=%s", "tw", "twitter"),
    bang("X", "https://x.com", "https://x.com/search?q=%s", "x"),
    bang("Google Maps", "https://maps.google.com", "https://www.google.com/maps/search/%s", "maps", "gm"),
    bang("OpenStreetMap", "https://www.openstreetmap.org", "https://www.openstreetmap.org/search?query=%s", "m"),
    bang("Bing", "https://www.bing.com", "https://www.bing.com/search?q=%s", "b", "bing"),
    bang("Yahoo", "https://yahoo.com", "https://search.yahoo.com/search?p=%s", "y", "yahoo"),
    bang("eBay", "https://www.ebay.com", "https://www.ebay.com/sch/i.html?_nkw=%s", "ebay"),
    bang("WolframAlpha", "https://www.wolframalpha.com", "https://www.wolframalpha.com/input?i=%s", "wa", "wolfram"),
    bang("Stack Overflow", "https://stackoverflow.com", "https://stackoverflow.com/search?q=%s", "so", "stack"),
    bang("MDN", "https://developer.mozilla.org", "https://developer.mozilla.org/search?q=%s", "mdn"),
    bang("Twitch", "https://www.twitch.tv", "https://www.twitch.tv/search?term=%s", "twitch"),
    bang("Pinterest", "https://www.pinterest.com", "https://www.pinterest.com/search/pins/?q=%s", "pinterest"),
    bang("Spotify", "https://open.spotify.com", "https://open.spotify.com/search/%s", "spotify"),
    bang("Steam", "https://store.steampowered.com", "https://store.steampowered.com/search/?term=%s", "steam"),
    bang("Medium", "https://medium.com", "https://medium.com/search?q=%s", "medium"),
    bang("Quora", "https://www.quora.com", "https://www.quora.com/search?q=%s", "quora"),
    bang("Facebook", "https://www.facebook.com", "https://www.facebook.com/search/top/?q=%s", "fb", "facebook"),
    bang("Instagram", "https://www.instagram.com", "https://www.instagram.com/explore/tags/%s", "ig", "instagram"),
)

private fun bang(name: String, home: String, searchUrl: String, vararg triggers: String) =
    Bang(name, home, searchUrl, triggers.asList())

/** A bang typed with other words, or a suggestion for one that is still being typed. */
@Immutable
data class BangMatch(val trigger: String, val bang: Bang, val terms: String = "") {
    val url: String get() = if (terms.isEmpty()) bang.home else bang.searchUrl.fill(terms)
}

/** Knows Hilal's engines and bangs, those of a live update and the user's; the later ones win. */
class Search(private val settings: Settings, private val live: LiveUpdates) {
    val engines by derivedStateOf {
        (ENGINES + live.content.engines + settings.ownEngines).associateBy { it.name.lowercase() }.values.toList()
    }

    val engine by derivedStateOf {
        engines.find { it.name.equals(settings.searchEngine, ignoreCase = true) } ?: engines.first()
    }

    /** Keeps an engine of the user's own, in place of [old] or of another with the same name. */
    fun save(own: SearchEngine, old: SearchEngine?) {
        val isSelected = old == null || old == engine
        settings.ownEngines = settings.ownEngines.filterNot { it == old || it.name.equals(own.name, ignoreCase = true) } + own
        if (isSelected) settings.searchEngine = own.name
    }

    fun save(own: Bang, old: Bang?) {
        settings.ownBangs = settings.ownBangs.filterNot { it == old || it.triggers == own.triggers } + own
    }

    private val bangs by derivedStateOf {
        (BANGS + live.content.bangs + settings.ownBangs).flatMap { bang -> bang.triggers.map { it to bang } }.toMap()
    }

    /** Where the browser goes for [input]: to a bang's site, to the address typed, or to a search for it. */
    fun resolve(input: String): String {
        val text = input.trim()
        return findBang(text)?.url ?: addressFrom(text) ?: engine.searchUrl.fill(text)
    }

    /** The first bang in [text] with the other words. */
    fun findBang(text: String): BangMatch? {
        val words = text.trim().split(WHITESPACE)
        for ((index, word) in words.withIndex()) {
            val trigger = word.lowercase().takeIf { it.startsWith("!") }?.drop(1) ?: continue
            val bang = bangs[trigger] ?: continue
            return BangMatch(trigger, bang, words.filterIndexed { i, _ -> i != index }.joinToString(" "))
        }
        return null
    }

    /** The bangs that [text] could become. */
    fun completeBang(text: String): List<BangMatch> {
        val typed = text.trim().lowercase()
        if (!typed.startsWith("!") || typed.any(Char::isWhitespace)) return emptyList()
        return bangs.filterKeys { it.startsWith(typed.drop(1)) }
            .map { (trigger, bang) -> BangMatch(trigger, bang) }
            .distinctBy { it.bang }
    }
}

fun isSearchTemplate(url: String): Boolean =
    WEB.matches(url) && ("%s" in url || "{query}" in url) && url.none(Char::isWhitespace)

/** "!Name" as it is kept, or null if it cannot be a bang. */
fun triggerFrom(text: String): String? =
    text.trim().removePrefix("!").lowercase().takeIf { TRIGGER.matches(it) }

fun String.fill(terms: String): String {
    val encoded = URLEncoder.encode(terms, "UTF-8")
    return replace("%s", encoded).replace("{query}", encoded)
}

/** The address in [text], or null if it is something to search for. */
fun addressFrom(text: String): String? {
    if (SCHEMES.any { text.startsWith(it, ignoreCase = true) }) return text
    if (text.any(Char::isWhitespace)) return null
    val host = text.substringBefore('/').substringBefore('?').substringBefore('#')
    return when {
        LOCAL_HOST.matches(host) -> "http://$text"
        DOMAIN.matches(host) -> "https://$text"
        else -> null
    }
}

/** The host of [url] in lower case and without "www."; empty if there is none. */
fun hostOf(url: String): String {
    val host = url.substringAfter("://", "")
        .substringBefore('/').substringBefore('?').substringBefore('#').substringAfterLast('@')
    val name = if (host.startsWith("[")) host.substringBefore(']') + "]" else host.substringBefore(':')
    return name.lowercase().removePrefix("www.")
}

/** [host] without the parts before its name that only tell the language or the kind of page, like "en." and "m.". */
fun siteOf(host: String): String {
    val parts = host.split('.')
    val short = parts.dropLast(2).takeWhile { it.length <= 2 && it.all(Char::isLetter) }
    return parts.drop(short.size).joinToString(".")
}

/** [url] as people read it. */
fun displayUrl(url: String): String =
    leftToRight(url.removePrefix("https://").removePrefix("http://").removePrefix("www.").removeSuffix("/"))

/** Addresses are read from the left in every language. Without these marks, Arabic puts the end of one in front. */
fun leftToRight(url: String): String = "\u2066$url\u2069"

private val WHITESPACE = Regex("\\s+")
private val WEB = Regex("https?://.*", RegexOption.IGNORE_CASE)
private val TRIGGER = Regex("[\\p{L}\\p{N}_-]+")
private val SCHEMES =
    listOf("http://", "https://", "about:", "file://", "data:", "view-source:", "moz-extension://", "hilal-boost://")
private val LOCAL_HOST = Regex("(localhost|\\d{1,3}(\\.\\d{1,3}){3}|\\[[0-9a-f:.]+])(:\\d+)?", RegexOption.IGNORE_CASE)
private val DOMAIN = Regex("([\\p{L}\\p{N}]([\\p{L}\\p{N}_-]*[\\p{L}\\p{N}])?\\.)+(\\p{L}{2,}|xn--[a-z0-9-]+)(:\\d+)?", RegexOption.IGNORE_CASE)
