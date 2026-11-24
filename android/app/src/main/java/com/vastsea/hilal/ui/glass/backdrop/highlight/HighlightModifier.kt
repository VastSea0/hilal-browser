/*
 * Vendored from Kyant0/backdrop v2.0.0 (io.github.kyant0:backdrop)
 * https://github.com/Kyant0/backdrop — Copyright 2025 Kyant0, Apache License 2.0
 *
 * Vendored so the library ships as source with this app (binary AARs compiled
 * against older Compose broke at runtime) and to add a backdrop resolution
 * scale for cheaper effect rendering. KMP expect/actual declarations were
 * merged into this single Android source set. Package renamed accordingly.
 */
package com.vastsea.hilal.ui.glass.backdrop.highlight

import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.PaintingStyle
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.ContentDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.layer.GraphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.node.DrawModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.invalidateDraw
import androidx.compose.ui.node.requireGraphicsContext
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.util.fastCoerceAtMost
import com.vastsea.hilal.ui.glass.backdrop.RuntimeShaderCacheImpl
import com.vastsea.hilal.ui.glass.backdrop.internal.ShapeProvider
import com.vastsea.hilal.ui.glass.backdrop.internal.blurIfChanged
import com.vastsea.hilal.ui.glass.backdrop.internal.clipOutline
import com.vastsea.hilal.ui.glass.backdrop.internal.setRuntimeShader
import com.vastsea.hilal.ui.glass.backdrop.isRuntimeShaderSupported
import kotlin.math.ceil

internal class HighlightElement(
    val shapeProvider: ShapeProvider,
    val highlight: () -> Highlight?
) : ModifierNodeElement<HighlightNode>() {

    override fun create(): HighlightNode {
        return HighlightNode(shapeProvider, highlight)
    }

    override fun update(node: HighlightNode) {
        node.shapeProvider = shapeProvider
        node.highlight = highlight
        node.invalidateDraw()
    }

    override fun InspectorInfo.inspectableProperties() {
        name = "highlight"
        properties["shapeProvider"] = shapeProvider
        properties["highlight"] = highlight
    }

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is HighlightElement) return false

        if (shapeProvider != other.shapeProvider) return false
        if (highlight != other.highlight) return false

        return true
    }

    override fun hashCode(): Int {
        var result = shapeProvider.hashCode()
        result = 31 * result + highlight.hashCode()
        return result
    }
}

internal class HighlightNode(
    var shapeProvider: ShapeProvider,
    var highlight: () -> Highlight?
) : DrawModifierNode, Modifier.Node() {

    override val shouldAutoInvalidate: Boolean = false

    private var highlightLayer: GraphicsLayer? = null

    private val paint =
        Paint().apply {
            style = PaintingStyle.Stroke
        }
    private var clipPath: Path? = null
    private var prevBlurRadius: Float = Float.NaN

    private val runtimeShaderCache = RuntimeShaderCacheImpl()

    private var isCacheValid: Boolean = false
    private var cachedSize: Size = Size.Unspecified
    private var cachedDensity: Float = Float.NaN
    private var cachedLayoutDirection: LayoutDirection? = null
    private var cachedShape: Shape? = null
    private var cachedWidthPx: Float = Float.NaN
    private var cachedBlurRadiusPx: Float = Float.NaN
    private var cachedStyle: HighlightStyle? = null

    override fun ContentDrawScope.draw() {
        val highlight = highlight()
        if (highlight == null || highlight.width.value <= 0f || highlight.alpha <= 0f || size.width <= 0f || size.height <= 0f) {
            return drawContent()
        }

        drawContent()

        val highlightLayer = highlightLayer ?: return
        val size = size
        val density: Density = this
        val layoutDirection = layoutDirection
        val currentShape = shapeProvider.innerShape
        val widthPx = highlight.width.toPx()
        val blurRadiusPx = highlight.blurRadius.toPx()
        val style = highlight.style

        val needsRecord =
            !isCacheValid ||
                cachedSize != size ||
                cachedDensity != density.density ||
                cachedLayoutDirection != layoutDirection ||
                cachedShape != currentShape ||
                cachedWidthPx != widthPx ||
                cachedBlurRadiusPx != blurRadiusPx ||
                cachedStyle != style

        if (needsRecord) {
            val safeSize =
                IntSize(
                    ceil(size.width).toInt() + 2,
                    ceil(size.height).toInt() + 2
                )

            val outline = shapeProvider.shape.createOutline(size, layoutDirection, density)
            configurePaint(highlight, currentShape, widthPx, blurRadiusPx)

            val simpleRadius = (outline as? Outline.Rounded)?.roundRect?.simpleRadiusOrNaN() ?: Float.NaN
            if (!simpleRadius.isNaN()) {
                highlightLayer.setRoundRectOutline(Offset(1f, 1f), size, simpleRadius)
                highlightLayer.clip = true
                highlightLayer.record(safeSize) {
                    translate(1f, 1f) {
                        drawContext.canvas.drawOutline(outline, paint)
                    }
                }
            } else if (outline is Outline.Rectangle) {
                highlightLayer.setRectOutline(Offset(1f + outline.rect.left, 1f + outline.rect.top), outline.rect.size)
                highlightLayer.clip = true
                highlightLayer.record(safeSize) {
                    translate(1f, 1f) {
                        drawContext.canvas.drawOutline(outline, paint)
                    }
                }
            } else {
                highlightLayer.clip = false
                val path =
                    if (outline is Outline.Rounded) {
                        clipPath ?: Path().also { clipPath = it }
                    } else {
                        null
                    }
                highlightLayer.record(safeSize) {
                    translate(1f, 1f) {
                        val canvas = drawContext.canvas
                        canvas.save()
                        canvas.clipOutline(outline, path)
                        canvas.drawOutline(outline, paint)
                        canvas.restore()
                    }
                }
            }

            cachedSize = size
            cachedDensity = density.density
            cachedLayoutDirection = layoutDirection
            cachedShape = currentShape
            cachedWidthPx = widthPx
            cachedBlurRadiusPx = blurRadiusPx
            cachedStyle = style
            isCacheValid = true
        }

        highlightLayer.alpha = highlight.alpha
        highlightLayer.blendMode = style.blendMode

        translate(-1f, -1f) {
            drawLayer(highlightLayer)
        }
    }

    override fun onAttach() {
        val graphicsContext = requireGraphicsContext()
        highlightLayer = graphicsContext.createGraphicsLayer()
        isCacheValid = false
    }

    override fun onDetach() {
        val graphicsContext = requireGraphicsContext()
        highlightLayer?.let { layer ->
            graphicsContext.releaseGraphicsLayer(layer)
            highlightLayer = null
        }
        clipPath = null
        runtimeShaderCache.clear()
        paint.setRuntimeShader(null)
        isCacheValid = false
        cachedShape = null
        cachedStyle = null
        prevBlurRadius = Float.NaN
    }

    private fun DrawScope.configurePaint(
        highlight: Highlight,
        shape: Shape,
        widthPx: Float,
        blurRadiusPx: Float,
    ) {
        paint.color = highlight.style.color
        paint.strokeWidth = ceil(widthPx.fastCoerceAtMost(size.minDimension / 2f)) * 2f
        prevBlurRadius = paint.blurIfChanged(blurRadiusPx, prevBlurRadius)
        if (isRuntimeShaderSupported()) {
            val shader =
                with(highlight.style) {
                    createShader(
                        shape = shape,
                        runtimeShaderCache = runtimeShaderCache
                    )
                }
            paint.setRuntimeShader(shader)
        }
    }
}

private fun RoundRect.simpleRadiusOrNaN(): Float {
    val rx = topLeftCornerRadius.x
    if (rx != topLeftCornerRadius.y) return Float.NaN
    if (topRightCornerRadius.x != rx || topRightCornerRadius.y != rx) return Float.NaN
    if (bottomRightCornerRadius.x != rx || bottomRightCornerRadius.y != rx) return Float.NaN
    if (bottomLeftCornerRadius.x != rx || bottomLeftCornerRadius.y != rx) return Float.NaN
    return rx
}
