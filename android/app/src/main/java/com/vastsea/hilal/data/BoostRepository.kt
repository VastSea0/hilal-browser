package com.vastsea.hilal.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.Immutable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.Base64

@Immutable
data class SiteBoost(
    val host: String,
    val enabled: Boolean = true,
    val darkMode: Boolean = false,
    val fontScalePercent: Int = 100,
    val zapSelectors: List<String> = emptyList(),
    val customCss: String = "",
) {
    val hasActiveChanges: Boolean
        get() = darkMode || fontScalePercent != 100 || zapSelectors.isNotEmpty() || customCss.isNotBlank()
}

class BoostRepository(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("hilal_boosts_prefs", Context.MODE_PRIVATE)
    private val _boosts = MutableStateFlow(decodeAll(prefs.getString(KEY_BOOSTS, null)))
    val boosts: StateFlow<Map<String, SiteBoost>> = _boosts.asStateFlow()

    fun forHost(rawHost: String?): SiteBoost? {
        val normalized = normalizeHost(rawHost) ?: return null
        return _boosts.value[normalized]
    }

    fun upsert(boost: SiteBoost) {
        val normalized = normalizeHost(boost.host) ?: return
        val cleaned = boost.copy(
            host = normalized,
            fontScalePercent = boost.fontScalePercent.coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE),
            zapSelectors = boost.zapSelectors.map { it.trim() }.filter { it.isNotEmpty() }.distinct(),
            customCss = boost.customCss.trim(),
        )
        _boosts.update { current ->
            val next = if (!cleaned.hasActiveChanges) {
                current - normalized
            } else {
                current + (normalized to cleaned)
            }
            persist(next)
            next
        }
    }

    fun appendZapSelector(rawHost: String, selector: String): SiteBoost? {
        val normalized = normalizeHost(rawHost) ?: return null
        val cleanSelector = selector.trim().takeIf { it.isNotEmpty() } ?: return null
        val existing = _boosts.value[normalized] ?: SiteBoost(host = normalized)
        val updated = existing.copy(
            enabled = true,
            zapSelectors = (existing.zapSelectors + cleanSelector).distinct(),
        )
        upsert(updated)
        return updated
    }

    fun removeLastZapSelector(rawHost: String, selector: String) {
        val normalized = normalizeHost(rawHost) ?: return
        val existing = _boosts.value[normalized] ?: return
        upsert(existing.copy(zapSelectors = existing.zapSelectors - selector))
    }

    fun remove(rawHost: String) {
        val normalized = normalizeHost(rawHost) ?: return
        _boosts.update { current ->
            val next = current - normalized
            persist(next)
            next
        }
    }

    private fun persist(map: Map<String, SiteBoost>) {
        prefs.edit().putString(KEY_BOOSTS, encodeAll(map.values.toList())).apply()
    }

    companion object {
        private const val KEY_BOOSTS = "site_boosts_v1"
        const val MIN_FONT_SCALE = 80
        const val MAX_FONT_SCALE = 150
        const val SHARE_PREFIX = "hilal-boost://v1/"

        fun normalizeHost(raw: String?): String? =
            raw?.trim()?.lowercase()?.removePrefix("www.")?.takeIf {
                it.isNotEmpty() && '.' in it || it == "localhost"
            } ?: raw?.trim()?.lowercase()?.removePrefix("www.")?.takeIf { it.isNotEmpty() }

        fun matchPatternsForHost(host: String): List<String> {
            val clean = normalizeHost(host) ?: return emptyList()
            return listOf("*://$clean/*", "*://*.$clean/*")
        }

        fun compileCss(boost: SiteBoost): String {
            if (!boost.enabled || !boost.hasActiveChanges) return ""
            val sb = StringBuilder()
            if (boost.fontScalePercent != 100) {
                val pct = boost.fontScalePercent.coerceIn(MIN_FONT_SCALE, MAX_FONT_SCALE)
                sb.appendLine(
                    "html { font-size: ${pct}% !important; text-size-adjust: ${pct}% !important; -webkit-text-size-adjust: ${pct}% !important; }",
                )
            }
            if (boost.darkMode) {
                sb.appendLine(
                    "html { filter: invert(0.92) hue-rotate(180deg) !important; background-color: #111111 !important; color-scheme: dark !important; }",
                )
                sb.appendLine(
                    "img, video, picture, canvas, svg, [style*=\"background-image\"] { filter: invert(1) hue-rotate(180deg) !important; }",
                )
            }
            if (boost.zapSelectors.isNotEmpty()) {
                boost.zapSelectors.forEach { selector ->
                    if ('{' !in selector && '}' !in selector) {
                        sb.append(selector).appendLine(" { display: none !important; }")
                    }
                }
            }
            if (boost.customCss.isNotBlank()) {
                sb.appendLine(boost.customCss)
            }
            return sb.toString().trim()
        }

        fun encodeShareLink(boost: SiteBoost): String {
            val payload = encodeRecord(boost)
            val b64 = Base64.getUrlEncoder().withoutPadding().encodeToString(payload.toByteArray(Charsets.UTF_8))
            return SHARE_PREFIX + b64
        }

        fun decodeShareLink(raw: String, fallbackHost: String? = null): SiteBoost? {
            val trimmed = raw.trim()
            if (!trimmed.startsWith(SHARE_PREFIX)) return null
            val b64 = trimmed.removePrefix(SHARE_PREFIX).trim()
            if (b64.isEmpty()) return null
            return runCatching {
                val decoded = String(Base64.getUrlDecoder().decode(b64), Charsets.UTF_8)
                val parsed = decodeRecord(decoded) ?: return null
                if (fallbackHost != null && parsed.host.isBlank()) {
                    parsed.copy(host = normalizeHost(fallbackHost) ?: return null)
                } else {
                    parsed
                }
            }.getOrNull()
        }

        internal fun encodeAll(boosts: List<SiteBoost>): String =
            boosts.joinToString("\n", transform = ::encodeRecord)

        internal fun decodeAll(raw: String?): Map<String, SiteBoost> {
            if (raw.isNullOrBlank()) return emptyMap()
            val map = LinkedHashMap<String, SiteBoost>()
            for (line in raw.lineSequence()) {
                if (line.isBlank()) continue
                val boost = decodeRecord(line) ?: continue
                if (boost.hasActiveChanges) {
                    map[boost.host] = boost
                }
            }
            return map
        }

        private fun encodeRecord(boost: SiteBoost): String {
            val selectorsJoined = boost.zapSelectors.joinToString("\u001F")
            return listOf(
                escape(boost.host),
                if (boost.enabled) "1" else "0",
                if (boost.darkMode) "1" else "0",
                boost.fontScalePercent.toString(),
                escape(selectorsJoined),
                escape(boost.customCss),
            ).joinToString("\t")
        }

        private fun decodeRecord(line: String): SiteBoost? {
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

        private fun escape(s: String): String = buildString(s.length) {
            for (ch in s) {
                when (ch) {
                    '\\' -> append("\\\\")
                    '\t' -> append("\\t")
                    '\n' -> append("\\n")
                    '\r' -> append("\\r")
                    else -> append(ch)
                }
            }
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
