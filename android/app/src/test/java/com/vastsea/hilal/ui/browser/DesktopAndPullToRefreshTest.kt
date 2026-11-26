package com.vastsea.hilal.ui.browser

import com.vastsea.hilal.browser.TabState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.mozilla.geckoview.PanZoomController

class DesktopAndPullToRefreshTest {

    @Test
    fun rubberBandPullIsMonotonicAndBoundedBelowMax() {
        val maxPull = 396f
        assertEquals(0f, rubberBandPull(0f, maxPull), 0f)
        assertEquals(0f, rubberBandPull(-25f, maxPull), 0f)

        var prev = 0f
        for (step in 1..20) {
            val raw = step * 40f
            val pulled = rubberBandPull(raw, maxPull)
            assertTrue("Expected monotonic increase at $raw", pulled > prev)
            assertTrue("Expected asymptotic cap below $maxPull", pulled < maxPull)
            prev = pulled
        }
    }

    @Test
    fun overscrollPullRespectsApzContentConsumeAndInnerScrollableContainers() {
        assertTrue(
            shouldAllowOverscrollPull(
                PanZoomController.INPUT_RESULT_UNHANDLED,
                PanZoomController.SCROLLABLE_FLAG_BOTTOM,
            ),
        )
        assertTrue(
            shouldAllowOverscrollPull(
                PanZoomController.INPUT_RESULT_HANDLED,
                PanZoomController.SCROLLABLE_FLAG_BOTTOM,
            ),
        )
        assertFalse(
            shouldAllowOverscrollPull(
                PanZoomController.INPUT_RESULT_HANDLED_CONTENT,
                PanZoomController.SCROLLABLE_FLAG_NONE,
            ),
        )
        assertFalse(
            shouldAllowOverscrollPull(
                PanZoomController.INPUT_RESULT_HANDLED,
                PanZoomController.SCROLLABLE_FLAG_TOP or PanZoomController.SCROLLABLE_FLAG_BOTTOM,
            ),
        )
    }

    @Test
    fun tabStateDefaultsToMobileModeAndCopiesDesktopFlag() {
        val initial = TabState(id = "t1", url = "https://example.com")
        assertFalse(initial.desktopMode)
        val toggled = initial.copy(desktopMode = true)
        assertTrue(toggled.desktopMode)
    }
}

