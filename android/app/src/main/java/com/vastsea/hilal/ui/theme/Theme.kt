package com.vastsea.hilal.ui.theme

import android.os.Build
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.ThemeMode
import kotlin.math.atan2
import kotlin.math.cbrt
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Perceptual OKLCH tonal palette generator for Hilal's Material 3 Expressive shell.
 * Generates all 25+ Material 3 surface container, accent, and outline tokens from any seed ARGB
 * (workspace color, global custom color, site theme-color, or Boost tintBrowser color).
 */
object TonalPaletteGenerator {

    data class Oklch(val l: Float, val c: Float, val hDeg: Float)

    fun extractOklch(argb: Long): Oklch {
        val r = ((argb shr 16) and 0xFFL) / 255f
        val g = ((argb shr 8) and 0xFFL) / 255f
        val b = (argb and 0xFFL) / 255f
        val lr = srgbToLinear(r)
        val lg = srgbToLinear(g)
        val lb = srgbToLinear(b)

        val lmsL = cbrt(0.4122214708f * lr + 0.5363325363f * lg + 0.0514459929f * lb)
        val lmsM = cbrt(0.2119034982f * lr + 0.6806995451f * lg + 0.1073969566f * lb)
        val lmsS = cbrt(0.0883024619f * lr + 0.2817188376f * lg + 0.6299787005f * lb)

        val okL = 0.2104542553f * lmsL + 0.7936177850f * lmsM - 0.0040720468f * lmsS
        val okA = 1.9779984951f * lmsL - 2.4285922050f * lmsM + 0.4505937099f * lmsS
        val okB = 0.0259040371f * lmsL + 0.7827717662f * lmsM - 0.8086757660f * lmsS

        val c = sqrt(okA * okA + okB * okB)
        val rawDeg = Math.toDegrees(atan2(okB.toDouble(), okA.toDouble())).toFloat()
        val hDeg = ((rawDeg % 360f) + 360f) % 360f
        return Oklch(okL.coerceIn(0f, 1f), c, hDeg)
    }

    fun extractHueDegrees(argb: Long): Float = extractOklch(argb).hDeg

    fun oklchColor(l: Float, c: Float, hDeg: Float): Color {
        val rad = Math.toRadians(hDeg.toDouble())
        val a = (c * cos(rad)).toFloat()
        val b = (c * sin(rad)).toFloat()

        val lmsL = l + 0.3963377774f * a + 0.2158037573f * b
        val lmsM = l - 0.1055613458f * a - 0.0638541728f * b
        val lmsS = l - 0.0894841775f * a - 1.2914855480f * b

        val l3 = lmsL * lmsL * lmsL
        val m3 = lmsM * lmsM * lmsM
        val s3 = lmsS * lmsS * lmsS

        val lr = +4.0767416621f * l3 - 3.3077115913f * m3 + 0.2309699292f * s3
        val lg = -1.2684380046f * l3 + 2.6097574011f * m3 - 0.3413193965f * s3
        val lb = -0.0041960863f * l3 - 0.7034186147f * m3 + 1.7076147010f * s3

        return Color(
            red = linearToSrgb(lr).coerceIn(0f, 1f),
            green = linearToSrgb(lg).coerceIn(0f, 1f),
            blue = linearToSrgb(lb).coerceIn(0f, 1f),
            alpha = 1f,
        )
    }

    fun buildColorScheme(seedArgb: Long, dark: Boolean): ColorScheme {
        val seed = extractOklch(seedArgb)
        val h = seed.hDeg
        val baseC = seed.c.coerceIn(0.095f, 0.165f)
        val secC = baseC * 0.36f
        val tertH = (h + 52f) % 360f
        val tertC = baseC * 0.62f
        val neutralC = if (seed.c < 0.015f) 0.004f else (baseC * 0.11f).coerceIn(0.010f, 0.022f)

        return if (!dark) {
            lightColorScheme(
                primary = oklchColor(0.46f, baseC, h),
                onPrimary = Color.White,
                primaryContainer = oklchColor(0.90f, baseC * 0.48f, h),
                onPrimaryContainer = oklchColor(0.22f, baseC * 0.80f, h),
                inversePrimary = oklchColor(0.80f, baseC * 0.72f, h),
                secondary = oklchColor(0.47f, secC, h),
                onSecondary = Color.White,
                secondaryContainer = oklchColor(0.905f, secC * 0.90f, h),
                onSecondaryContainer = oklchColor(0.23f, secC * 1.1f, h),
                tertiary = oklchColor(0.46f, tertC, tertH),
                onTertiary = Color.White,
                tertiaryContainer = oklchColor(0.905f, tertC * 0.60f, tertH),
                onTertiaryContainer = oklchColor(0.23f, tertC * 0.85f, tertH),
                background = oklchColor(0.980f, neutralC * 0.80f, h),
                onBackground = oklchColor(0.19f, neutralC, h),
                surface = oklchColor(0.980f, neutralC * 0.80f, h),
                onSurface = oklchColor(0.19f, neutralC, h),
                surfaceVariant = oklchColor(0.910f, neutralC * 1.65f, h),
                onSurfaceVariant = oklchColor(0.39f, neutralC * 1.45f, h),
                surfaceTint = oklchColor(0.46f, baseC, h),
                inverseSurface = oklchColor(0.23f, neutralC, h),
                inverseOnSurface = oklchColor(0.95f, neutralC * 0.8f, h),
                outline = oklchColor(0.54f, neutralC * 1.45f, h),
                outlineVariant = oklchColor(0.83f, neutralC * 1.35f, h),
                surfaceBright = oklchColor(0.988f, neutralC * 0.65f, h),
                surfaceDim = oklchColor(0.885f, neutralC * 1.35f, h),
                surfaceContainerLowest = Color.White,
                surfaceContainerLow = oklchColor(0.962f, neutralC * 1.05f, h),
                surfaceContainer = oklchColor(0.942f, neutralC * 1.30f, h),
                surfaceContainerHigh = oklchColor(0.922f, neutralC * 1.45f, h),
                surfaceContainerHighest = oklchColor(0.900f, neutralC * 1.60f, h),
            )
        } else {
            darkColorScheme(
                primary = oklchColor(0.80f, baseC * 0.76f, h),
                onPrimary = oklchColor(0.24f, baseC * 0.82f, h),
                primaryContainer = oklchColor(0.35f, baseC * 0.72f, h),
                onPrimaryContainer = oklchColor(0.91f, baseC * 0.45f, h),
                inversePrimary = oklchColor(0.46f, baseC, h),
                secondary = oklchColor(0.80f, secC, h),
                onSecondary = oklchColor(0.25f, secC, h),
                secondaryContainer = oklchColor(0.34f, secC * 1.15f, h),
                onSecondaryContainer = oklchColor(0.91f, secC * 0.85f, h),
                tertiary = oklchColor(0.81f, tertC * 0.76f, tertH),
                onTertiary = oklchColor(0.24f, tertC * 0.82f, tertH),
                tertiaryContainer = oklchColor(0.35f, tertC * 0.72f, tertH),
                onTertiaryContainer = oklchColor(0.91f, tertC * 0.52f, tertH),
                background = oklchColor(0.172f, neutralC * 1.10f, h),
                onBackground = oklchColor(0.915f, neutralC * 0.85f, h),
                surface = oklchColor(0.172f, neutralC * 1.10f, h),
                onSurface = oklchColor(0.915f, neutralC * 0.85f, h),
                surfaceVariant = oklchColor(0.335f, neutralC * 1.65f, h),
                onSurfaceVariant = oklchColor(0.81f, neutralC * 1.35f, h),
                surfaceTint = oklchColor(0.80f, baseC * 0.76f, h),
                inverseSurface = oklchColor(0.915f, neutralC * 0.85f, h),
                inverseOnSurface = oklchColor(0.22f, neutralC, h),
                outline = oklchColor(0.62f, neutralC * 1.40f, h),
                outlineVariant = oklchColor(0.345f, neutralC * 1.50f, h),
                surfaceBright = oklchColor(0.315f, neutralC * 1.35f, h),
                surfaceDim = oklchColor(0.155f, neutralC * 1.05f, h),
                surfaceContainerLowest = oklchColor(0.142f, neutralC * 0.95f, h),
                surfaceContainerLow = oklchColor(0.202f, neutralC * 1.25f, h),
                surfaceContainer = oklchColor(0.232f, neutralC * 1.40f, h),
                surfaceContainerHigh = oklchColor(0.268f, neutralC * 1.50f, h),
                surfaceContainerHighest = oklchColor(0.305f, neutralC * 1.60f, h),
            )
        }
    }

    fun resolveActiveSeedArgb(
        accentMode: AccentMode,
        workspaceColorArgb: Long,
        globalAccentArgb: Long,
        siteColorArgb: Long?,
        boostTintArgb: Long?,
    ): Long? {
        if (boostTintArgb != null) return boostTintArgb
        return when (accentMode) {
            AccentMode.Workspace -> workspaceColorArgb
            AccentMode.Global -> globalAccentArgb
            AccentMode.FollowSite -> siteColorArgb ?: workspaceColorArgb
            AccentMode.Wallpaper -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) null else workspaceColorArgb
        }
    }

    private fun srgbToLinear(c: Float): Float =
        if (c <= 0.04045f) c / 12.92f else ((c + 0.055f) / 1.055f).pow(2.4f)

    private fun linearToSrgb(c: Float): Float {
        val clamped = c.coerceIn(0f, 1f)
        return if (clamped <= 0.0031308f) 12.92f * clamped else 1.055f * clamped.pow(1f / 2.4f) - 0.055f
    }
}

@Composable
fun isDarkTheme(mode: ThemeMode): Boolean = when (mode) {
    ThemeMode.System -> isSystemInDarkTheme()
    ThemeMode.Light -> false
    ThemeMode.Dark -> true
}

@Composable
fun HilalTheme(
    themeMode: ThemeMode,
    dynamicColor: Boolean,
    content: @Composable () -> Unit,
) {
    HilalTheme(
        themeMode = themeMode,
        accentMode = if (dynamicColor) AccentMode.Wallpaper else AccentMode.Global,
        workspaceColorArgb = Settings.DEFAULT_GLOBAL_ACCENT_ARGB,
        globalAccentArgb = Settings.DEFAULT_GLOBAL_ACCENT_ARGB,
        siteColorArgb = null,
        boostTintArgb = null,
        content = content,
    )
}

@Composable
fun HilalTheme(
    themeMode: ThemeMode,
    accentMode: AccentMode,
    workspaceColorArgb: Long,
    globalAccentArgb: Long = Settings.DEFAULT_GLOBAL_ACCENT_ARGB,
    siteColorArgb: Long? = null,
    boostTintArgb: Long? = null,
    content: @Composable () -> Unit,
) {
    val dark = isDarkTheme(themeMode)
    val context = LocalContext.current
    val seedArgb = TonalPaletteGenerator.resolveActiveSeedArgb(
        accentMode = accentMode,
        workspaceColorArgb = workspaceColorArgb,
        globalAccentArgb = globalAccentArgb,
        siteColorArgb = siteColorArgb,
        boostTintArgb = boostTintArgb,
    )
    val targetScheme: ColorScheme = if (seedArgb == null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        if (dark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
    } else {
        TonalPaletteGenerator.buildColorScheme(seedArgb ?: workspaceColorArgb, dark)
    }

    val motion = MotionScheme.expressive()
    val animatedScheme = animateColorScheme(targetScheme, motion)

    MaterialExpressiveTheme(
        colorScheme = animatedScheme,
        motionScheme = motion,
        content = content,
    )
}

@Composable
private fun animateColorScheme(target: ColorScheme, motion: MotionScheme): ColorScheme {
    val spec = motion.defaultEffectsSpec<Color>()
    @Composable
    fun anim(color: Color): Color = animateColorAsState(targetValue = color, animationSpec = spec, label = "hilalTone").value

    return target.copy(
        primary = anim(target.primary),
        onPrimary = anim(target.onPrimary),
        primaryContainer = anim(target.primaryContainer),
        onPrimaryContainer = anim(target.onPrimaryContainer),
        inversePrimary = anim(target.inversePrimary),
        secondary = anim(target.secondary),
        onSecondary = anim(target.onSecondary),
        secondaryContainer = anim(target.secondaryContainer),
        onSecondaryContainer = anim(target.onSecondaryContainer),
        tertiary = anim(target.tertiary),
        onTertiary = anim(target.onTertiary),
        tertiaryContainer = anim(target.tertiaryContainer),
        onTertiaryContainer = anim(target.onTertiaryContainer),
        background = anim(target.background),
        onBackground = anim(target.onBackground),
        surface = anim(target.surface),
        onSurface = anim(target.onSurface),
        surfaceVariant = anim(target.surfaceVariant),
        onSurfaceVariant = anim(target.onSurfaceVariant),
        surfaceTint = anim(target.surfaceTint),
        inverseSurface = anim(target.inverseSurface),
        inverseOnSurface = anim(target.inverseOnSurface),
        outline = anim(target.outline),
        outlineVariant = anim(target.outlineVariant),
        surfaceBright = anim(target.surfaceBright),
        surfaceDim = anim(target.surfaceDim),
        surfaceContainer = anim(target.surfaceContainer),
        surfaceContainerHigh = anim(target.surfaceContainerHigh),
        surfaceContainerHighest = anim(target.surfaceContainerHighest),
        surfaceContainerLow = anim(target.surfaceContainerLow),
        surfaceContainerLowest = anim(target.surfaceContainerLowest),
    )
}
