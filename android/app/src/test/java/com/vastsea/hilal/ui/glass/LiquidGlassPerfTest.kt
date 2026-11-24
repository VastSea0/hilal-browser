package com.vastsea.hilal.ui.glass

import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.CornerSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.data.computeWallpaperSampleSize
import com.vastsea.hilal.ui.glass.backdrop.BackdropEffectScopeImpl
import com.vastsea.hilal.ui.glass.backdrop.internal.ShapeProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.sin

class LiquidGlassPerfTest {

    @Test
    fun shapeProviderUsesStructuralLambdaEqualityAndCachesOutlines() {
        val circleProvider: () -> Shape = { CircleShape }
        val roundedProvider: () -> Shape = { RoundedCornerShape(20.dp) }

        val first = ShapeProvider(circleProvider)
        val second = ShapeProvider(circleProvider)
        val different = ShapeProvider(roundedProvider)

        assertEquals(first, second)
        assertEquals(first.hashCode(), second.hashCode())
        assertNotEquals(first, different)

        val density = Density(3f)
        val outlineA = first.shape.createOutline(Size(120f, 56f), LayoutDirection.Ltr, density)
        val outlineB = first.shape.createOutline(Size(120f, 56f), LayoutDirection.Ltr, density)
        assertSame(outlineA, outlineB)
    }

    @Test
    fun pillSquashRingBufferMatchesReferenceImplementationAcrossWrapAndResize() {
        val optimized = PillSquashModel()
        val reference = ReferencePillSquashModel()

        optimized.start()
        reference.start()

        val dt = 1.0 / 240.0
        var now = 0.0
        // 300 frames (> initial 64 capacity and > 0.3s window) so both ring wrap and resize occur.
        for (frame in 0 until 300) {
            now += dt
            val x = 140.0 * sin(now * 9.5) + 35.0 * sin(now * 23.0)
            val actual = optimized.track(x, now, dt)
            val expected = reference.track(x, now, dt)
            assertEquals("Frame $frame mismatch", expected, actual, 1e-12)
        }

        optimized.stop()
        reference.stop()
        assertEquals(0.0, optimized.track(10.0, now + dt, dt), 0.0)
    }

    @Test
    fun wallpaperSampleSizeCapsUltraHighResImagesWithoutUndersamplingDisplay() {
        assertEquals(1, computeWallpaperSampleSize(1440, 3200))
        assertEquals(1, computeWallpaperSampleSize(2560, 1440))
        assertEquals(2, computeWallpaperSampleSize(4032, 3024))
        assertEquals(2, computeWallpaperSampleSize(5120, 2880))
        assertEquals(4, computeWallpaperSampleSize(8064, 6048))
        assertEquals(4, computeWallpaperSampleSize(12000, 9000))
    }

    @Test
    fun backdropEffectScopeScalesDensityWithContentScaleSoDpCornersMatchLayerGrid() {
        val effectScope = object : BackdropEffectScopeImpl() {
            override val shape: Shape = RoundedCornerShape(32.dp)
        }
        val drawScope = CanvasDrawScope()
        val noopCanvas = object : Canvas by NoopCanvas {}
        var updated = false
        drawScope.draw(
            density = Density(density = 3f, fontScale = 1.15f),
            layoutDirection = LayoutDirection.Ltr,
            canvas = noopCanvas,
            size = Size(1080f, 1800f),
        ) {
            updated = effectScope.update(this, contentScale = 0.33f)
        }
        assertTrue(updated)
        assertEquals(3f * 0.33f, effectScope.density, 1e-5f)
        assertEquals(1080f * 0.33f, effectScope.size.width, 1e-3f)
        val cornerPx = CornerSize(32.dp).toPx(effectScope.size, effectScope)
        assertEquals(32f * 3f * 0.33f, cornerPx, 1e-4f)
    }

    private object NoopCanvas : Canvas {
        override fun save() = Unit
        override fun restore() = Unit
        override fun saveLayer(bounds: androidx.compose.ui.geometry.Rect, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun translate(dx: Float, dy: Float) = Unit
        override fun scale(sx: Float, sy: Float) = Unit
        override fun rotate(degrees: Float) = Unit
        override fun skew(sx: Float, sy: Float) = Unit
        override fun concat(matrix: androidx.compose.ui.graphics.Matrix) = Unit
        override fun clipRect(left: Float, top: Float, right: Float, bottom: Float, clipOp: androidx.compose.ui.graphics.ClipOp) = Unit
        override fun clipPath(path: androidx.compose.ui.graphics.Path, clipOp: androidx.compose.ui.graphics.ClipOp) = Unit
        override fun drawLine(p1: androidx.compose.ui.geometry.Offset, p2: androidx.compose.ui.geometry.Offset, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawRect(left: Float, top: Float, right: Float, bottom: Float, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawRoundRect(left: Float, top: Float, right: Float, bottom: Float, radiusX: Float, radiusY: Float, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawOval(left: Float, top: Float, right: Float, bottom: Float, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawCircle(center: androidx.compose.ui.geometry.Offset, radius: Float, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawArc(left: Float, top: Float, right: Float, bottom: Float, startAngle: Float, sweepAngle: Float, useCenter: Boolean, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawPath(path: androidx.compose.ui.graphics.Path, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawImage(image: androidx.compose.ui.graphics.ImageBitmap, topLeftOffset: androidx.compose.ui.geometry.Offset, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawImageRect(image: androidx.compose.ui.graphics.ImageBitmap, srcOffset: androidx.compose.ui.unit.IntOffset, srcSize: androidx.compose.ui.unit.IntSize, dstOffset: androidx.compose.ui.unit.IntOffset, dstSize: androidx.compose.ui.unit.IntSize, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawPoints(pointMode: androidx.compose.ui.graphics.PointMode, points: List<androidx.compose.ui.geometry.Offset>, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawRawPoints(pointMode: androidx.compose.ui.graphics.PointMode, points: FloatArray, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun drawVertices(vertices: androidx.compose.ui.graphics.Vertices, blendMode: androidx.compose.ui.graphics.BlendMode, paint: androidx.compose.ui.graphics.Paint) = Unit
        override fun enableZ() = Unit
        override fun disableZ() = Unit
    }

    private class ReferencePillSquashModel {
        private val history = ArrayList<Pair<Double, Double>>()
        private var isTracking = false
        private var value = 0.0

        fun start() {
            history.clear()
            value = 0.0
            isTracking = true
        }

        fun stop() {
            isTracking = false
            history.clear()
            value = 0.0
        }

        fun track(x: Double, now: Double, dt: Double): Double {
            if (!isTracking) return value
            history.add(x to now)
            val cutoff = now - 0.3
            history.removeAll { it.second < cutoff }
            val raw = (averageAcceleration() * 0.00007).coerceIn(-0.12, 0.12)
            val ease = (dt / 0.18).coerceIn(0.0, 1.0)
            value += (raw - value) * ease
            return value
        }

        private fun averageAcceleration(): Double {
            if (history.size < 3) return 0.0
            val velocities = ArrayList<Pair<Double, Double>>(history.size)
            for (i in 1 until history.size) {
                val dt = history[i].second - history[i - 1].second
                if (dt <= 0) continue
                velocities.add(
                    (history[i].first - history[i - 1].first) / dt to
                        (history[i].second + history[i - 1].second) / 2,
                )
            }
            if (velocities.size < 2) return 0.0
            var total = 0.0
            var count = 0
            for (i in 1 until velocities.size) {
                val dt = velocities[i].second - velocities[i - 1].second
                if (dt <= 0) continue
                total += (velocities[i].first - velocities[i - 1].first) / dt
                count++
            }
            return if (count == 0) 0.0 else total / count
        }
    }
}
