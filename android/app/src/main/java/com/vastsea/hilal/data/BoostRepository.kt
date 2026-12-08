package com.vastsea.hilal.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.Immutable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import org.json.JSONArray
import org.json.JSONObject
import java.util.Base64
import java.util.Locale
import java.util.UUID
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

enum class BoostFont(val id: String, val cssStack: String) {
    Original("original", ""),
    System("system", "system-ui, -apple-system, Roboto, sans-serif"),
    Serif("serif", "Charter, \"Iowan Old Style\", Georgia, serif"),
    Georgia("georgia", "Georgia, \"Times New Roman\", serif"),
    Rounded("rounded", "\"Google Sans\", \"Google Sans Flex\", \"Nunito\", system-ui, sans-serif"),
    Mono("mono", "\"Google Sans Code\", \"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, monospace");

    companion object {
        fun fromCssOrId(raw: String?): BoostFont {
            val clean = raw?.trim().orEmpty()
            if (clean.isEmpty()) return Original
            entries.firstOrNull { it.id.equals(clean, ignoreCase = true) }?.let { return it }
            val lower = clean.lowercase(Locale.ROOT)
            return when {
                "charter" in lower || "iowan" in lower -> Serif
                "georgia" in lower || "times" in lower -> Georgia
                "google sans code" in lower || "mono" in lower || "menlo" in lower || "consolas" in lower -> Mono
                "google sans" in lower || "nunito" in lower || "rounded" in lower -> Rounded
                "system-ui" in lower || "roboto" in lower -> System
                else -> Original
            }
        }
    }
}

enum class BoostTextCase(val cssValue: String) {
    None("none"),
    Capitalize("capitalize"),
    Uppercase("uppercase"),
    Lowercase("lowercase");

    companion object {
        fun fromCss(raw: String?): BoostTextCase =
            entries.firstOrNull { it.cssValue.equals(raw?.trim(), ignoreCase = true) } ?: None
    }
}

enum class BoostPreset {
    CalmReading,
    NightOwl,
    BigType,
}

enum class CssSnippet(val id: String, val rule: String) {
    HideStickyBars("sticky", "header[style*=\"sticky\"], header[style*=\"fixed\"], [class*=\"sticky\"], [class*=\"floating-bar\"] { position: static !important; }"),
    ReadingWidth("reading", "article, main, [role=\"main\"] { max-width: 68ch !important; margin-inline: auto !important; line-height: 1.75 !important; }"),
    CalmMotion("motion", "*, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }"),
    HideOverlays("overlays", "[class*=\"newsletter\"], [class*=\"paywall-banner\"], [class*=\"cookie-banner\"], [id*=\"cookie-banner\"] { display: none !important; }"),
    HideCitations("refs", "sup.reference, .mw-cite-backlink { display: none !important; }"),
    HideEditLinks("edits", ".mw-editsection, [class*=\"edit-link\"] { display: none !important; }"),
    WiderLineSpacing("spacing", "article p, main p, p { line-height: 1.85 !important; }"),
    RoundedCards("cards", "aside, .infobox, table, pre, figure { border-radius: 14px !important; overflow: hidden; }"),
}

@Immutable
data class SiteBoost(
    val id: String = UUID.randomUUID().toString(),
    val host: String,
    val name: String = DEFAULT_BOOST_NAME,
    val enabled: Boolean = true,
    val enableColorBoost: Boolean = false,
    val dotAngleDeg: Float = DEFAULT_HUE_DEG,
    val dotDistance: Float = DEFAULT_DISTANCE,
    val secondaryDotAngleDegDelta: Float = DEFAULT_SECONDARY_DELTA_DEG,
    /** Smart Invert: darkens bright surfaces while preserving images, video, canvas, and SVGs. */
    val darkMode: Boolean = false,
    /** Follows the active workspace's accent color instead of the fixed wheel hue. */
    val autoTheme: Boolean = false,
    /** Tints the Hilal browser shell with this Boost's color while the site is open. */
    val tintBrowser: Boolean = false,
    /** Applies this Boost only while the browser is in dark theme. */
    val nightOnly: Boolean = false,
    val contrast: Float = DEFAULT_CONTRAST,
    val brightness: Float = DEFAULT_BRIGHTNESS,
    val saturation: Float = DEFAULT_SATURATION,
    val fontChoice: BoostFont = BoostFont.Original,
    val customFontFamily: String = "",
    val fontScalePercent: Int = 100,
    val textCase: BoostTextCase = BoostTextCase.None,
    val zapSelectors: List<String> = emptyList(),
    val focusSelectors: List<String> = emptyList(),
    val customCss: String = "",
) {
    val smartInvert: Boolean get() = darkMode

    val effectiveFontFamily: String
        get() = customFontFamily.trim().ifEmpty { fontChoice.cssStack }

    val hasColorAdjustments: Boolean
        get() = abs(contrast - DEFAULT_CONTRAST) > 0.01f ||
            abs(brightness - DEFAULT_BRIGHTNESS) > 0.01f ||
            abs(saturation - DEFAULT_SATURATION) > 0.01f

    val hasActiveChanges: Boolean
        get() = enableColorBoost ||
            autoTheme ||
            darkMode ||
            hasColorAdjustments ||
            effectiveFontFamily.isNotEmpty() ||
            fontScalePercent != 100 ||
            textCase != BoostTextCase.None ||
            zapSelectors.isNotEmpty() ||
            focusSelectors.isNotEmpty() ||
            customCss.isNotBlank()

    fun primaryAccentArgb(workspaceHueDeg: Float? = null): Long {
        val hue = if (autoTheme && workspaceHueDeg != null) workspaceHueDeg else dotAngleDeg
        val sat = (0.35f + 0.55f * dotDistance.coerceIn(0f, 1f)).coerceIn(0.2f, 0.92f)
        return hslToArgb(((hue % 360f) + 360f) % 360f, sat, 0.52f)
    }

    companion object {
        const val DEFAULT_BOOST_NAME = "My Boost"
        const val DEFAULT_HUE_DEG = 210f
        const val DEFAULT_DISTANCE = 0.65f
        const val DEFAULT_SECONDARY_DELTA_DEG = 55f
        const val DEFAULT_CONTRAST = 0.75f
        const val DEFAULT_BRIGHTNESS = 0.5f
        const val DEFAULT_SATURATION = 0.5f

        internal fun hslToArgb(hDeg: Float, s: Float, l: Float): Long {
            val c = (1f - abs(2f * l - 1f)) * s
            val x = c * (1f - abs((hDeg / 60f) % 2f - 1f))
            val m = l - c / 2f
            val (r1, g1, b1) = when {
                hDeg < 60f -> Triple(c, x, 0f)
                hDeg < 120f -> Triple(x, c, 0f)
                hDeg < 180f -> Triple(0f, c, x)
                hDeg < 240f -> Triple(0f, x, c)
                hDeg < 300f -> Triple(x, 0f, c)
                else -> Triple(c, 0f, x)
            }
            val r = ((r1 + m) * 255f).roundToInt().coerceIn(0, 255)
            val g = ((g1 + m) * 255f).roundToInt().coerceIn(0, 255)
            val b = ((b1 + m) * 255f).roundToInt().coerceIn(0, 255)
            return (0xFFL shl 24) or (r.toLong() shl 16) or (g.toLong() shl 8) or b.toLong()
        }
    }
}

class BoostRepository(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("hilal_boosts_prefs", Context.MODE_PRIVATE)
    private val _allBoosts = MutableStateFlow(loadInitialBoosts())
    val allBoosts: StateFlow<List<SiteBoost>> = _allBoosts.asStateFlow()

    private val _boosts = MutableStateFlow(indexPrimaryByHost(_allBoosts.value))
    /** Primary Boost per host (active one preferred), kept for quick lookup. */
    val boosts: StateFlow<Map<String, SiteBoost>> = _boosts.asStateFlow()

    private fun loadInitialBoosts(): List<SiteBoost> {
        val v2Raw = prefs.getString(KEY_BOOSTS_V2, null)
        if (!v2Raw.isNullOrBlank()) {
            return decodeAllV2(v2Raw)
        }
        val v1Raw = prefs.getString(KEY_BOOSTS_LEGACY_V1, null)
        if (!v1Raw.isNullOrBlank()) {
            val migrated = decodeAll(v1Raw).values.toList()
            if (migrated.isNotEmpty()) {
                prefs.edit()
                    .putString(KEY_BOOSTS_V2, encodeAllV2(migrated))
                    .remove(KEY_BOOSTS_LEGACY_V1)
                    .apply()
            }
            return migrated
        }
        return emptyList()
    }

    fun boostsForHost(rawHost: String?): List<SiteBoost> {
        val normalized = normalizeHost(rawHost) ?: return emptyList()
        return _allBoosts.value.filter { hostMatches(normalized, it.host) }
    }

    fun forHost(rawHost: String?): SiteBoost? {
        val list = boostsForHost(rawHost)
        return list.firstOrNull { it.enabled } ?: list.firstOrNull()
    }

    fun byId(id: String): SiteBoost? = _allBoosts.value.firstOrNull { it.id == id }

    fun activeBrowserTintForHost(
        rawHost: String?,
        isDarkTheme: Boolean,
        workspaceHueDeg: Float? = null,
    ): Long? {
        val list = boostsForHost(rawHost)
        val tinting = list.lastOrNull { boost ->
            boost.enabled &&
                boost.tintBrowser &&
                (boost.enableColorBoost || boost.autoTheme) &&
                (!boost.nightOnly || isDarkTheme)
        } ?: return null
        return tinting.primaryAccentArgb(workspaceHueDeg)
    }

    fun createPreset(rawHost: String, preset: BoostPreset, customName: String? = null): SiteBoost? {
        val normalized = normalizeHost(rawHost) ?: return null
        val boost = buildPreset(normalized, preset, customName)
        upsert(boost)
        return boost
    }

    fun upsert(boost: SiteBoost, keepEvenIfEmpty: Boolean = false) {
        val normalized = normalizeHost(boost.host) ?: return
        val cleaned = sanitize(boost.copy(host = normalized))
        updateList { current ->
            val index = current.indexOfFirst { it.id == cleaned.id }
            when {
                !cleaned.hasActiveChanges && !keepEvenIfEmpty -> {
                    if (index >= 0) current.filterNot { it.id == cleaned.id } else current
                }
                index >= 0 -> current.toMutableList().apply { set(index, cleaned) }
                else -> current + cleaned
            }
        }
    }

    fun setBoostEnabled(id: String, enabled: Boolean) {
        val target = byId(id) ?: return
        upsert(target.copy(enabled = enabled), keepEvenIfEmpty = true)
    }

    fun renameBoost(id: String, newName: String) {
        val target = byId(id) ?: return
        val cleanName = newName.trim().take(120).ifEmpty { SiteBoost.DEFAULT_BOOST_NAME }
        upsert(target.copy(name = cleanName), keepEvenIfEmpty = true)
    }

    fun removeById(id: String) {
        updateList { current -> current.filterNot { it.id == id } }
    }

    fun appendZapSelector(rawHost: String, selector: String, boostId: String? = null): SiteBoost? {
        val normalized = normalizeHost(rawHost) ?: return null
        val cleanSelector = selector.trim().takeIf { it.isNotEmpty() } ?: return null
        val existing = boostId?.let(::byId)
            ?: boostsForHost(normalized).firstOrNull { it.enabled }
            ?: boostsForHost(normalized).firstOrNull()
            ?: SiteBoost(host = normalized)
        val updated = existing.copy(
            enabled = true,
            zapSelectors = (existing.zapSelectors + cleanSelector).distinct(),
        )
        upsert(updated)
        return updated
    }

    fun removeLastZapSelector(rawHost: String, selector: String? = null, boostId: String? = null) {
        val normalized = normalizeHost(rawHost) ?: return
        val existing = boostId?.let(::byId)
            ?: boostsForHost(normalized).firstOrNull { it.zapSelectors.isNotEmpty() }
            ?: return
        val nextSelectors = if (selector != null) {
            existing.zapSelectors - selector
        } else {
            existing.zapSelectors.dropLast(1)
        }
        upsert(existing.copy(zapSelectors = nextSelectors))
    }

    fun clearZapSelectors(rawHost: String, boostId: String? = null) {
        val normalized = normalizeHost(rawHost) ?: return
        val existing = boostId?.let(::byId) ?: forHost(normalized) ?: return
        upsert(existing.copy(zapSelectors = emptyList()))
    }

    fun setFocusSelectors(rawHost: String, selectors: List<String>, boostId: String? = null): SiteBoost? {
        val normalized = normalizeHost(rawHost) ?: return null
        val cleanList = selectors.map { it.trim() }.filter { it.isNotEmpty() }.distinct()
        val existing = boostId?.let(::byId)
            ?: boostsForHost(normalized).firstOrNull { it.enabled }
            ?: boostsForHost(normalized).firstOrNull()
            ?: SiteBoost(host = normalized)
        val updated = existing.copy(
            enabled = if (cleanList.isNotEmpty()) true else existing.enabled,
            focusSelectors = cleanList,
        )
        upsert(updated)
        return updated
    }

    fun remove(rawHost: String) {
        val normalized = normalizeHost(rawHost) ?: return
        updateList { current -> current.filterNot { it.host == normalized } }
    }

    private fun updateList(transform: (List<SiteBoost>) -> List<SiteBoost>) {
        _allBoosts.update { current ->
            val next = transform(current)
            _boosts.value = indexPrimaryByHost(next)
            prefs.edit().putString(KEY_BOOSTS_V2, encodeAllV2(next)).apply()
            next
        }
    }

    companion object {
        private const val KEY_BOOSTS_LEGACY_V1 = "site_boosts_v1"
        private const val KEY_BOOSTS_V2 = "site_boosts_v2_json"
        const val MIN_FONT_SCALE = 70
        const val MAX_FONT_SCALE = 180
        const val SHARE_PREFIX = "hilal-boost://v1/"

        private fun indexPrimaryByHost(list: List<SiteBoost>): Map<String, SiteBoost> {
            val map = LinkedHashMap<String, SiteBoost>()
            for (boost in list) {
                val cur = map[boost.host]
                if (cur == null || (!cur.enabled && boost.enabled)) {
                    map[boost.host] = boost
                }
            }
            return map
        }

        fun sanitize(boost: SiteBoost): SiteBoost = boost.copy(
            name = boost.name.trim().take(120).ifEmpty { SiteBoost.DEFAULT_BOOST_NAME },
            dotAngleDeg = ((boost.dotAngleDeg % 360f) + 360f) % 360f,
            dotDistance = boost.dotDistance.coerceIn(0f, 1f),
            secondaryDotAngleDegDelta = boost.secondaryDotAngleDegDelta.coerceIn(-180f, 180f),
            contrast = boost.contrast.coerceIn(0.25f, 1.25f),
            brightness = boost.brightness.coerceIn(0.15f, 0.85f),
            saturation = boost.saturation.coerceIn(0f, 1f),
            fontScalePercent = boost.fontScalePercent.coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE),
            zapSelectors = boost.zapSelectors.map { it.trim() }.filter { it.isNotEmpty() && '{' !in it && '}' !in it }.distinct(),
            focusSelectors = boost.focusSelectors.map { it.trim() }.filter { it.isNotEmpty() && '{' !in it && '}' !in it }.distinct(),
            customCss = boost.customCss.trim(),
        )

        fun buildPreset(host: String, preset: BoostPreset, customName: String? = null): SiteBoost {
            val cleanHost = normalizeHost(host) ?: host
            return when (preset) {
                BoostPreset.CalmReading -> SiteBoost(
                    host = cleanHost,
                    name = customName ?: "Calm reading",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 168f,
                    dotDistance = 0.68f,
                    tintBrowser = true,
                    contrast = 0.72f,
                    brightness = 0.5f,
                    saturation = 0.5f,
                )
                BoostPreset.NightOwl -> SiteBoost(
                    host = cleanHost,
                    name = customName ?: "Night owl",
                    enabled = true,
                    enableColorBoost = true,
                    dotAngleDeg = 282f,
                    dotDistance = 0.66f,
                    darkMode = true,
                    tintBrowser = true,
                    nightOnly = true,
                    contrast = 0.76f,
                    brightness = 0.48f,
                    saturation = 0.5f,
                )
                BoostPreset.BigType -> SiteBoost(
                    host = cleanHost,
                    name = customName ?: "Big type",
                    enabled = true,
                    fontChoice = BoostFont.Serif,
                    fontScalePercent = 115,
                    customCss = CssSnippet.WiderLineSpacing.rule,
                )
            }
        }

        fun normalizeHost(raw: String?): String? {
            val clean = raw?.trim()?.lowercase(Locale.ROOT)
                ?.removePrefix("https://")
                ?.removePrefix("http://")
                ?.substringBefore('/')
                ?.substringBefore('?')
                ?.substringBefore('#')
                ?.substringBefore(':')
                ?.removePrefix("www.")
                ?.trim('.')
                .orEmpty()
            return clean.takeIf { it.isNotEmpty() }
        }

        fun hostMatches(tabHost: String?, boostHost: String?): Boolean {
            val a = normalizeHost(tabHost) ?: return false
            val b = normalizeHost(boostHost) ?: return false
            return a == b || a.endsWith(".$b")
        }

        fun matchPatternsForHost(host: String): List<String> {
            val clean = normalizeHost(host) ?: return emptyList()
            return listOf("*://$clean/*", "*://*.$clean/*")
        }

        fun compileDomainCss(
            boosts: List<SiteBoost>,
            isDarkTheme: Boolean = true,
            workspaceHueDeg: Float? = null,
        ): String = boosts
            .map { compileCss(it, isDarkTheme = isDarkTheme, workspaceHueDeg = workspaceHueDeg) }
            .filter { it.isNotEmpty() }
            .joinToString("\n\n")

        fun compileCss(
            boost: SiteBoost,
            isDarkTheme: Boolean = true,
            workspaceHueDeg: Float? = null,
        ): String {
            if (!boost.enabled || !boost.hasActiveChanges) return ""
            if (boost.nightOnly && !isDarkTheme) return ""

            val sb = StringBuilder()

            // 1. Font scale
            if (boost.fontScalePercent != 100) {
                val pct = boost.fontScalePercent.coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE)
                sb.appendLine(
                    "html { font-size: ${pct}% !important; text-size-adjust: ${pct}% !important; -webkit-text-size-adjust: ${pct}% !important; }",
                )
            }

            // 2. Color Boost / Auto Theme / Smart Invert / Adjustments
            val hasColorTheme = boost.enableColorBoost || boost.autoTheme
            val hue = if (boost.autoTheme && workspaceHueDeg != null) {
                ((workspaceHueDeg % 360f) + 360f) % 360f
            } else {
                ((boost.dotAngleDeg % 360f) + 360f) % 360f
            }
            val linkHue = (hue + boost.secondaryDotAngleDegDelta + 360f) % 360f
            val k = boost.dotDistance.coerceIn(0f, 1f)
            val bShift = (boost.brightness - SiteBoost.DEFAULT_BRIGHTNESS) * 0.14f
            val cDelta = (boost.contrast - SiteBoost.DEFAULT_CONTRAST) * 0.22f

            if (hasColorTheme && boost.darkMode) {
                val bgL = (0.185f + bShift).coerceIn(0.11f, 0.27f)
                val boxL = (bgL + 0.048f).coerceIn(0.16f, 0.33f)
                val textL = (0.91f + cDelta * 0.5f).coerceIn(0.84f, 0.98f)
                val mutedL = (0.75f + cDelta * 0.35f).coerceIn(0.66f, 0.86f)
                val lineL = (bgL + 0.14f).coerceIn(0.26f, 0.44f)
                sb.appendLine(
                    ":root { color-scheme: dark !important; " +
                        "--hilal-bg: oklch(${fmt(bgL)} ${fmt(0.034f * k)} ${fmt(hue)}); " +
                        "--hilal-box: oklch(${fmt(boxL)} ${fmt(0.044f * k)} ${fmt(hue)}); " +
                        "--hilal-text: oklch(${fmt(textL)} ${fmt(0.024f * k)} ${fmt(hue)}); " +
                        "--hilal-muted: oklch(${fmt(mutedL)} ${fmt(0.036f * k)} ${fmt(hue)}); " +
                        "--hilal-link: oklch(0.810 ${fmt(0.05f + 0.11f * k)} ${fmt(linkHue)}); " +
                        "--hilal-line: oklch(${fmt(lineL)} ${fmt(0.044f * k)} ${fmt(hue)}); }",
                )
                sb.appendLine(
                    "html, body { background-color: var(--hilal-bg) !important; color: var(--hilal-text) !important; }",
                )
                sb.appendLine(
                    "main, article, section, header, footer, nav, aside, div:not([style*=\"background-image\"]), table, tr, td, th, ul, ol, li, dl, dd, dt, blockquote, pre, code, form, input, textarea, select { " +
                        "border-color: var(--hilal-line) !important; }",
                )
                sb.appendLine(
                    "header, nav, aside, table, pre, code, blockquote, input, textarea, select, [class*=\"card\"], [class*=\"infobox\"], [class*=\"sidebar\"] { " +
                        "background-color: var(--hilal-box) !important; color: var(--hilal-text) !important; }",
                )
                sb.appendLine(
                    "p, span, li, td, th, dd, dt, label, small, figcaption { color: var(--hilal-text) !important; }",
                )
                sb.appendLine(
                    "h1, h2, h3, h4, h5, h6 { color: oklch(0.965 ${fmt(0.028f * k)} ${fmt(hue)}) !important; }",
                )
                sb.appendLine(
                    "a, a * { color: var(--hilal-link) !important; }",
                )
            } else if (hasColorTheme) {
                val bgL = (0.968f + bShift).coerceIn(0.90f, 0.992f)
                val boxL = (bgL - 0.042f).coerceIn(0.84f, 0.955f)
                val textL = (0.24f - cDelta).coerceIn(0.12f, 0.34f)
                val lineL = (bgL - 0.12f).coerceIn(0.74f, 0.89f)
                sb.appendLine(
                    ":root { " +
                        "--hilal-bg: oklch(${fmt(bgL)} ${fmt(0.030f * k)} ${fmt(hue)}); " +
                        "--hilal-box: oklch(${fmt(boxL)} ${fmt(0.046f * k)} ${fmt(hue)}); " +
                        "--hilal-text: oklch(${fmt(textL)} ${fmt(0.046f * k)} ${fmt(hue)}); " +
                        "--hilal-link: oklch(0.410 ${fmt(0.055f + 0.125f * k)} ${fmt(linkHue)}); " +
                        "--hilal-line: oklch(${fmt(lineL)} ${fmt(0.050f * k)} ${fmt(hue)}); }",
                )
                sb.appendLine(
                    "html, body { background-color: var(--hilal-bg) !important; color: var(--hilal-text) !important; }",
                )
                sb.appendLine(
                    "header, nav, aside, table, pre, code, blockquote, [class*=\"card\"], [class*=\"infobox\"] { " +
                        "background-color: var(--hilal-box) !important; border-color: var(--hilal-line) !important; }",
                )
                sb.appendLine("p, li, td, th, dd, dt, blockquote { color: var(--hilal-text) !important; }")
                sb.appendLine("h1, h2, h3, h4, h5, h6 { color: oklch(${fmt((textL - 0.05f).coerceAtLeast(0.10f))} ${fmt(0.075f * k)} ${fmt(hue)}) !important; }")
                sb.appendLine("a, a * { color: var(--hilal-link) !important; }")
            } else if (boost.darkMode) {
                val filterParts = ArrayList<String>(4)
                filterParts.add("invert(0.92)")
                filterParts.add("hue-rotate(180deg)")
                if (abs(boost.contrast - SiteBoost.DEFAULT_CONTRAST) > 0.01f) {
                    val cFactor = (1f + (boost.contrast - SiteBoost.DEFAULT_CONTRAST) * 0.8f).coerceIn(0.6f, 1.5f)
                    filterParts.add("contrast(${fmt(cFactor)})")
                }
                if (abs(boost.brightness - SiteBoost.DEFAULT_BRIGHTNESS) > 0.01f) {
                    val bFactor = (1f + (boost.brightness - SiteBoost.DEFAULT_BRIGHTNESS) * 0.7f).coerceIn(0.6f, 1.4f)
                    filterParts.add("brightness(${fmt(bFactor)})")
                }
                sb.appendLine(
                    "html { filter: ${filterParts.joinToString(" ")} !important; background-color: #111111 !important; color-scheme: dark !important; }",
                )
                val mediaSat = if (abs(boost.saturation - SiteBoost.DEFAULT_SATURATION) > 0.01f) {
                    val sFactor = (boost.saturation * 2f).coerceIn(0f, 2f)
                    " saturate(${fmt(sFactor)})"
                } else ""
                sb.appendLine(
                    "img, video, picture, canvas, svg, [style*=\"background-image\"] { filter: invert(1) hue-rotate(180deg)$mediaSat !important; }",
                )
            } else if (boost.hasColorAdjustments) {
                val filters = ArrayList<String>(3)
                if (abs(boost.contrast - SiteBoost.DEFAULT_CONTRAST) > 0.01f) {
                    filters.add("contrast(${fmt((1f + (boost.contrast - SiteBoost.DEFAULT_CONTRAST) * 0.8f).coerceIn(0.6f, 1.5f))})")
                }
                if (abs(boost.brightness - SiteBoost.DEFAULT_BRIGHTNESS) > 0.01f) {
                    filters.add("brightness(${fmt((1f + (boost.brightness - SiteBoost.DEFAULT_BRIGHTNESS) * 0.7f).coerceIn(0.6f, 1.4f))})")
                }
                if (filters.isNotEmpty()) {
                    sb.appendLine("html { filter: ${filters.joinToString(" ")} !important; }")
                }
            }

            if (hasColorTheme && abs(boost.saturation - SiteBoost.DEFAULT_SATURATION) > 0.01f) {
                val sFactor = (boost.saturation * 2f).coerceIn(0f, 2f)
                sb.appendLine(
                    "img, video, picture, canvas, svg { filter: saturate(${fmt(sFactor)}) !important; }",
                )
            }

            // 3. Typography (Font family & Text case)
            val fontStack = boost.effectiveFontFamily
            val hasFont = fontStack.isNotEmpty()
            val hasCase = boost.textCase != BoostTextCase.None
            if (hasFont || hasCase) {
                sb.appendLine("body *:not(.google-symbols, .material-symbols-outlined, .material-icons, gf-load-icon-font, mat-icon, .google-material-icons) {")
                if (hasFont) sb.appendLine("  font-family: $fontStack !important;")
                if (hasCase) sb.appendLine("  text-transform: ${boost.textCase.cssValue} !important;")
                sb.appendLine("}")
            }

            // 4. Focus mode (:has isolation matching desktop HilalBoostStyles.sys.mjs)
            if (boost.focusSelectors.isNotEmpty()) {
                val cleanFocus = boost.focusSelectors.filter { '{' !in it && '}' !in it }
                if (cleanFocus.isNotEmpty()) {
                    val focused = ":is(${cleanFocus.joinToString(", ")})"
                    sb.appendLine("html:has($focused) { overflow: auto !important; height: auto !important; }")
                    sb.appendLine(
                        "html:has($focused) body { display: flex !important; flex-direction: column !important; align-items: center !important; " +
                            "box-sizing: border-box !important; min-height: 100vh !important; height: auto !important; margin: 0 !important; padding: 24px 12px 96px !important; }",
                    )
                    sb.appendLine("html:has($focused) $focused { width: 100% !important; max-width: min(760px, 94vw) !important; }")
                    sb.appendLine("html:has($focused) body *:has($focused) { display: contents !important; }")
                    sb.appendLine("html:has($focused) body *:not($focused, $focused *, :has($focused), #__hilal_zapper_bar__, #__hilal_zapper_bar__ *) { display: none !important; }")
                }
            }

            // 5. Zapped elements
            if (boost.zapSelectors.isNotEmpty()) {
                boost.zapSelectors.forEach { selector ->
                    if ('{' !in selector && '}' !in selector) {
                        sb.append(selector).appendLine(" { display: none !important; }")
                    }
                }
            }

            // 6. User Custom CSS
            if (boost.customCss.isNotBlank()) {
                sb.appendLine(boost.customCss)
            }
            return sb.toString().trim()
        }

        private fun fmt(v: Float): String = String.format(Locale.US, "%.3f", v)

        fun toBoostDataJson(boost: SiteBoost): JSONObject {
            val rad = Math.toRadians(boost.dotAngleDeg.toDouble())
            val dist = boost.dotDistance.coerceIn(0f, 1f).toDouble()
            val dotX = (0.5 + 0.5 * dist * cos(rad)).coerceIn(0.0, 1.0)
            val dotY = (0.5 + 0.5 * dist * sin(rad)).coerceIn(0.0, 1.0)
            val secRad = Math.toRadians((boost.dotAngleDeg + boost.secondaryDotAngleDegDelta).toDouble())
            val secX = (0.5 + 0.35 * cos(secRad)).coerceIn(0.0, 1.0)
            val secY = (0.5 + 0.35 * sin(secRad)).coerceIn(0.0, 1.0)

            return JSONObject().apply {
                put("boostName", boost.name.take(200))
                put("dotAngleDeg", boost.dotAngleDeg.toDouble())
                put("dotDistance", boost.dotDistance.toDouble())
                put("dotPos", JSONObject().put("x", dotX).put("y", dotY))
                put("secondaryDotAngleDegDelta", boost.secondaryDotAngleDegDelta.toDouble())
                put("secondaryDotPos", JSONObject().put("x", secX).put("y", secY))
                put("brightness", boost.brightness.toDouble())
                put("saturation", boost.saturation.toDouble())
                put("contrast", boost.contrast.toDouble())
                put("sizeOverride", boost.fontScalePercent / 100.0)
                put("enableColorBoost", boost.enableColorBoost)
                put("smartInvert", boost.darkMode)
                put("autoTheme", boost.autoTheme)
                put("tintBrowser", boost.tintBrowser)
                put("nightOnly", boost.nightOnly)
                put("changeWasMade", boost.hasActiveChanges)
                put("fontFamily", boost.effectiveFontFamily)
                put("textCaseOverride", boost.textCase.cssValue)
                put("customCSS", boost.customCss)
                put("zapSelectors", JSONArray(boost.zapSelectors))
                put("focusSelectors", JSONArray(boost.focusSelectors))
            }
        }

        fun fromBoostDataJson(
            host: String,
            data: JSONObject,
            id: String = UUID.randomUUID().toString(),
            enabled: Boolean = true,
            nameOverride: String? = null,
        ): SiteBoost {
            val rawFont = data.optString("fontFamily", "").trim()
            val mappedFont = BoostFont.fromCssOrId(rawFont)
            val customFont = if (rawFont.isNotEmpty() && mappedFont == BoostFont.Original) rawFont else ""
            val sizeOverride = data.optDouble("sizeOverride", 1.0).let { if (it.isFinite() && it > 0.0) it else 1.0 }
            val scalePct = (sizeOverride * 100.0).roundToInt().coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE)
            val zaps = data.optJSONArray("zapSelectors")?.let { arr ->
                (0 until arr.length()).mapNotNull { i -> arr.optString(i).trim().takeIf { it.isNotEmpty() } }
            }.orEmpty()
            val focus = data.optJSONArray("focusSelectors")?.let { arr ->
                (0 until arr.length()).mapNotNull { i -> arr.optString(i).trim().takeIf { it.isNotEmpty() } }
            }.orEmpty()

            return sanitize(
                SiteBoost(
                    id = id,
                    host = normalizeHost(host) ?: host,
                    name = (nameOverride ?: data.optString("boostName", SiteBoost.DEFAULT_BOOST_NAME))
                        .trim().ifEmpty { SiteBoost.DEFAULT_BOOST_NAME },
                    enabled = enabled,
                    enableColorBoost = data.optBoolean("enableColorBoost", false),
                    dotAngleDeg = data.optDouble("dotAngleDeg", SiteBoost.DEFAULT_HUE_DEG.toDouble()).toFloat(),
                    dotDistance = data.optDouble("dotDistance", SiteBoost.DEFAULT_DISTANCE.toDouble()).toFloat(),
                    secondaryDotAngleDegDelta = data.optDouble("secondaryDotAngleDegDelta", SiteBoost.DEFAULT_SECONDARY_DELTA_DEG.toDouble()).toFloat(),
                    darkMode = data.optBoolean("smartInvert", false),
                    autoTheme = data.optBoolean("autoTheme", false),
                    tintBrowser = data.optBoolean("tintBrowser", false),
                    nightOnly = data.optBoolean("nightOnly", false),
                    contrast = data.optDouble("contrast", SiteBoost.DEFAULT_CONTRAST.toDouble()).toFloat(),
                    brightness = data.optDouble("brightness", SiteBoost.DEFAULT_BRIGHTNESS.toDouble()).toFloat(),
                    saturation = data.optDouble("saturation", SiteBoost.DEFAULT_SATURATION.toDouble()).toFloat(),
                    fontChoice = mappedFont,
                    customFontFamily = customFont,
                    fontScalePercent = scalePct,
                    textCase = BoostTextCase.fromCss(data.optString("textCaseOverride", "none")),
                    zapSelectors = zaps,
                    focusSelectors = focus,
                    customCss = data.optString("customCSS", ""),
                ),
            )
        }

        fun encodeShareLink(boost: SiteBoost): String {
            val doc = JSONObject().apply {
                put("id", boost.id)
                put("enabled", boost.enabled)
                put("version", "1")
                put(
                    "shared",
                    JSONObject().apply {
                        put("type", "boost")
                        put("name", boost.name)
                        put("domain", normalizeHost(boost.host) ?: boost.host)
                        put("boostData", toBoostDataJson(boost))
                    },
                )
            }
            val b64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(doc.toString().toByteArray(Charsets.UTF_8))
            return SHARE_PREFIX + b64
        }

        fun decodeShareLink(raw: String, fallbackHost: String? = null): SiteBoost? {
            val trimmed = raw.trim()
            if (!trimmed.startsWith(SHARE_PREFIX)) return null
            val b64 = trimmed.removePrefix(SHARE_PREFIX).trim()
            if (b64.isEmpty()) return null
            return runCatching {
                val decoded = String(Base64.getUrlDecoder().decode(b64), Charsets.UTF_8)
                if (decoded.trimStart().startsWith("{")) {
                    val root = JSONObject(decoded)
                    val shared = root.optJSONObject("shared") ?: return null
                    if (shared.optString("type") != "boost") return null
                    val domain = normalizeHost(shared.optString("domain"))
                        ?: normalizeHost(fallbackHost)
                        ?: return null
                    val boostData = shared.optJSONObject("boostData") ?: return null
                    val id = root.optString("id").takeIf { it.isNotBlank() } ?: UUID.randomUUID().toString()
                    val enabled = root.optBoolean("enabled", true)
                    fromBoostDataJson(
                        host = domain,
                        data = boostData,
                        id = id,
                        enabled = enabled,
                        nameOverride = shared.optString("name").takeIf { it.isNotBlank() },
                    )
                } else {
                    val parsed = decodeLegacyRecord(decoded) ?: return null
                    if (fallbackHost != null && parsed.host.isBlank()) {
                        parsed.copy(host = normalizeHost(fallbackHost) ?: return null)
                    } else {
                        parsed
                    }
                }
            }.getOrNull()
        }

        internal fun encodeAllV2(boosts: List<SiteBoost>): String {
            val array = JSONArray()
            for (boost in boosts) {
                array.put(
                    JSONObject().apply {
                        put("id", boost.id)
                        put("host", boost.host)
                        put("name", boost.name)
                        put("enabled", boost.enabled)
                        put("boostData", toBoostDataJson(boost))
                    },
                )
            }
            return array.toString()
        }

        internal fun decodeAllV2(raw: String?): List<SiteBoost> {
            if (raw.isNullOrBlank()) return emptyList()
            return runCatching {
                val array = JSONArray(raw)
                val out = ArrayList<SiteBoost>(array.length())
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    val host = normalizeHost(obj.optString("host")) ?: continue
                    val id = obj.optString("id").takeIf { it.isNotBlank() } ?: UUID.randomUUID().toString()
                    val enabled = obj.optBoolean("enabled", true)
                    val name = obj.optString("name").takeIf { it.isNotBlank() }
                    val data = obj.optJSONObject("boostData") ?: continue
                    out.add(fromBoostDataJson(host, data, id = id, enabled = enabled, nameOverride = name))
                }
                out
            }.getOrDefault(emptyList())
        }

        internal fun encodeAll(boosts: List<SiteBoost>): String = encodeAllV2(boosts)

        internal fun decodeAll(raw: String?): Map<String, SiteBoost> {
            if (raw.isNullOrBlank()) return emptyMap()
            if (raw.trimStart().startsWith("[")) {
                return indexPrimaryByHost(decodeAllV2(raw))
            }
            val map = LinkedHashMap<String, SiteBoost>()
            for (line in raw.lineSequence()) {
                if (line.isBlank()) continue
                val boost = decodeLegacyRecord(line) ?: continue
                if (boost.hasActiveChanges) {
                    map[boost.host] = boost
                }
            }
            return map
        }

        private fun decodeLegacyRecord(line: String): SiteBoost? {
            val parts = line.split('\t')
            if (parts.size < 6) return null
            val host = normalizeHost(unescape(parts[0])) ?: return null
            val enabled = parts[1] != "0"
            val darkMode = parts[2] == "1"
            val fontScale = (parts[3].toIntOrNull() ?: 100).coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE)
            val selectorsRaw = unescape(parts[4])
            val selectors = if (selectorsRaw.isEmpty()) emptyList() else selectorsRaw.split('\u001F').filter { it.isNotBlank() }
            val customCss = unescape(parts[5])
            return SiteBoost(
                host = host,
                enabled = enabled,
                darkMode = darkMode,
                fontScalePercent = fontScale,
                zapSelectors = selectors,
                customCss = customCss,
            )
        }

        private fun unescape(s: String): String = buildString(s.length) {
            var i = 0
            while (i < s.length) {
                val ch = s[i]
                if (ch == '\\' && i + 1 < s.length) {
                    when (val n = s[i + 1]) {
                        '\\' -> append('\\')
                        't' -> append('\t')
                        'n' -> append('\n')
                        'r' -> append('\r')
                        else -> append(n)
                    }
                    i += 2
                } else {
                    append(ch)
                    i++
                }
            }
        }
    }
}
