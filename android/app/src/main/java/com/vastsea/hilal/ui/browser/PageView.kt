package com.vastsea.hilal.ui.browser

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.ViewConfiguration
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.nestedscroll.NestedScrollDispatcher
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.unit.Velocity
import androidx.core.graphics.scale
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.gecko.await
import kotlin.math.abs
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoView
import org.mozilla.geckoview.PanZoomController

/**
 * Where Gecko draws the page of [tab]. Gecko scrolls the page itself; when it is pulled down at
 * its top, [nestedScroll] gets the distance.
 */
@SuppressLint("ViewConstructor")
class PageView(context: Context, private val nestedScroll: NestedScrollDispatcher, background: Int) : GeckoView(context) {
    var tab: Tab? = null
        private set

    private var backend = BACKEND_SURFACE_VIEW
    private var barHeight = 0

    init {
        coverUntilFirstPaint(background)
    }

    fun show(tab: Tab) {
        this.tab = tab
        val next = tab.session
        if (session === next) return
        tab.isPainted = false
        releaseSession()
        setSession(next)
    }

    /** Only a texture can have round corners or shine through glass, but it is slower. */
    fun setTexture(isTexture: Boolean) {
        val next = if (isTexture) BACKEND_TEXTURE_VIEW else BACKEND_SURFACE_VIEW
        if (next == backend) return
        backend = next
        setViewBackend(next)
    }

    /** A bar covers the lowest [visible] pixels of the page, and at most [height] of them. */
    fun setBar(height: Int, visible: Int) {
        if (height != barHeight) {
            barHeight = height
            setDynamicToolbarMaxHeight(height)
        }
        setVerticalClipping(-visible)
    }

    /**
     * Tells Gecko where on the screen the page is now, for example for screen readers. By itself it
     * looks only when Android lays out the window, and Compose moves views without that.
     */
    fun onMoved() {
        if (isAttachedToWindow) gatherTransparentRegion(null)
    }

    suspend fun takePicture() {
        val tab = tab?.takeIf { it.isPainted && !it.isBlank && it.error == null } ?: return
        val picture = try {
            capturePixels().await() ?: return
        } catch (_: IllegalStateException) {
            // The page has left the screen in the meantime.
            return
        }
        tab.thumbnail = picture.scale(picture.width * 2 / 5, picture.height * 2 / 5).asImageBitmap()
        picture.recycle()
    }

    // Pulling

    private val slop = ViewConfiguration.get(context).scaledTouchSlop
    private var startX = 0f
    private var lastY = 0f

    /** The time of the touch that can still become a pull. */
    private var touch = NO_TOUCH
    private var isAtTop = false
    private var isPulling = false

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                startX = event.x
                lastY = event.y
                isAtTop = false
                isPulling = false
                val time = event.downTime
                touch = time
                onTouchEventForDetailResult(event).accept { result ->
                    if (touch == time) isAtTop = result != null && !result.isForPage && !result.canScrollUp
                }
                return true
            }
            MotionEvent.ACTION_MOVE -> {
                if (isPulling) {
                    pull(event.y - lastY)
                    lastY = event.y
                    return true
                }
                val down = event.y - lastY
                val sideways = abs(event.x - startX)
                if (touch != NO_TOUCH && isAtTop && down > slop && down > sideways) {
                    isPulling = true
                    lastY = event.y
                    // The page must not take the rest of the movement for its own.
                    val cancel = MotionEvent.obtain(event).apply { action = MotionEvent.ACTION_CANCEL }
                    super.onTouchEvent(cancel)
                    cancel.recycle()
                    return true
                }
                if (down < -slop || sideways > slop) touch = NO_TOUCH
            }
            MotionEvent.ACTION_POINTER_DOWN -> touch = NO_TOUCH
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> if (isPulling) {
                isPulling = false
                nestedScroll.coroutineScope.launch { nestedScroll.dispatchPreFling(Velocity.Zero) }
                return true
            }
        }
        return isPulling || super.onTouchEvent(event)
    }

    private fun pull(distance: Float) {
        val scroll = Offset(0f, distance)
        if (distance < 0) nestedScroll.dispatchPreScroll(scroll, NestedScrollSource.UserInput)
        else nestedScroll.dispatchPostScroll(Offset.Zero, scroll, NestedScrollSource.UserInput)
    }

    private companion object {
        const val NO_TOUCH = -1L
    }
}

/** A script of the page or something inside of it takes the touch. */
private val PanZoomController.InputResultDetail.isForPage: Boolean
    get() = handledResult() == PanZoomController.INPUT_RESULT_HANDLED_CONTENT

private val PanZoomController.InputResultDetail.canScrollUp: Boolean
    get() = scrollableDirections() and PanZoomController.SCROLLABLE_FLAG_TOP != 0
