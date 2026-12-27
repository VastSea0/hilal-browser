package com.vastsea.hilal.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.dp
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.backdrops.LayerBackdrop
import com.kyant.backdrop.backdrops.layerBackdrop
import com.kyant.backdrop.backdrops.rememberLayerBackdrop
import com.kyant.backdrop.drawBackdrop
import com.kyant.backdrop.effects.blur
import com.kyant.backdrop.effects.lens
import com.kyant.backdrop.effects.vibrancy
import com.vastsea.hilal.ui.theme.LocalIsGlass
import com.vastsea.hilal.ui.theme.isDark

/** What shines through glass. Null in Material's style, and inside of what shines through. */
val LocalBackdrop = staticCompositionLocalOf<Backdrop?> { null }

@Composable
fun rememberBackdrop(): LayerBackdrop? = if (LocalIsGlass.current) rememberLayerBackdrop() else null

/** Shows this in the glass that has [backdrop] as its [LocalBackdrop]. */
fun Modifier.behindGlass(backdrop: LayerBackdrop?) = if (backdrop == null) this else layerBackdrop(backdrop)

/** Something that floats: a surface, or glass with a tint of [color]. */
@Composable
fun Floating(
    modifier: Modifier = Modifier,
    shape: Shape = CircleShape,
    color: Color = MaterialTheme.colorScheme.surfaceContainerHigh,
    content: @Composable () -> Unit,
) {
    val backdrop = LocalBackdrop.current
    if (backdrop == null) {
        Surface(modifier, shape, color, MaterialTheme.colorScheme.onSurface, shadowElevation = 3.dp, content = content)
        return
    }
    // Strong enough for the words on it, even if a white page lies below a dark theme.
    val tint = color.copy(alpha = if (MaterialTheme.colorScheme.isDark) 0.7f else 0.55f)
    Surface(
        modifier.drawBackdrop(
            backdrop,
            shape = { shape },
            effects = {
                vibrancy()
                blur(8.dp.toPx())
                lens(refractionHeight = 24.dp.toPx(), refractionAmount = 24.dp.toPx(), depthEffect = true)
            },
            onDrawSurface = { drawRect(tint) },
        ),
        shape,
        Color.Transparent,
        MaterialTheme.colorScheme.onSurface,
        content = content,
    )
}

/** The background of a screen. In the glass style it has two glows, so that there is something to shine through. */
@Composable
fun Modifier.screenBackground(): Modifier {
    val colors = MaterialTheme.colorScheme
    if (!LocalIsGlass.current) return background(colors.surfaceContainer)
    return glows(colors.primary, colors.tertiary)
}

/** A background with a soft light in the colors [top] and [bottom]. */
@Composable
fun Modifier.glows(top: Color, bottom: Color): Modifier {
    val colors = MaterialTheme.colorScheme
    val strength = if (colors.isDark) 0.24f else 0.14f
    return drawWithCache {
        fun glow(color: Color, x: Float, y: Float) = Brush.radialGradient(
            listOf(color, Color.Transparent),
            Offset(size.width * x, size.height * y),
            radius = size.maxDimension * 0.7f,
        )
        val first = glow(top.copy(strength), 0.85f, 0.12f)
        val second = glow(bottom.copy(strength * 0.75f), 0.14f, 0.78f)
        onDrawBehind {
            drawRect(colors.background)
            drawRect(first)
            drawRect(second)
        }
    }
}
