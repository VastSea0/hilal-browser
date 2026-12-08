package com.vastsea.hilal.ui.browser

import android.content.Context
import android.graphics.Bitmap
import android.view.MotionEvent
import android.view.ViewConfiguration
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import com.vastsea.hilal.addons.await
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoView
import org.mozilla.geckoview.PanZoomController
import kotlin.math.abs

/** Holds the one GeckoView of the browser screen so other components can capture and drive it. */
@Stable
class GeckoHostState {
    internal var view: GeckoView? by mutableStateOf(null)

    /** A downscaled screenshot of what the view shows, or null if Gecko has not painted yet. */
    suspend fun capture(scale: Float = 0.4f): Bitmap? {
        val v = view ?: return null
        if (v.session == null || v.width == 0) return null
        val full = runCatching { v.capturePixels().await() }.getOrNull() ?: return null
        val w = (full.width * scale).toInt().coerceAtLeast(1)
        val h = (full.height * scale).toInt().coerceAtLeast(1)
        return Bitmap.createScaledBitmap(full, w, h, true).also { if (it !== full) full.recycle() }
    }
}

@Composable
fun rememberGeckoHostState() = remember { GeckoHostState() }

internal fun rubberBandPull(rawDragPx: Float, maxPullPx: Float): Float {
    if (rawDragPx <= 0f || maxPullPx <= 0f) return 0f
    val damped = rawDragPx * 0.55f
    return (maxPullPx * damped) / (maxPullPx + damped)
}

internal fun shouldAllowOverscrollPull(handledResult: Int, scrollableDirections: Int): Boolean {
    if (handledResult == PanZoomController.INPUT_RESULT_HANDLED_CONTENT) return false
    if ((scrollableDirections and PanZoomController.SCROLLABLE_FLAG_TOP) != 0) return false
    return true
}

/**
 * GeckoView subclass that detects vertical downward pulls initiated while the page is at y == 0
 * and APZ confirms no inner scrollable container or preventDefault() handler owns the touch.
 */
private class PullToRefreshGeckoView(context: Context) : GeckoView(context) {
    private val touchSlop = ViewConfiguration.get(context).scaledTouchSlop.toFloat()

    var pullEnabled: Boolean = false
    var isPageAtTop: Boolean = true
    var maxPullPx: Float = 1f
    var triggerPullPx: Float = 1f
    var onPullOffsetChanged: ((Float) -> Unit)? = null
    var onPullThresholdCrossed: (() -> Unit)? = null
    var onPullFinished: ((Boolean) -> Unit)? = null
    var onTouchDown: (() -> Unit)? = null

    private var activePointerId = MotionEvent.INVALID_POINTER_ID
    private var downX = 0f
    private var downY = 0f
    private var pullStartY = 0f
    private var currentPullPx = 0f
    private var pulling = false
    private var gestureRejected = false
    private var thresholdArmed = false
    private var apzAllowsPull: Boolean? = null
    private var gestureSeq = 0

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                onTouchDown?.invoke()
                gestureSeq++
                val seq = gestureSeq
                activePointerId = event.getPointerId(0)
                downX = event.x
                downY = event.y
                pullStartY = downY
                currentPullPx = 0f
                pulling = false
                thresholdArmed = false
                apzAllowsPull = null
                if (!pullEnabled || !isPageAtTop || session == null || event.pointerCount > 1) {
                    gestureRejected = true
                    return super.onTouchEvent(event)
                }
                gestureRejected = false
                onTouchEventForDetailResult(event).accept({ detail ->
                    if (seq != gestureSeq || detail == null) return@accept
                    val allowed = shouldAllowOverscrollPull(
                        detail.handledResult(),
                        detail.scrollableDirections(),
                    )
                    apzAllowsPull = allowed
                    if (!allowed) {
                        gestureRejected = true
                        if (pulling) cancelActivePull()
                    }
                }, { _ -> })
                return true
            }

            MotionEvent.ACTION_POINTER_DOWN -> {
                gestureRejected = true
                if (pulling) cancelActivePull()
                return super.onTouchEvent(event)
            }

            MotionEvent.ACTION_MOVE -> {
                if (gestureRejected || !pullEnabled) {
                    return super.onTouchEvent(event)
                }
                val pointerIndex = event.findPointerIndex(activePointerId)
                if (pointerIndex < 0) {
                    gestureRejected = true
                    if (pulling) cancelActivePull()
                    return super.onTouchEvent(event)
                }
                val x = event.getX(pointerIndex)
                val y = event.getY(pointerIndex)
                if (!pulling) {
                    val dx = x - downX
                    val dy = y - downY
                    if (!isPageAtTop || dy < -touchSlop || (abs(dx) > touchSlop && abs(dx) > abs(dy) * 0.8f)) {
                        gestureRejected = true
                        return super.onTouchEvent(event)
                    }
                    if (dy > touchSlop && dy > abs(dx) * 1.25f && apzAllowsPull != false) {
                        pulling = true
                        pullStartY = y
                        val cancel = MotionEvent.obtain(event).apply {
                            action = MotionEvent.ACTION_CANCEL
                            setLocation(x, y)
                        }
                        super.onTouchEvent(cancel)
                        cancel.recycle()
                        updatePull(0f)
                        return true
                    }
                    return super.onTouchEvent(event)
                }

                val raw = (y - pullStartY).coerceAtLeast(0f)
                updatePull(rubberBandPull(raw, maxPullPx))
                return true
            }

            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                activePointerId = MotionEvent.INVALID_POINTER_ID
                if (pulling) {
                    val triggered = event.actionMasked == MotionEvent.ACTION_UP &&
                        apzAllowsPull != false &&
                        currentPullPx >= triggerPullPx
                    pulling = false
                    thresholdArmed = false
                    currentPullPx = 0f
                    onPullFinished?.invoke(triggered)
                    return true
                }
                return super.onTouchEvent(event)
            }
        }
        return super.onTouchEvent(event)
    }

    private fun updatePull(offsetPx: Float) {
        currentPullPx = offsetPx
        onPullOffsetChanged?.invoke(offsetPx)
        val crossed = offsetPx >= triggerPullPx
        if (crossed && !thresholdArmed) {
            thresholdArmed = true
            onPullThresholdCrossed?.invoke()
        } else if (!crossed && thresholdArmed) {
            thresholdArmed = false
        }
    }

    private fun cancelActivePull() {
        pulling = false
        thresholdArmed = false
        currentPullPx = 0f
        onPullFinished?.invoke(false)
    }
}

/**
 * Shows [session] in a GeckoView. The bottom bar floats over the page, so Gecko is told how
 * tall it is ([toolbarMaxHeightPx]) and how much of it currently covers the page
 * ([toolbarVisibleHeightPx]); fixed-position page elements then stay above the bar.
 */
@Composable
fun GeckoHost(
    state: GeckoHostState,
    session: GeckoSession?,
    toolbarMaxHeightPx: Int,
    toolbarVisibleHeightPx: () -> Int,
    modifier: Modifier = Modifier,
    useTextureBackend: Boolean = false,
    pullEnabled: Boolean = false,
    isPageAtTop: Boolean = true,
    maxPullPx: Float = 0f,
    triggerPullPx: Float = 0f,
    onPullOffsetChanged: ((Float) -> Unit)? = null,
    onPullThresholdCrossed: (() -> Unit)? = null,
    onPullFinished: ((Boolean) -> Unit)? = null,
    onTouchDown: (() -> Unit)? = null,
) {
    val context = LocalContext.current
    val view = remember {
        PullToRefreshGeckoView(context).apply {
            if (useTextureBackend) {
                setViewBackend(GeckoView.BACKEND_TEXTURE_VIEW)
            }
            // A GeckoView never draws anything until a session paints into it, so start
            // with the window background rather than a black surface.
            coverUntilFirstPaint(android.graphics.Color.TRANSPARENT)
        }
    }
    val currentBackend = remember {
        intArrayOf(if (useTextureBackend) GeckoView.BACKEND_TEXTURE_VIEW else GeckoView.BACKEND_SURFACE_VIEW)
    }
    DisposableEffect(view) {
        state.view = view
        onDispose {
            view.releaseSession()
            state.view = null
        }
    }
    AndroidView(
        factory = { view },
        modifier = modifier,
        update = { v ->
            val desiredBackend = if (useTextureBackend) {
                GeckoView.BACKEND_TEXTURE_VIEW
            } else {
                GeckoView.BACKEND_SURFACE_VIEW
            }
            if (currentBackend[0] != desiredBackend) {
                currentBackend[0] = desiredBackend
                v.setViewBackend(desiredBackend)
                v.coverUntilFirstPaint(android.graphics.Color.TRANSPARENT)
            }
            v.pullEnabled = pullEnabled
            v.isPageAtTop = isPageAtTop
            v.maxPullPx = maxPullPx
            v.triggerPullPx = triggerPullPx
            v.onPullOffsetChanged = onPullOffsetChanged
            v.onPullThresholdCrossed = onPullThresholdCrossed
            v.onPullFinished = onPullFinished
            v.onTouchDown = onTouchDown
            v.setTag(R_TAG_WANTED, session)
            attachWhenOpen(v, session)
            v.setDynamicToolbarMaxHeight(toolbarMaxHeightPx)
            v.setVerticalClipping(-toolbarVisibleHeightPx())
        },
    )
}

private val R_TAG_WANTED = com.vastsea.hilal.R.id.gecko_wanted_session

/**
 * GeckoView.setSession() opens an unopened session on a *new default runtime*, which would
 * crash next to ours. Sessions handed out through onNewSession are opened by Gecko a moment
 * later, so wait for that instead of attaching early.
 */
private fun attachWhenOpen(view: GeckoView, session: GeckoSession?) {
    if (view.getTag(R_TAG_WANTED) !== session || view.session === session) return
    if (session == null) {
        view.releaseSession()
        return
    }
    if (!session.isOpen) {
        view.postOnAnimation { attachWhenOpen(view, session) }
        return
    }
    if (view.session != null) view.releaseSession()
    view.setSession(session)
}
