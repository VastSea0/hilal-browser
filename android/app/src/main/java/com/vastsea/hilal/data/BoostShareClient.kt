package com.vastsea.hilal.data

import androidx.compose.runtime.Immutable
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL
import java.net.URLEncoder
import java.util.Locale

sealed interface SharedBoostRef {
    data class RemoteId(val id: String, val baseUrl: String = BoostShareClient.DEFAULT_BASE_URL) : SharedBoostRef
    data class InlineLink(val raw: String) : SharedBoostRef
}

sealed interface ShareBoostOutcome {
    data class WebUrl(val url: String, val id: String) : ShareBoostOutcome
    data class LocalFallback(val url: String) : ShareBoostOutcome
}

@Immutable
data class SharedBoostPreview(
    val id: String?,
    val boost: SiteBoost,
    val author: String?,
    val previewDataUrl: String?,
    val sourceUrl: String,
)

/**
 * Interoperates 1:1 with desktop `HilalShareClient.sys.mjs` and `www/api/boosts.ts`.
 * When `https://hilal-browser.vercel.app/api/boosts` returns 503 (Blob store unconfigured) or
 * the device is offline, falls back cleanly to `hilal-boost://v1/` inline links.
 */
object BoostShareClient {

    const val DEFAULT_BASE_URL = "https://hilal-browser.vercel.app"
    private const val MAX_SHARE_BYTES = 1024 * 1024
    private val BOOST_ID_REGEX = Regex("""^[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$""")
    private val SHARE_PATH_REGEX = Regex("""^/boost/([0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4})/?$""")
    private val SAFE_DATA_IMAGE_REGEX = Regex("""^data:image/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$""")

    /** Shared Boost IDs listed on `www/src/data/boostGallery.ts`. */
    val GALLERY_BOOST_IDS = listOf(
        "XBZ8-AVVH-6W8Q-U2HV",
    )

    /**
     * Built-in Community Boosts showcase so the in-app Community Boosts gallery is rich,
     * instant, and works offline as well as online.
     */
    val COMMUNITY_SHOWCASE: List<SharedBoostPreview> by lazy {
        listOf(
            SharedBoostPreview(
                id = "XBZ8-AVVH-6W8Q-U2HV",
                boost = SiteBoost(
                    id = "gallery-wiki-crescent",
                    host = "wikipedia.org",
                    name = "Calm Crescent Encyclopedia",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 168f,
                    dotDistance = 0.68f,
                    tintBrowser = true,
                    fontChoice = BoostFont.Serif,
                    fontScalePercent = 110,
                    zapSelectors = listOf("#siteNotice", ".mw-editsection"),
                    customCss = CssSnippet.WiderLineSpacing.rule,
                ),
                author = "egehan",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boost/XBZ8-AVVH-6W8Q-U2HV",
            ),
            SharedBoostPreview(
                id = "COMMUNITY-WIKI-NIGHT",
                boost = SiteBoost(
                    id = "gallery-wiki-night",
                    host = "wikipedia.org",
                    name = "Wikipedia Night Owl",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 278f,
                    dotDistance = 0.64f,
                    darkMode = true,
                    tintBrowser = true,
                    nightOnly = true,
                    contrast = 0.78f,
                    zapSelectors = listOf("#siteNotice"),
                ),
                author = "Hilal Community",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boosts",
            ),
            SharedBoostPreview(
                id = "COMMUNITY-GITHUB-CRISP",
                boost = SiteBoost(
                    id = "gallery-github-crisp",
                    host = "github.com",
                    name = "Crisp Code Focus",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 220f,
                    dotDistance = 0.55f,
                    tintBrowser = true,
                    fontChoice = BoostFont.Rounded,
                    customCss = "pre, code, .blob-code-inner { font-size: 13.5px !important; line-height: 1.6 !important; }",
                ),
                author = "Hilal Community",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boosts",
            ),
            SharedBoostPreview(
                id = "COMMUNITY-HN-READER",
                boost = SiteBoost(
                    id = "gallery-hn-reader",
                    host = "news.ycombinator.com",
                    name = "Warm Hacker News",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 32f,
                    dotDistance = 0.58f,
                    tintBrowser = true,
                    fontChoice = BoostFont.Rounded,
                    fontScalePercent = 115,
                    customCss = "#hnmain { width: min(860px, 96vw) !important; border-radius: 16px !important; padding: 8px !important; }",
                ),
                author = "Hilal Community",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boosts",
            ),
            SharedBoostPreview(
                id = "COMMUNITY-REDDIT-CLEAN",
                boost = SiteBoost(
                    id = "gallery-reddit-clean",
                    host = "reddit.com",
                    name = "Quiet Thread Reader",
                    enabled = true,
                    darkMode = true,
                    nightOnly = true,
                    fontChoice = BoostFont.Rounded,
                    fontScalePercent = 105,
                    zapSelectors = listOf("shreddit-experience-tree", "[data-testid=\"frontpage-sidebar\"]"),
                ),
                author = "Hilal Community",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boosts",
            ),
            SharedBoostPreview(
                id = "COMMUNITY-MDN-DOCS",
                boost = SiteBoost(
                    id = "gallery-mdn-docs",
                    host = "developer.mozilla.org",
                    name = "MDN Deep Indigo",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 246f,
                    dotDistance = 0.62f,
                    darkMode = true,
                    tintBrowser = true,
                    fontScalePercent = 105,
                    customCss = CssSnippet.RoundedCards.rule,
                ),
                author = "Hilal Community",
                previewDataUrl = null,
                sourceUrl = "$DEFAULT_BASE_URL/boosts",
            ),
        )
    }

    fun buildUploadDocument(boost: SiteBoost, author: String? = null): JSONObject {
        val domain = BoostRepository.normalizeHost(boost.host) ?: boost.host
        return JSONObject().apply {
            put("version", "1")
            put(
                "shared",
                JSONObject().apply {
                    put("type", "boost")
                    put("name", boost.name.take(200))
                    put("domain", domain)
                    if (!author.isNullOrBlank()) {
                        put("author", author.trim().take(200))
                    }
                    put("boostData", BoostRepository.toBoostDataJson(boost))
                },
            )
        }
    }

    fun parseShareReference(rawInput: String?): SharedBoostRef? {
        val text = rawInput?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        if (text.startsWith(BoostRepository.SHARE_PREFIX)) {
            return SharedBoostRef.InlineLink(text)
        }
        if (BOOST_ID_REGEX.matches(text.uppercase(Locale.ROOT))) {
            return SharedBoostRef.RemoteId(text.uppercase(Locale.ROOT))
        }
        val uri = runCatching { URI(text) }.getOrNull() ?: return null
        val scheme = uri.scheme?.lowercase(Locale.ROOT) ?: return null
        if (scheme != "https" && scheme != "http") return null
        val host = uri.host?.lowercase(Locale.ROOT) ?: return null
        val path = uri.path ?: return null
        val match = SHARE_PATH_REGEX.matchEntire(path) ?: return null
        val id = match.groupValues[1].uppercase(Locale.ROOT)
        if (!BOOST_ID_REGEX.matches(id)) return null
        val portSuffix = if (uri.port > 0) ":${uri.port}" else ""
        val origin = "$scheme://$host$portSuffix"
        return if (host == "hilal-browser.vercel.app" || host == "localhost" || host.endsWith(".vercel.app")) {
            SharedBoostRef.RemoteId(id = id, baseUrl = origin)
        } else {
            null
        }
    }

    fun parseApiResponse(rawJson: String, idHint: String? = null, sourceUrl: String = DEFAULT_BASE_URL): SharedBoostPreview? =
        runCatching {
            val root = JSONObject(rawJson)
            val dataObj = root.optJSONObject("data") ?: root
            val shared = dataObj.optJSONObject("shared") ?: return null
            if (shared.optString("type") != "boost") return null
            val domain = BoostRepository.normalizeHost(shared.optString("domain"))
                ?.takeIf { '.' in it }
                ?: return null
            val name = shared.optString("name").trim().take(200).ifEmpty { return null }
            val boostData = shared.optJSONObject("boostData") ?: return null
            val id = root.optString("id").takeIf { it.isNotBlank() } ?: idHint
            val author = shared.optString("author").trim().ifEmpty {
                root.optString("name").trim()
            }.takeIf { it.isNotEmpty() }
            val preview = shared.optString("preview").takeIf {
                it.length <= 768 * 1024 && SAFE_DATA_IMAGE_REGEX.matches(it)
            }
            val boost = BoostRepository.fromBoostDataJson(
                host = domain,
                data = boostData,
                nameOverride = name,
            )
            SharedBoostPreview(
                id = id,
                boost = boost,
                author = author,
                previewDataUrl = preview,
                sourceUrl = sourceUrl,
            )
        }.getOrNull()

    suspend fun share(
        boost: SiteBoost,
        author: String? = null,
        baseUrl: String = DEFAULT_BASE_URL,
    ): ShareBoostOutcome = withContext(Dispatchers.IO) {
        val doc = buildUploadDocument(boost, author)
        val payloadBytes = doc.toString().toByteArray(Charsets.UTF_8)
        if (payloadBytes.size <= MAX_SHARE_BYTES && '.' in boost.host) {
            val cleanBase = baseUrl.trimEnd('/')
            val endpoint = buildString {
                append("$cleanBase/api/boosts")
                if (!author.isNullOrBlank()) {
                    append("?name=")
                    append(URLEncoder.encode(author.trim().take(200), "UTF-8"))
                }
            }
            val webOutcome = runCatching {
                val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 7_500
                    readTimeout = 7_500
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                    setRequestProperty("Accept", "application/json")
                }
                try {
                    conn.outputStream.use { it.write(payloadBytes) }
                    if (conn.responseCode in 200..299) {
                        val body = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                        val json = JSONObject(body)
                        val id = json.optString("id").uppercase(Locale.ROOT)
                        val webPath = json.optString("webUrl").ifBlank { "/boost/$id" }
                        if (BOOST_ID_REGEX.matches(id)) {
                            ShareBoostOutcome.WebUrl("$cleanBase$webPath", id)
                        } else null
                    } else null
                } finally {
                    conn.disconnect()
                }
            }.getOrNull()
            if (webOutcome != null) return@withContext webOutcome
        }
        ShareBoostOutcome.LocalFallback(BoostRepository.encodeShareLink(boost))
    }

    suspend fun resolve(ref: SharedBoostRef, fallbackHost: String? = null): SharedBoostPreview? =
        when (ref) {
            is SharedBoostRef.InlineLink -> {
                val boost = BoostRepository.decodeShareLink(ref.raw, fallbackHost = fallbackHost) ?: return null
                SharedBoostPreview(
                    id = null,
                    boost = boost,
                    author = null,
                    previewDataUrl = null,
                    sourceUrl = ref.raw,
                )
            }
            is SharedBoostRef.RemoteId -> withContext(Dispatchers.IO) {
                val cleanBase = ref.baseUrl.trimEnd('/')
                val urls = listOf(
                    "$cleanBase/api/boosts?id=${URLEncoder.encode(ref.id, "UTF-8")}",
                    "$cleanBase/api/boosts/${URLEncoder.encode(ref.id, "UTF-8")}",
                )
                for (endpoint in urls) {
                    val fetched = runCatching {
                        val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                            requestMethod = "GET"
                            connectTimeout = 7_500
                            readTimeout = 7_500
                            setRequestProperty("Accept", "application/json")
                        }
                        try {
                            if (conn.responseCode == HttpURLConnection.HTTP_OK) {
                                val body = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                                parseApiResponse(body, idHint = ref.id, sourceUrl = "$cleanBase/boost/${ref.id}")
                            } else null
                        } finally {
                            conn.disconnect()
                        }
                    }.getOrNull()
                    if (fetched != null) return@withContext fetched
                }
                // Fallback to built-in showcase if the ID matches a known gallery item while offline or 503.
                COMMUNITY_SHOWCASE.firstOrNull { it.id == ref.id }
            }
        }
}
