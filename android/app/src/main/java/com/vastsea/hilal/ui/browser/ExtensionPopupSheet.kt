package com.vastsea.hilal.ui.browser

import android.graphics.Color as AndroidColor
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.AddonPopup
import com.vastsea.hilal.ui.glass.GlassIconButton
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.liquidGlass
import org.mozilla.geckoview.GeckoView

private val PopupSheetShape = RoundedCornerShape(32.dp)
private val PopupViewportShape = RoundedCornerShape(22.dp)

@Composable
fun ExtensionPopupHost(container: AppContainer) {
    val popup by container.addons.activePopup.collectAsState()
    val active = popup ?: return
    ExtensionPopupSheet(
        popup = active,
        onDismiss = { container.addons.closePopup() },
    )
}

@Composable
private fun ExtensionPopupSheet(
    popup: AddonPopup,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    val context = LocalContext.current
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface

    BackHandler(onBack = onDismiss)

    val popupView = remember(popup.session) {
        GeckoView(context).apply {
            if (glass) {
                setViewBackend(GeckoView.BACKEND_TEXTURE_VIEW)
            }
            coverUntilFirstPaint(AndroidColor.TRANSPARENT)
            setSession(popup.session)
        }
    }

    DisposableEffect(popupView) {
        onDispose {
            popupView.releaseSession()
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.42f))
            .clickable(
                indication = null,
                interactionSource = remember { MutableInteractionSource() },
                onClick = onDismiss,
            ),
        contentAlignment = Alignment.BottomCenter,
    ) {
        val cardModifier = Modifier
            .windowInsetsPadding(WindowInsets.navigationBars)
            .padding(horizontal = 12.dp, vertical = 12.dp)
            .widthIn(max = 640.dp)
            .fillMaxWidth()
            .then(
                if (glass) {
                    Modifier.liquidGlass(PopupSheetShape)
                } else {
                    Modifier
                },
            )
            .clickable(
                indication = null,
                interactionSource = remember { MutableInteractionSource() },
                onClick = {},
            )

        val inner: @Composable () -> Unit = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(14.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 6.dp, vertical = 4.dp),
                ) {
                    val bmp = remember(popup.icon) { popup.icon?.asImageBitmap() }
                    if (bmp != null) {
                        Image(bmp, contentDescription = null, modifier = Modifier.size(26.dp))
                    } else {
                        Icon(Icons.Outlined.Extension, contentDescription = null, tint = fgColor, modifier = Modifier.size(24.dp))
                    }
                    Text(
                        text = popup.addonName,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = fgColor,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    if (glass) {
                        GlassIconButton(onClick = onDismiss, size = 38.dp, useLightweight = true) {
                            Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.close), tint = fgColor, modifier = Modifier.size(18.dp))
                        }
                    } else {
                        IconButton(onClick = onDismiss, modifier = Modifier.size(38.dp)) {
                            Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.close))
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(440.dp)
                        .clip(PopupViewportShape)
                        .background(MaterialTheme.colorScheme.surface, PopupViewportShape),
                ) {
                    AndroidView(
                        factory = { popupView },
                        modifier = Modifier.fillMaxSize(),
                    )
                }
            }
        }

        if (glass) {
            Box(modifier = cardModifier) { inner() }
        } else {
            Surface(
                shape = PopupSheetShape,
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                shadowElevation = 6.dp,
                modifier = cardModifier,
            ) {
                inner()
            }
        }
    }
}

