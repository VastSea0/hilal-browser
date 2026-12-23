package com.vastsea.hilal.search

import androidx.compose.runtime.Immutable
import java.net.URI
import java.net.URLEncoder

@Immutable
data class SearchEngine(
    val name: String,
    val searchUrl: String,
    /** OpenSearch JSON suggestion endpoint; null when the engine has none. */
    val suggestUrl: String?,
)

@Immutable
data class Bang(
    val trigger: String,
    val name: String,
    val urlTemplate: String,
    val homeUrl: String = deriveHomeUrl(urlTemplate),
) {
    companion object {
        fun deriveHomeUrl(template: String): String {
            val cleaned = template.trim().replace("%s", "").replace("{query}", "")
            val parsed = runCatching { URI(cleaned) }.getOrNull()
            if (parsed != null && parsed.scheme != null && parsed.host != null) {
                val portPart = if (parsed.port > 0) ":${parsed.port}" else ""
                return "${parsed.scheme}://${parsed.host}$portPart"
            }
            val withoutQuery = template.substringBefore('?').trimEnd('/')
            return if (withoutQuery.startsWith("http://", true) || withoutQuery.startsWith("https://", true)) {
                val schemeSep = withoutQuery.indexOf("://")
                val hostEnd = withoutQuery.indexOf('/', schemeSep + 3)
                if (hostEnd > 0) withoutQuery.substring(0, hostEnd) else withoutQuery
            } else {
                template
            }
        }
    }
}

object SearchEngines {
    private val builtIn = listOf(
        SearchEngine("DuckDuckGo", "https://duckduckgo.com/?q=%s", "https://duckduckgo.com/ac/?q=%s&type=list"),
        SearchEngine("Google", "https://www.google.com/search?q=%s", "https://suggestqueries.google.com/complete/search?client=firefox&q=%s"),
        SearchEngine("Brave", "https://search.brave.com/search?q=%s", "https://search.brave.com/api/suggest?q=%s"),
        SearchEngine("Bing", "https://www.bing.com/search?q=%s", "https://api.bing.com/osjson.aspx?query=%s"),
        SearchEngine("Ecosia", "https://www.ecosia.org/search?q=%s", "https://ac.ecosia.org/autocomplete?q=%s&type=list"),
        SearchEngine("Startpage", "https://www.startpage.com/do/search?q=%s", null),
        SearchEngine("Yandex", "https://yandex.com/search/?text=%s", "https://suggest.yandex.com/suggest-ff.cgi?part=%s"),
    )

    /** Engines from a live update; one with a built-in name replaces it, others are added. */
    @Volatile
    var live: List<SearchEngine> = emptyList()

    /** User-defined custom engines; override built-in or live engines with the same name. */
    @Volatile
    var custom: List<SearchEngine> = emptyList()

    val builtInNames: Set<String> = builtIn.map { it.name.lowercase() }.toSet()

    val all: List<SearchEngine>
        get() = mergeByKey(
            mergeByKey(builtIn, live) { it.name.lowercase() },
            custom,
        ) { it.name.lowercase() }

    fun byName(name: String): SearchEngine = all.firstOrNull { it.name.equals(name, ignoreCase = true) } ?: all.first()

    fun isValidTemplate(url: String): Boolean {
        val trimmed = url.trim()
        return (trimmed.startsWith("https://", ignoreCase = true) || trimmed.startsWith("http://", ignoreCase = true)) &&
            ("%s" in trimmed || "{query}" in trimmed) &&
            trimmed.none(Char::isWhitespace)
    }
}

/**
 * Built-in bangs aligned 1:1 with desktop `changes/browser/components/hilal/HilalBangs.sys.mjs`,
 * plus Turkish Wikipedia (`!wtr`), OpenStreetMap (`!m`), Google Maps (`!gm`), and MDN (`!mdn`).
 */
object Bangs {
    private val builtIn = listOf(
        Bang("g", "Google", "https://www.google.com/search?q=%s", "https://www.google.com"),
        Bang("google", "Google", "https://www.google.com/search?q=%s", "https://www.google.com"),
        Bang("yt", "YouTube", "https://www.youtube.com/results?search_query=%s", "https://www.youtube.com"),
        Bang("youtube", "YouTube", "https://www.youtube.com/results?search_query=%s", "https://www.youtube.com"),
        Bang("w", "Wikipedia", "https://en.wikipedia.org/wiki/Special:Search?search=%s", "https://www.wikipedia.org"),
        Bang("wikipedia", "Wikipedia", "https://en.wikipedia.org/wiki/Special:Search?search=%s", "https://www.wikipedia.org"),
        Bang("wiki", "Wikipedia", "https://en.wikipedia.org/wiki/Special:Search?search=%s", "https://www.wikipedia.org"),
        Bang("wtr", "Vikipedi", "https://tr.wikipedia.org/wiki/Special:Search?search=%s", "https://tr.wikipedia.org"),
        Bang("d", "DuckDuckGo", "https://duckduckgo.com/?q=%s", "https://duckduckgo.com"),
        Bang("ddg", "DuckDuckGo", "https://duckduckgo.com/?q=%s", "https://duckduckgo.com"),
        Bang("duckduckgo", "DuckDuckGo", "https://duckduckgo.com/?q=%s", "https://duckduckgo.com"),
        Bang("gh", "GitHub", "https://github.com/search?q=%s", "https://github.com"),
        Bang("github", "GitHub", "https://github.com/search?q=%s", "https://github.com"),
        Bang("r", "Reddit", "https://www.reddit.com/search/?q=%s", "https://www.reddit.com"),
        Bang("reddit", "Reddit", "https://www.reddit.com/search/?q=%s", "https://www.reddit.com"),
        Bang("a", "Amazon", "https://www.amazon.com/s?k=%s", "https://www.amazon.com"),
        Bang("amazon", "Amazon", "https://www.amazon.com/s?k=%s", "https://www.amazon.com"),
        Bang("n", "Netflix", "https://www.netflix.com/search?q=%s", "https://www.netflix.com"),
        Bang("netflix", "Netflix", "https://www.netflix.com/search?q=%s", "https://www.netflix.com"),
        Bang("imdb", "IMDb", "https://www.imdb.com/find?q=%s", "https://www.imdb.com"),
        Bang("tr", "Google Translate", "https://translate.google.com/?sl=auto&tl=en&text=%s", "https://translate.google.com"),
        Bang("translate", "Google Translate", "https://translate.google.com/?sl=auto&tl=en&text=%s", "https://translate.google.com"),
        Bang("tw", "Twitter", "https://twitter.com/search?q=%s", "https://twitter.com"),
        Bang("twitter", "Twitter", "https://twitter.com/search?q=%s", "https://twitter.com"),
        Bang("x", "X", "https://x.com/search?q=%s", "https://x.com"),
        Bang("maps", "Google Maps", "https://www.google.com/maps/search/%s", "https://maps.google.com"),
        Bang("gm", "Google Maps", "https://www.google.com/maps/search/%s", "https://maps.google.com"),
        Bang("m", "OpenStreetMap", "https://www.openstreetmap.org/search?query=%s", "https://www.openstreetmap.org"),
        Bang("b", "Bing", "https://www.bing.com/search?q=%s", "https://www.bing.com"),
        Bang("bing", "Bing", "https://www.bing.com/search?q=%s", "https://www.bing.com"),
        Bang("y", "Yahoo", "https://search.yahoo.com/search?p=%s", "https://yahoo.com"),
        Bang("yahoo", "Yahoo", "https://search.yahoo.com/search?p=%s", "https://yahoo.com"),
        Bang("ebay", "eBay", "https://www.ebay.com/sch/i.html?_nkw=%s", "https://www.ebay.com"),
        Bang("wa", "WolframAlpha", "https://www.wolframalpha.com/input?i=%s", "https://www.wolframalpha.com"),
        Bang("wolfram", "WolframAlpha", "https://www.wolframalpha.com/input?i=%s", "https://www.wolframalpha.com"),
        Bang("stack", "Stack Overflow", "https://stackoverflow.com/search?q=%s", "https://stackoverflow.com"),
        Bang("so", "Stack Overflow", "https://stackoverflow.com/search?q=%s", "https://stackoverflow.com"),
        Bang("mdn", "MDN", "https://developer.mozilla.org/search?q=%s", "https://developer.mozilla.org"),
        Bang("twitch", "Twitch", "https://www.twitch.tv/search?term=%s", "https://www.twitch.tv"),
        Bang("pinterest", "Pinterest", "https://www.pinterest.com/search/pins/?q=%s", "https://www.pinterest.com"),
        Bang("spotify", "Spotify", "https://open.spotify.com/search/%s", "https://open.spotify.com"),
        Bang("steam", "Steam", "https://store.steampowered.com/search/?term=%s", "https://store.steampowered.com"),
        Bang("medium", "Medium", "https://medium.com/search?q=%s", "https://medium.com"),
        Bang("quora", "Quora", "https://www.quora.com/search?q=%s", "https://www.quora.com"),
        Bang("facebook", "Facebook", "https://www.facebook.com/search/top/?q=%s", "https://www.facebook.com"),
        Bang("fb", "Facebook", "https://www.facebook.com/search/top/?q=%s", "https://www.facebook.com"),
        Bang("instagram", "Instagram", "https://www.instagram.com/explore/tags/%s", "https://www.instagram.com"),
        Bang("ig", "Instagram", "https://www.instagram.com/explore/tags/%s", "https://www.instagram.com"),
    )

    /** Bangs from a live update; one with a built-in trigger replaces it, others are added. */
    @Volatile
    var live: List<Bang> = emptyList()

    /** User-defined custom bangs; override built-in or live bangs with the same trigger. */
    @Volatile
    var custom: List<Bang> = emptyList()

    val builtInList: List<Bang> get() = builtIn

    val all: List<Bang>
        get() = mergeByKey(
            mergeByKey(builtIn, live) { it.trigger.lowercase() },
            custom,
        ) { it.trigger.lowercase() }

    fun normalizeTrigger(raw: String): String? =
        raw.trim().removePrefix("!").lowercase().takeIf {
            it.isNotEmpty() && it.all { ch -> ch.isLetterOrDigit() || ch == '_' || ch == '-' }
        }

    /** Bangs whose trigger starts with what the user typed after "!". */
    fun matching(input: String): List<Bang> {
        val trimmed = input.trimStart()
        if (!trimmed.startsWith("!") || trimmed.contains(' ')) return emptyList()
        val typed = trimmed.drop(1)
        return all.filter { it.trigger.startsWith(typed, ignoreCase = true) }
    }

    fun parse(input: String): Pair<Bang, String>? {
        val trimmed = input.trim()
        if (trimmed.isEmpty()) return null
        val tokens = trimmed.split(Regex("\\s+"))
        val bangIndex = tokens.indexOfFirst { token ->
            token.length > 1 && token.startsWith("!") &&
                token.drop(1).all { ch -> ch.isLetterOrDigit() || ch == '_' || ch == '-' }
        }
        if (bangIndex < 0) return null
        val triggerCandidate = tokens[bangIndex].drop(1)
        val bang = all.firstOrNull { it.trigger.equals(triggerCandidate, ignoreCase = true) } ?: return null
        val terms = tokens.filterIndexed { idx, _ -> idx != bangIndex }.joinToString(" ")
        return bang to terms
    }
}

object InputResolver {
    private val schemes = listOf("http://", "https://", "about:", "file://", "data:", "view-source:", "moz-extension://", "hilal-boost://")
    private val ipv4Regex = Regex("""^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$""")
    private val domainRegex = Regex("""^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$""")

    /** Turns what the user typed into a URL: a bang (with or without query), an address, or a search. */
    fun resolve(input: String, engine: SearchEngine): String {
        val text = input.trim()
        Bangs.parse(text)?.let { (bang, terms) ->
            return if (terms.isBlank()) {
                bang.homeUrl
            } else {
                val encoded = encode(terms)
                bang.urlTemplate.replace("%s", encoded).replace("{query}", encoded)
            }
        }
        if (schemes.any { text.startsWith(it, ignoreCase = true) }) return text
        if (looksLikeAddress(text)) return "https://$text"
        val encoded = encode(text)
        return engine.searchUrl.replace("%s", encoded).replace("{query}", encoded)
    }

    fun looksLikeAddress(text: String): Boolean {
        if (text.isEmpty() || text.any { it.isWhitespace() }) return false
        val authority = text.substringBefore('/').substringBefore('?').substringBefore('#')
        if (authority.startsWith("[") && authority.contains("]")) return true
        val host = authority.substringBefore(':')
        if (host.equals("localhost", ignoreCase = true)) return true
        if (ipv4Regex.matches(host)) return true
        return domainRegex.matches(host)
    }

    /** The URL as people read it: no scheme, no "www.", no trailing slash. */
    fun displayUrl(url: String): String = url
        .removePrefix("https://").removePrefix("http://").removePrefix("www.")
        .removeSuffix("/")

    fun host(url: String): String {
        val withoutScheme = url.substringAfter("://", missingDelimiterValue = "")
        if (withoutScheme.isNotEmpty()) {
            val host = withoutScheme.substringBefore('/').substringBefore('?').substringBefore('#').substringBefore(':')
            if (host.isNotEmpty()) return host.lowercase().removePrefix("www.")
        }
        return displayUrl(url)
    }

    private fun encode(text: String) = URLEncoder.encode(text, "UTF-8")
}

private fun <T> mergeByKey(base: List<T>, overrides: List<T>, key: (T) -> String): List<T> {
    if (overrides.isEmpty()) return base
    val byKey = overrides.associateBy(key)
    val replaced = base.map { byKey[key(it)] ?: it }
    val baseKeys = base.map(key).toSet()
    return replaced + overrides.filter { key(it) !in baseKeys }
}
