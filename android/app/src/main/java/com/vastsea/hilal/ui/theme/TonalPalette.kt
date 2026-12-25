package com.vastsea.hilal.ui.theme

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.ColorSpaces
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/** How far the third color is from the accent on the color wheel: 52 degrees. */
private const val TERTIARY_TURN = 0.9076f

/** Material's colors in the tones of [accent]. */
fun colorSchemeOf(accent: Color, isDark: Boolean): ColorScheme {
    val lab = accent.convert(ColorSpaces.Oklab)
    val hue = atan2(lab.blue, lab.green)
    val strength = hypot(lab.green, lab.blue)

    // Pale accents get more color and strong ones less, which keeps text readable on all of them.
    val chroma = strength.coerceIn(0.095f, 0.165f)
    val gray = if (strength < 0.015f) 0.004f else (chroma * 0.11f).coerceIn(0.010f, 0.022f)

    fun tone(lightness: Float, chroma: Float, hue: Float) =
        Color(lightness, chroma * cos(hue), chroma * sin(hue), 1f, ColorSpaces.Oklab).convert(ColorSpaces.Srgb)

    fun primary(lightness: Float, amount: Float = 1f) = tone(lightness, chroma * amount, hue)
    fun secondary(lightness: Float, amount: Float = 1f) = tone(lightness, chroma * 0.36f * amount, hue)
    fun tertiary(lightness: Float, amount: Float = 1f) = tone(lightness, chroma * 0.62f * amount, hue + TERTIARY_TURN)
    fun neutral(lightness: Float, amount: Float = 1f) = tone(lightness, gray * amount, hue)

    return if (isDark) darkColorScheme(
        primary = primary(0.80f, 0.76f),
        onPrimary = primary(0.24f, 0.82f),
        primaryContainer = primary(0.35f, 0.72f),
        onPrimaryContainer = primary(0.91f, 0.45f),
        inversePrimary = primary(0.46f),
        secondary = secondary(0.80f),
        onSecondary = secondary(0.25f),
        secondaryContainer = secondary(0.34f, 1.15f),
        onSecondaryContainer = secondary(0.91f, 0.85f),
        tertiary = tertiary(0.81f, 0.76f),
        onTertiary = tertiary(0.24f, 0.82f),
        tertiaryContainer = tertiary(0.35f, 0.72f),
        onTertiaryContainer = tertiary(0.91f, 0.52f),
        background = neutral(0.172f, 1.10f),
        onBackground = neutral(0.915f, 0.85f),
        surface = neutral(0.172f, 1.10f),
        onSurface = neutral(0.915f, 0.85f),
        surfaceVariant = neutral(0.335f, 1.65f),
        onSurfaceVariant = neutral(0.81f, 1.35f),
        surfaceTint = primary(0.80f, 0.76f),
        inverseSurface = neutral(0.915f, 0.85f),
        inverseOnSurface = neutral(0.22f),
        outline = neutral(0.62f, 1.40f),
        outlineVariant = neutral(0.345f, 1.50f),
        surfaceBright = neutral(0.315f, 1.35f),
        surfaceDim = neutral(0.155f, 1.05f),
        surfaceContainerLowest = neutral(0.142f, 0.95f),
        surfaceContainerLow = neutral(0.202f, 1.25f),
        surfaceContainer = neutral(0.232f, 1.40f),
        surfaceContainerHigh = neutral(0.268f, 1.50f),
        surfaceContainerHighest = neutral(0.305f, 1.60f),
    ) else lightColorScheme(
        primary = primary(0.46f),
        onPrimary = Color.White,
        primaryContainer = primary(0.90f, 0.48f),
        onPrimaryContainer = primary(0.22f, 0.80f),
        inversePrimary = primary(0.80f, 0.72f),
        secondary = secondary(0.47f),
        onSecondary = Color.White,
        secondaryContainer = secondary(0.905f, 0.90f),
        onSecondaryContainer = secondary(0.23f, 1.1f),
        tertiary = tertiary(0.46f),
        onTertiary = Color.White,
        tertiaryContainer = tertiary(0.905f, 0.60f),
        onTertiaryContainer = tertiary(0.23f, 0.85f),
        background = neutral(0.980f, 0.80f),
        onBackground = neutral(0.19f),
        surface = neutral(0.980f, 0.80f),
        onSurface = neutral(0.19f),
        surfaceVariant = neutral(0.910f, 1.65f),
        onSurfaceVariant = neutral(0.39f, 1.45f),
        surfaceTint = primary(0.46f),
        inverseSurface = neutral(0.23f),
        inverseOnSurface = neutral(0.95f, 0.8f),
        outline = neutral(0.54f, 1.45f),
        outlineVariant = neutral(0.83f, 1.35f),
        surfaceBright = neutral(0.988f, 0.65f),
        surfaceDim = neutral(0.885f, 1.35f),
        surfaceContainerLowest = Color.White,
        surfaceContainerLow = neutral(0.962f, 1.05f),
        surfaceContainer = neutral(0.942f, 1.30f),
        surfaceContainerHigh = neutral(0.922f, 1.45f),
        surfaceContainerHighest = neutral(0.900f, 1.60f),
    )
}
