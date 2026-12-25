package com.vastsea.hilal.ui.theme

import android.graphics.Color.TRANSPARENT
import android.os.Build
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.LocalActivity
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.animateColorAsState
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalContext
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.UiStyle

/** The glass style needs the blur that Android 12 brought. */
val CAN_BE_GLASS = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

val Settings.isGlass: Boolean get() = uiStyle == UiStyle.Glass && CAN_BE_GLASS

val ColorScheme.isDark: Boolean get() = background.luminance() < 0.5f

/** Whether the app has the glass style in place of Material's. */
val LocalIsGlass = staticCompositionLocalOf { false }

@Composable
fun HilalTheme(settings: Settings, appearance: Appearance, content: @Composable () -> Unit) {
    val isDark = appearance.isDark
    val accent by animateColorAsState(appearance.accent, MotionScheme.expressive().defaultEffectsSpec(), label = "accent")
    val context = LocalContext.current
    val colors = when {
        Build.VERSION.SDK_INT < Build.VERSION_CODES.S || !appearance.usesWallpaper -> remember(accent, isDark) { colorSchemeOf(accent, isDark) }
        isDark -> dynamicDarkColorScheme(context)
        else -> dynamicLightColorScheme(context)
    }
    // Colored text would be hard to read on what shines through glass.
    val ink = if (isDark) Color.White else Color.Black

    val activity = LocalActivity.current as ComponentActivity
    LaunchedEffect(isDark) {
        val bars = SystemBarStyle.auto(TRANSPARENT, TRANSPARENT) { isDark }
        activity.enableEdgeToEdge(bars, bars)
    }

    CompositionLocalProvider(LocalIsGlass provides settings.isGlass, LocalHaptics provides rememberHaptics(settings.haptics)) {
        MaterialExpressiveTheme(if (settings.isGlass) colors.copy(onSurface = ink, onSurfaceVariant = ink.copy(alpha = 0.72f)) else colors) {
            // No Surface does this for the screens, which draw their own backgrounds.
            CompositionLocalProvider(LocalContentColor provides MaterialTheme.colorScheme.onSurface, content = content)
        }
    }
}
