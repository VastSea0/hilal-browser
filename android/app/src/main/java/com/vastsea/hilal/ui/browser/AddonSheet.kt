package com.vastsea.hilal.ui.browser

import android.annotation.SuppressLint
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.viewinterop.AndroidView
import com.vastsea.hilal.addons.AddonPopup
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.partOfWindow
import org.mozilla.geckoview.GeckoView

/** The page that belongs to the button of an add-on. */
@SuppressLint("ClickableViewAccessibility")
@Composable
fun AddonSheet(popup: AddonPopup, onClosed: () -> Unit) = Sheet(onClosed, popup.addon.name) {
    val background = MaterialTheme.colorScheme.surface.toArgb()
    AndroidView(
        factory = { context ->
            GeckoView(context).apply {
                setViewBackend(GeckoView.BACKEND_TEXTURE_VIEW)
                coverUntilFirstPaint(background)
                // Otherwise the sheet takes the movements that should scroll the page.
                setOnTouchListener { view, _ ->
                    view.parent.requestDisallowInterceptTouchEvent(true)
                    false
                }
            }
        },
        modifier = Modifier
            .fillMaxWidth()
            .height(partOfWindow(0.6f))
            .clip(MaterialTheme.shapes.large),
        onRelease = { it.releaseSession() },
        update = {
            if (it.session !== popup.session) {
                it.releaseSession()
                it.setSession(popup.session)
            }
        },
    )
}
