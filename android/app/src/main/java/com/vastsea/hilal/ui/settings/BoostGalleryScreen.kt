package com.vastsea.hilal.ui.settings

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.BoostShareClient
import com.vastsea.hilal.data.SharedBoostPreview
import com.vastsea.hilal.data.SharedBoostRef
import com.vastsea.hilal.ui.browser.summarizeBoostFeatures
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.library.LibraryScaffold

@Composable
fun BoostGalleryScreen(
    container: AppContainer,
    onBack: () -> Unit,
    onOpenUrl: (String) -> Unit,
) {
    val context = LocalContext.current
    val glass = isLiquidGlassActive()
    val installedBoosts by container.boosts.allBoosts.collectAsState()
    var items by remember { mutableStateOf(BoostShareClient.COMMUNITY_SHOWCASE) }

    LaunchedEffect(Unit) {
        val updated = BoostShareClient.COMMUNITY_SHOWCASE.toMutableList()
        for (remoteId in BoostShareClient.GALLERY_BOOST_IDS) {
            val remote = BoostShareClient.resolve(SharedBoostRef.RemoteId(remoteId)) ?: continue
            val idx = updated.indexOfFirst { it.id == remoteId }
            if (idx >= 0) {
                updated[idx] = remote.copy(
                    boost = remote.boost.copy(id = updated[idx].boost.id),
                )
            } else {
                updated.add(0, remote)
            }
        }
        items = updated
    }

    LibraryScaffold(
        title = stringResource(R.string.boost_gallery_title),
        onBack = onBack,
        actions = {
            IconButton(onClick = { onOpenUrl("${BoostShareClient.DEFAULT_BASE_URL}/boosts") }) {
                Icon(
                    Icons.AutoMirrored.Outlined.OpenInNew,
                    contentDescription = stringResource(R.string.boost_gallery_open_web),
                )
            }
        },
    ) { padding ->
        val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        val subColor = if (glass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant

        LazyColumn(
            contentPadding = PaddingValues(
                start = 16.dp,
                end = 16.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 28.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(14.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            item(key = "intro") {
                Text(
                    text = stringResource(R.string.boost_gallery_subtitle),
                    style = MaterialTheme.typography.bodyMedium,
                    color = subColor,
                    modifier = Modifier.padding(horizontal = 4.dp, vertical = 4.dp),
                )
            }

            items(items, key = { it.id ?: it.boost.id }) { entry ->
                val isInstalled = installedBoosts.any {
                    it.id == entry.boost.id || (it.host == entry.boost.host && it.name == entry.boost.name)
                }
                GalleryBoostCard(
                    entry = entry,
                    isInstalled = isInstalled,
                    glass = glass,
                    fgColor = fgColor,
                    subColor = subColor,
                    onInstall = {
                        container.boosts.upsert(entry.boost.copy(enabled = true), keepEvenIfEmpty = true)
                        Toast.makeText(context, R.string.boost_imported, Toast.LENGTH_SHORT).show()
                    },
                    onOpenSite = { onOpenUrl("https://${entry.boost.host}") },
                )
            }
        }
    }
}

@Composable
private fun GalleryBoostCard(
    entry: SharedBoostPreview,
    isInstalled: Boolean,
    glass: Boolean,
    fgColor: Color,
    subColor: Color,
    onInstall: () -> Unit,
    onOpenSite: () -> Unit,
) {
    val cardShape = RoundedCornerShape(24.dp)
    val badgeShape = MaterialShapes.Cookie9Sided.toShape()
    val swatch = Color(entry.boost.primaryAccentArgb())

    val cardContent: @Composable () -> Unit = {
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.padding(18.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(44.dp)
                        .background(swatch.copy(alpha = 0.22f), badgeShape)
                        .border(1.5.dp, swatch, badgeShape),
                ) {
                    Box(
                        modifier = Modifier
                            .size(18.dp)
                            .background(swatch, CircleShape),
                    )
                }
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        text = entry.boost.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = fgColor,
                    )
                    val meta = buildString {
                        append(entry.boost.host)
                        if (!entry.author.isNullOrBlank()) {
                            append(" · ")
                            append(stringResource(R.string.boost_gallery_author, entry.author))
                        }
                    }
                    Text(
                        text = meta,
                        style = MaterialTheme.typography.bodySmall,
                        color = subColor,
                    )
                }
            }

            Text(
                text = summarizeBoostFeatures(entry.boost),
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.primary,
            )

            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                if (isInstalled) {
                    FilledTonalButton(
                        onClick = onInstall,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Outlined.Check, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.boost_gallery_installed))
                    }
                } else {
                    Button(
                        onClick = onInstall,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Outlined.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.boost_gallery_install))
                    }
                }
                FilledTonalButton(onClick = onOpenSite) {
                    Text(stringResource(R.string.boost_gallery_open_site, entry.boost.host))
                }
            }
        }
    }

    if (glass) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .lightweightLiquidGlass(cardShape, MaterialTheme.colorScheme.surfaceContainerHigh),
        ) {
            cardContent()
        }
    } else {
        Surface(
            shape = cardShape,
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            modifier = Modifier.fillMaxWidth(),
        ) {
            cardContent()
        }
    }
}
