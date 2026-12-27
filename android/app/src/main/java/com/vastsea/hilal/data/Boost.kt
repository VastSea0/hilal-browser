package com.vastsea.hilal.data

import androidx.compose.runtime.Immutable
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

enum class TextCase(val css: String) {
    None("none"), Capitalize("capitalize"), Uppercase("uppercase"), Lowercase("lowercase")
}

/**
 * Changes to the look of one site. Hilal for the desktop has the same ones and reads the same JSON
 * (DEFAULTS in HilalBoosts.sys.mjs), so that a Boost can be shared between them.
 */
@Immutable
data class Boost(
    /** Lower case and without "www."; the Boost is for its subdomains too. */
    val host: String,
    val name: String = "",
    val enabled: Boolean = true,
    val id: String = UUID.randomUUID().toString(),

    /** The page's colors move toward a tint. Light ones take a hue so many degrees further. */
    val recolor: Boolean = false,
    val hue: Float = 210f,
    val lightHueOffset: Float = 55f,
    val vividness: Float = 0.5f,
    val strength: Float = 0.25f,
    val brightness: Float = 0.5f,
    /** The hue of the browser's accent in place of [hue]. */
    val useAccent: Boolean = false,
    /** The other way around: the browser takes [hue] for its accent. */
    val tintBrowser: Boolean = false,
    val invert: Boolean = false,
    val onlyInDark: Boolean = false,
    /** Whether the site is dark by itself, which its pages tell. Only this app keeps it. */
    val onDarkPage: Boolean = false,

    /** The name of a font; empty for the site's own. */
    val font: String = "",
    val textCase: TextCase = TextCase.None,
    /** In percent. */
    val size: Int = 100,

    /** Selectors of elements that are hidden, and of the only ones that are shown. */
    val zapped: List<String> = emptyList(),
    val focused: List<String> = emptyList(),
    val css: String = "",
) {
    /** Whether it changes nothing. */
    val isEmpty: Boolean get() = this == Boost(host, name, enabled, id, onDarkPage = onDarkPage)

    companion object {
        val SIZES = 70..180
    }
}

internal fun Boost.toData(): JSONObject = JSONObject()
    .put("enableColorBoost", recolor)
    .put("dotAngleDeg", hue.toDouble())
    .put("secondaryDotAngleDegDelta", lightHueOffset.toDouble())
    .put("saturation", 1.0 - vividness)
    .put("contrast", 1.0 - strength)
    .put("brightness", brightness.toDouble())
    .put("autoTheme", useAccent)
    .put("tintBrowser", tintBrowser)
    .put("smartInvert", invert)
    .put("nightOnly", onlyInDark)
    .put("darkPage", onDarkPage)
    .put("fontFamily", font)
    .put("textCaseOverride", textCase.css)
    .put("sizeOverride", size / 100.0)
    .put("zapSelectors", JSONArray(zapped))
    .put("focusSelectors", JSONArray(focused))
    .put("customCSS", css)

/** Takes what [data] holds and leaves the rest of this Boost as it is. */
internal fun Boost.with(data: JSONObject): Boost {
    fun number(name: String, default: Float, range: ClosedFloatingPointRange<Float> = 0f..1f) =
        data.optDouble(name, default.toDouble()).toFloat().coerceIn(range)

    // Up to 2.3 the app had a field of its own for the distance on the color wheel.
    val vividness = if (data.has("dotDistance")) number("dotDistance", vividness) else 1 - number("saturation", 1 - vividness)
    return copy(
        recolor = data.optBoolean("enableColorBoost", recolor),
        hue = data.optDouble("dotAngleDeg", hue.toDouble()).toFloat().mod(360f),
        lightHueOffset = number("secondaryDotAngleDegDelta", lightHueOffset, -360f..360f),
        vividness = vividness,
        strength = 1 - number("contrast", 1 - strength),
        brightness = number("brightness", brightness),
        useAccent = data.optBoolean("autoTheme", useAccent),
        tintBrowser = data.optBoolean("tintBrowser", tintBrowser),
        invert = data.optBoolean("smartInvert", invert),
        onlyInDark = data.optBoolean("nightOnly", onlyInDark),
        onDarkPage = data.optBoolean("darkPage", onDarkPage),
        // It also kept lists of fonts, which end with the kind of the font.
        font = data.optString("fontFamily", font).substringAfterLast(',').trim(' ', '"'),
        textCase = TextCase.entries.find { it.css == data.optString("textCaseOverride") } ?: textCase,
        size = (number("sizeOverride", size / 100f, 0f..10f) * 100).toInt().coerceIn(Boost.SIZES),
        zapped = data.optJSONArray("zapSelectors").strings().filter(::isSelector),
        focused = data.optJSONArray("focusSelectors").strings().filter(::isSelector),
        css = data.optString("customCSS", css),
    )
}

/** Keeps a selector from another device from bringing rules of its own along. */
internal fun isSelector(text: String) = text.isNotBlank() && text.none { it in "{};" }
