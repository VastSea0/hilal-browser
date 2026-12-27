package com.vastsea.hilal.data

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.ColorSpaces
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.util.lerp
import kotlin.math.cos
import kotlin.math.sin

/** Elements whose text a font turns into icons. */
private const val ICONS = """[class*="icon" i], [class*="symbol" i], [class*="fa-"], i[class], mat-icon"""

/** Kinds of fonts, which are not written in quotes. */
private val GENERIC_FONTS = setOf("system-ui", "serif", "sans-serif", "monospace", "cursive")

private const val BOXES = """header, nav, aside, table, pre, code, blockquote, input, textarea, select, """ +
    """[class*="card" i], [class*="infobox" i], [class*="sidebar" i]"""

/** The style sheet of this Boost. [accent] is the browser's own accent color. */
fun Boost.styleSheet(accent: Color): String = listOf(
    colorRules(accent),
    if (size == 100) "" else "html { zoom: $size% !important; }",
    textRules(),
    zapped.joinToString("\n") { "$it { display: none !important; }" },
    if (focused.isEmpty()) "" else focusRules(focused.joinToString(", ")),
    css,
).filter { it.isNotBlank() }.joinToString("\n")

/** What the browser takes for its accent on the site, or null. */
val Boost.browserAccent: Color? get() = if (recolor && tintBrowser && !useAccent) Color.hsl(hue, 0.75f, 0.55f) else null

/**
 * The desktop recolors every pixel that a page draws, which GeckoView cannot. Here the usual parts
 * of a page get what the desktop would make of their usual colors, and a filter turns them dark.
 */
private fun Boost.colorRules(accent: Color): String {
    fun of(light: Long, dark: Long): Color {
        val color = Color(if (onDarkPage) dark else light)
        return if (recolor) recolor(color, accent) else color
    }
    val page = of(0xFFFFFFFF, 0xFF181818)
    val tint = if (!recolor) "" else {
        val text = of(0xFF1C1C1C, 0xFFE6E6E6).css
        """
        html, body { background: ${page.css} !important; color: $text !important; }
        $BOXES { background-color: ${of(0xFFF1F1F1, 0xFF262626).css} !important; border-color: ${of(0xFFD0D0D0, 0xFF484848).css} !important; }
        :is(p, li, td, th, dd, dt, label, input, textarea, select, h1, h2, h3, h4, h5, h6) { color: $text !important; }
        a, a * { color: ${of(0xFF0B57D0, 0xFF8AB4F8).css} !important; }
        """.trimIndent()
    }
    // Below a short page, behind the address bar, Gecko shows the background without the filter.
    val dark = if (!invert) "" else """
        html { filter: invert(0.92) hue-rotate(180deg) !important; background: ${page.inverted().css} !important; }
        html::before { content: "" !important; position: fixed !important; inset: 0 0 calc(100svh - 100lvh) !important; z-index: -1 !important; background: ${page.css} !important; }
        img, video, canvas, svg image, [style*="background-image"] { filter: invert(1) hue-rotate(180deg) !important; }
    """.trimIndent()
    return "$tint\n$dark"
}

private val Color.css get() = "#%06x".format(toArgb() and 0xFFFFFF)

/** What the filter "invert(0.92) hue-rotate(180deg)" makes of this color. */
internal fun Color.inverted(): Color {
    val (r, g, b) = listOf(red, green, blue).map { 0.92f - 0.84f * it }
    return Color(
        (-0.574f * r + 1.43f * g + 0.144f * b).coerceIn(0f, 1f),
        (0.426f * r + 0.43f * g + 0.144f * b).coerceIn(0f, 1f),
        (0.426f * r + 1.43f * g - 0.856f * b).coerceIn(0f, 1f),
    )
}

private fun Boost.textRules(): String {
    val name = font.filterNot { it in "\"\\\r\n\u000C" }
    val family = if (name in GENERIC_FONTS) name else "\"$name\", sans-serif"
    val rules = listOfNotNull(
        "font-family: $family !important;".takeIf { name.isNotEmpty() },
        "text-transform: ${textCase.css} !important;".takeIf { textCase != TextCase.None },
    )
    return if (rules.isEmpty()) "" else "body, body :not($ICONS) { ${rules.joinToString(" ")} }"
}

/**
 * Shows only some elements of the page, one below the other. Pages of the site that have none of
 * them stay as they are.
 */
private fun focusRules(elements: String) = """
    html:has($elements) {
      height: auto !important;
      overflow: auto !important;

      body {
        display: flex !important;
        flex-direction: column !important;
        align-items: safe center !important;
        box-sizing: border-box !important;
        height: auto !important;
        min-height: 100vh !important;
        margin: 0 !important;
        padding: 24px 0 !important;
        overflow: visible !important;

        :not($elements, :is($elements) *) {
          display: none !important;

          &:has($elements) {
            display: contents !important;
          }
        }
      }

      :is($elements) {
        width: 100% !important;
        max-width: min(70ch, 94vw) !important;
      }
    }
""".trimIndent()

/** The same calculation as in BoostColors.cpp of the desktop, which explains it. */
internal fun Boost.recolor(color: Color, accent: Color): Color {
    val (lightness, a, b) = color.oklab()
    val hue = if (useAccent) accent.hue() else hue
    val dark = Color.hsl(hue, vividness, lerp(0.1f, 1f, brightness)).oklab()
    val light = rotate(dark, Math.toRadians(lightHueOffset.toDouble()).toFloat())

    val half = (0.5f - strength * 0.45f).coerceIn(0.05f, 0.5f)
    val step = ((lightness - 0.5f + half) / (2 * half)).coerceIn(0f, 1f)
    val t = step * step * (3 - 2 * step)
    val amount = strength * strength
    val difference = dark[0] - lightness
    val mixed = floatArrayOf(
        lightness + difference * amount * 0.5f,
        lerp(a, lerp(dark[1], light[1], t), strength),
        lerp(b, lerp(dark[2], light[2], t), strength),
    )
    val (l, x, y) = rotate(mixed, (if (difference > 0) -0.25f else 0.25f) * amount)
    return Color(l.coerceIn(0f, 1f), x, y, 1f, ColorSpaces.Oklab).convert(ColorSpaces.Srgb)
}

private fun Color.oklab() = convert(ColorSpaces.Oklab).run { floatArrayOf(red, green, blue) }

private fun rotate(lab: FloatArray, radians: Float): FloatArray {
    val cos = cos(radians)
    val sin = sin(radians)
    return floatArrayOf(lab[0], lab[1] * cos - lab[2] * sin, lab[1] * sin + lab[2] * cos)
}

/** The hue in HSL, in degrees. */
fun Color.hue(): Float {
    val max = maxOf(red, green, blue)
    val range = max - minOf(red, green, blue)
    return when {
        range == 0f -> 0f
        max == red -> ((green - blue) / range).mod(6f)
        max == green -> (blue - red) / range + 2
        else -> (red - green) / range + 4
    } * 60
}
