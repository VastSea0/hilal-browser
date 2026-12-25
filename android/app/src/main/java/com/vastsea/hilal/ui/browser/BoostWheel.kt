package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.drag
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.round
import com.vastsea.hilal.R
import com.vastsea.hilal.data.Boost
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

private val SIZE = 192.dp

/** From the middle to where a dot is for the most vivid color. */
private val REACH = SIZE * 0.4f

/** How far from the middle of a dot it can be taken. */
private val GRIP = 24.dp

private val RAINBOW = Brush.sweepGradient(List(13) { Color.hsl(it * 30f % 360, 0.9f, 0.55f) })
private val GRAY = Color.hsl(0f, 0f, 0.55f)

/**
 * Sets the tint of a Boost: its hue is the angle, and how vivid it is the distance from the
 * middle. The small dot has the hue of light areas. Both can be dragged, and the large one also
 * goes where the wheel is tapped. Any other movement scrolls the list around the wheel.
 */
@Composable
fun BoostWheel(boost: Boost, modifier: Modifier = Modifier, onChange: (Boost) -> Unit) {
    val current by rememberUpdatedState(boost)
    val change by rememberUpdatedState(onChange)
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(SIZE)
            .drawBehind {
                rotate(-90f) { drawCircle(RAINBOW) }
                drawCircle(Brush.radialGradient(listOf(GRAY, Color.Transparent)))
            }
            .pointerInput(Unit) {
                val center = Offset(size.width / 2f, size.height / 2f)
                awaitEachGesture {
                    val down = awaitFirstDown()
                    val touched = down.position - center
                    val toTint = (touched - place(current.hue, current.vividness, REACH.toPx())).getDistance()
                    val toLight = (touched - place(current.lightHue, current.vividness, REACH.toPx())).getDistance()
                    val isLight = toLight < toTint && toLight < GRIP.toPx()

                    fun move(position: Offset) {
                        val (x, y) = position - center
                        val hue = (atan2(x, -y) * 180 / PI.toFloat()).mod(360f)
                        val distance = (position - center).getDistance() / REACH.toPx()
                        change(
                            if (isLight) current.copy(lightHueOffset = (hue - current.hue).mod(360f))
                            else current.copy(hue = hue, vividness = distance.coerceAtMost(1f)),
                        )
                    }
                    if (!isLight && toTint > GRIP.toPx()) {
                        waitForUpOrCancellation()?.let { move(it.position) }
                        return@awaitEachGesture
                    }
                    down.consume()
                    drag(down.id) {
                        it.consume()
                        move(it.position)
                    }
                }
            }
            .adjustable(stringResource(R.string.boost_vividness), boost.vividness, 0f..1f) { change(current.copy(vividness = it)) },
    ) {
        Dot(
            boost.lightHue,
            boost.vividness,
            18.dp,
            Modifier.adjustable(stringResource(R.string.boost_light_hue), boost.lightHue, 0f..360f) {
                change(current.copy(lightHueOffset = (it - current.hue).mod(360f)))
            },
        )
        Dot(
            boost.hue,
            boost.vividness,
            28.dp,
            Modifier.adjustable(stringResource(R.string.boost_hue), boost.hue, 0f..360f) { change(current.copy(hue = it.mod(360f))) },
        )
    }
}

private val Boost.lightHue: Float get() = (hue + lightHueOffset).mod(360f)

/** Zero degrees are at the top. */
private fun place(hue: Float, vividness: Float, reach: Float): Offset {
    val angle = hue * PI.toFloat() / 180
    return Offset(sin(angle), -cos(angle)) * (vividness * reach)
}

@Composable
private fun Dot(hue: Float, vividness: Float, size: Dp, modifier: Modifier) = Box(
    Modifier
        .offset { place(hue, vividness, REACH.toPx()).round() }
        .size(size)
        .then(modifier)
        .background(Color.hsl(hue, vividness, 0.5f), CircleShape)
        .border(2.dp, Color.White, CircleShape),
)

/** Lets screen readers use a part that others drag. */
private fun Modifier.adjustable(name: String, value: Float, range: ClosedFloatingPointRange<Float>, onChange: (Float) -> Unit) = semantics {
    contentDescription = name
    progressBarRangeInfo = ProgressBarRangeInfo(value, range)
    setProgress {
        onChange(it.coerceIn(range))
        true
    }
}
