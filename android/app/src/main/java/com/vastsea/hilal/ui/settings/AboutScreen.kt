package com.vastsea.hilal.ui.settings

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.outlined.BugReport
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.NewReleases
import androidx.compose.material.icons.outlined.PrivacyTip
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.R
import com.vastsea.hilal.gecko.GeckoProvider
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.lightweightLiquidGlass
import com.vastsea.hilal.ui.glass.liquidGlassRim
import com.vastsea.hilal.ui.library.LibraryScaffold

private const val REPO_URL = "https://github.com/vastsea0/hilal-browser"
private const val RELEASES_URL = "https://github.com/vastsea0/hilal-browser/releases"
private const val ISSUES_URL = "https://github.com/vastsea0/hilal-browser/issues"
private const val PRIVACY_URL = "https://hilal-browser.vercel.app/privacy"

@Composable
fun AboutScreen(
    onBack: () -> Unit,
    onOpenUrl: (String) -> Unit,
    onNavigate: (Screen) -> Unit,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant

    val infiniteTransition = rememberInfiniteTransition(label = "aboutBadgeSpin")
    val badgeRotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 28_000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "badgeDeg",
    )

    LibraryScaffold(title = stringResource(R.string.settings_about), onBack = onBack) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(
                start = 12.dp,
                end = 12.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 28.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
            modifier = Modifier.fillMaxSize(),
        ) {
            item(key = "hero") {
                val badgeShape = MaterialShapes.Cookie9Sided.toShape()
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 20.dp),
                ) {
                    Box(contentAlignment = Alignment.Center, modifier = Modifier.size(104.dp)) {
                        Surface(
                            shape = badgeShape,
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier
                                .size(100.dp)
                                .graphicsLayer { rotationZ = badgeRotation }
                                .liquidGlassRim(badgeShape),
                        ) {}
                        Image(
                            painter = painterResource(R.drawable.ic_hilal_logo),
                            contentDescription = null,
                            modifier = Modifier.size(58.dp),
                        )
                    }
                    Spacer(Modifier.height(16.dp))
                    Text(
                        text = stringResource(R.string.app_name),
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = fgColor,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = stringResource(R.string.about_subtitle),
                        style = MaterialTheme.typography.bodyMedium,
                        color = subColor,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(Modifier.height(12.dp))
                    Surface(
                        shape = CircleShape,
                        color = MaterialTheme.colorScheme.secondaryContainer,
                    ) {
                        Text(
                            text = stringResource(R.string.about_zero_reporting_badge),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSecondaryContainer,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                        )
                    }
                }
            }

            item {
                SegmentedListItem(
                    onClick = {},
                    shapes = ListItemDefaults.segmentedShapes(0, 2),
                    supportingContent = { Text("${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE})") },
                ) {
                    Text(stringResource(R.string.app_name))
                }
            }
            item {
                SegmentedListItem(
                    onClick = {},
                    shapes = ListItemDefaults.segmentedShapes(1, 2),
                    supportingContent = {
                        Text(
                            GeckoProvider.engineVersion,
                            fontFamily = FontFamily.Monospace,
                        )
                    },
                ) {
                    Text(stringResource(R.string.about_engine_version))
                }
            }

            item(key = "linksSpacer") { Spacer(Modifier.height(12.dp)) }

            item {
                SegmentedListItem(
                    onClick = { onOpenUrl(REPO_URL) },
                    shapes = ListItemDefaults.segmentedShapes(0, 6),
                    leadingContent = { Icon(Icons.Outlined.Code, contentDescription = null) },
                    supportingContent = { Text("github.com/vastsea0/hilal-browser") },
                    trailingContent = { Icon(Icons.AutoMirrored.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp)) },
                ) {
                    Text(stringResource(R.string.settings_source))
                }
            }
            item {
                SegmentedListItem(
                    onClick = { onOpenUrl(RELEASES_URL) },
                    shapes = ListItemDefaults.segmentedShapes(1, 6),
                    leadingContent = { Icon(Icons.Outlined.NewReleases, contentDescription = null) },
                    trailingContent = { Icon(Icons.AutoMirrored.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp)) },
                ) {
                    Text(stringResource(R.string.about_releases))
                }
            }
            item {
                SegmentedListItem(
                    onClick = { onOpenUrl(ISSUES_URL) },
                    shapes = ListItemDefaults.segmentedShapes(2, 6),
                    leadingContent = { Icon(Icons.Outlined.BugReport, contentDescription = null) },
                    trailingContent = { Icon(Icons.AutoMirrored.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp)) },
                ) {
                    Text(stringResource(R.string.about_report_issue))
                }
            }
            item {
                SegmentedListItem(
                    onClick = { onOpenUrl(PRIVACY_URL) },
                    shapes = ListItemDefaults.segmentedShapes(3, 6),
                    leadingContent = { Icon(Icons.Outlined.PrivacyTip, contentDescription = null) },
                    trailingContent = { Icon(Icons.AutoMirrored.Outlined.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp)) },
                ) {
                    Text(stringResource(R.string.about_privacy_policy))
                }
            }
            item {
                SegmentedListItem(
                    onClick = { onNavigate(Screen.BoostGallery) },
                    shapes = ListItemDefaults.segmentedShapes(4, 6),
                    leadingContent = { Icon(Icons.Outlined.Explore, contentDescription = null) },
                ) {
                    Text(stringResource(R.string.boost_community_button))
                }
            }
            item {
                SegmentedListItem(
                    onClick = { onNavigate(Screen.Licenses) },
                    shapes = ListItemDefaults.segmentedShapes(5, 6),
                    leadingContent = { Icon(Icons.Outlined.Description, contentDescription = null) },
                    supportingContent = { Text(stringResource(R.string.about_licenses_summary)) },
                ) {
                    Text(stringResource(R.string.about_licenses))
                }
            }
        }
    }
}

private data class OpenSourceNotice(
    val name: String,
    val license: String,
    val copyright: String,
    val description: String,
    val url: String,
)

private val OPEN_SOURCE_NOTICES = listOf(
    OpenSourceNotice(
        name = "Hilal Browser",
        license = "GPL-3.0-only",
        copyright = "Copyright (C) 2026 Egehan Kahraman (VastSea0)",
        description = "Patch and overlay desktop layer and native Android browser built on GeckoView.",
        url = "https://github.com/vastsea0/hilal-browser",
    ),
    OpenSourceNotice(
        name = "Mozilla Firefox & GeckoView",
        license = "MPL-2.0",
        copyright = "Mozilla Foundation and contributors",
        description = "Browser rendering, networking, privacy sandboxing, and WebExtension engine.",
        url = "https://hg.mozilla.org/mozilla-central/file/tip/toolkit/content/license.html",
    ),
    OpenSourceNotice(
        name = "uBlock Origin",
        license = "GPL-3.0-or-later",
        copyright = "Copyright (C) Raymond Hill and contributors",
        description = "Bundled wide-spectrum content blocker, installed on first launch and kept up to date.",
        url = "https://github.com/gorhill/uBlock",
    ),
    OpenSourceNotice(
        name = "AndroidX, Jetpack Compose, Room & Material 3",
        license = "Apache-2.0",
        copyright = "Copyright (C) The Android Open Source Project",
        description = "UI toolkit, Material 3 Expressive components, Room persistence, Biometric, AppCompat, and SplashScreen libraries.",
        url = "https://developer.android.com/jetpack/androidx",
    ),
    OpenSourceNotice(
        name = "Kotlin Standard Library & Coroutines",
        license = "Apache-2.0",
        copyright = "Copyright (C) JetBrains s.r.o. and Kotlin Programming Language contributors",
        description = "Kotlin runtime and structured concurrency primitives.",
        url = "https://github.com/JetBrains/kotlin",
    ),
    OpenSourceNotice(
        name = "Google Sans & Material Symbols",
        license = "OFL-1.1 / Apache-2.0",
        copyright = "Google LLC",
        description = "Open-source typography and icon glyphs.",
        url = "https://fonts.google.com",
    ),
)

@Composable
fun OpenSourceLicensesScreen(
    onBack: () -> Unit,
    onOpenUrl: (String) -> Unit,
) {
    val glass = isLiquidGlassActive()
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant

    LibraryScaffold(title = stringResource(R.string.about_licenses), onBack = onBack) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(
                start = 16.dp,
                end = 16.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 28.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            items(OPEN_SOURCE_NOTICES, key = { it.name }) { notice ->
                val shape = RoundedCornerShape(22.dp)
                val cardBody: @Composable () -> Unit = {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.padding(16.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = notice.name,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = fgColor,
                                modifier = Modifier.weight(1f),
                            )
                            Surface(
                                shape = CircleShape,
                                color = MaterialTheme.colorScheme.primaryContainer,
                            ) {
                                Text(
                                    text = notice.license,
                                    style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                                    color = MaterialTheme.colorScheme.onPrimaryContainer,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                )
                            }
                        }
                        Text(notice.copyright, style = MaterialTheme.typography.labelMedium, color = subColor)
                        Text(notice.description, style = MaterialTheme.typography.bodySmall, color = subColor)
                        Row(horizontalArrangement = Arrangement.End, modifier = Modifier.fillMaxWidth()) {
                            TextButton(onClick = { onOpenUrl(notice.url) }) {
                                Text(stringResource(R.string.settings_source))
                            }
                        }
                    }
                }
                if (glass) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .lightweightLiquidGlass(shape, MaterialTheme.colorScheme.surfaceContainerHigh),
                    ) { cardBody() }
                } else {
                    Surface(
                        shape = shape,
                        color = MaterialTheme.colorScheme.surfaceContainerLow,
                        modifier = Modifier.fillMaxWidth(),
                    ) { cardBody() }
                }
            }
        }
    }
}
