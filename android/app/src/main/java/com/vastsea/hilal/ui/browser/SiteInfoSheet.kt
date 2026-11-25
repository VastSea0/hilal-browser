package com.vastsea.hilal.ui.browser

import android.net.Uri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.LockOpen
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.await
import com.vastsea.hilal.browser.Security
import com.vastsea.hilal.browser.TabState
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import kotlinx.coroutines.launch
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission

@Composable
fun SiteInfoSheet(
    container: AppContainer,
    state: TabState,
    onClearedSiteData: (host: String) -> Unit,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    val scope = rememberCoroutineScope()
    val settings by container.settings.settings.collectAsState()
    val parsedUri = remember(state.url) { Uri.parse(state.url) }
    val rawHost = parsedUri.host.orEmpty()
    val displayHost = InputResolver.host(state.url)
    val origin = remember(state.url) {
        val scheme = parsedUri.scheme
        val authority = parsedUri.authority
        if (!scheme.isNullOrBlank() && !authority.isNullOrBlank()) "$scheme://$authority" else state.url
    }
    val etpEnabled = remember(settings.trackingProtectionExceptions, rawHost) {
        container.settings.isTrackingProtectionEnabledForHost(rawHost)
    }

    var sitePermissions by remember(origin, state.isPrivate) {
        mutableStateOf<List<ContentPermission>>(emptyList())
    }

    suspend fun loadPermissions() {
        val fetched = runCatching {
            container.runtime.storageController.getPermissions(origin, state.isPrivate).await()
        }.getOrNull().orEmpty()
        sitePermissions = fetched.filter { perm ->
            perm.value != ContentPermission.VALUE_PROMPT && permissionLabelRes(perm.permission) != null
        }
    }

    LaunchedEffect(origin, state.isPrivate) {
        loadPermissions()
    }

    val body: @Composable () -> Unit = {
        val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        val subColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = if (glass) 8.dp else 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = displayHost.ifBlank { state.displayTitle },
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.SemiBold,
                    color = fgColor,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = state.url,
                    style = MaterialTheme.typography.bodySmall,
                    color = subColor,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
            ) {
                val (secIcon, secTitle, secTint) = when (state.security) {
                    Security.Secure -> Triple(
                        Icons.Outlined.Lock,
                        stringResource(R.string.site_connection_secure),
                        MaterialTheme.colorScheme.primary,
                    )
                    Security.Insecure -> Triple(
                        Icons.Outlined.LockOpen,
                        stringResource(R.string.site_connection_insecure),
                        MaterialTheme.colorScheme.error,
                    )
                    Security.None -> Triple(
                        Icons.Outlined.Info,
                        stringResource(R.string.site_connection_neutral),
                        subColor,
                    )
                }
                Icon(secIcon, contentDescription = null, tint = secTint, modifier = Modifier.size(24.dp))
                Spacer(Modifier.width(16.dp))
                Column {
                    Text(secTitle, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium, color = fgColor)
                    if (!state.certificateIssuer.isNullOrBlank()) {
                        Text(
                            stringResource(R.string.site_verified_by, state.certificateIssuer),
                            style = MaterialTheme.typography.bodySmall,
                            color = subColor,
                        )
                    }
                }
            }

            if (rawHost.isNotBlank()) {
                HorizontalDivider(color = subColor.copy(alpha = 0.18f))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .clickable {
                            container.tabs.setSiteTrackingProtection(state.id, rawHost, !etpEnabled)
                        }
                        .padding(vertical = 6.dp),
                ) {
                    Icon(
                        Icons.Outlined.Shield,
                        contentDescription = null,
                        tint = if (etpEnabled) MaterialTheme.colorScheme.primary else subColor,
                        modifier = Modifier.size(24.dp),
                    )
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            stringResource(R.string.site_tracking_protection),
                            style = MaterialTheme.typography.bodyLarge,
                            fontWeight = FontWeight.Medium,
                            color = fgColor,
                        )
                        val trackerSummary = when {
                            !etpEnabled -> stringResource(R.string.site_protection_off)
                            state.blockedTrackersCount > 0 -> stringResource(R.string.site_trackers_blocked, state.blockedTrackersCount)
                            else -> stringResource(R.string.site_trackers_none)
                        }
                        Text(trackerSummary, style = MaterialTheme.typography.bodySmall, color = subColor)
                        if (etpEnabled && state.blockedTrackerHosts.isNotEmpty()) {
                            Text(
                                text = state.blockedTrackerHosts.take(6).joinToString(" · "),
                                style = MaterialTheme.typography.labelSmall,
                                color = subColor.copy(alpha = 0.85f),
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.padding(top = 2.dp),
                            )
                        }
                    }
                    Spacer(Modifier.width(12.dp))
                    Switch(checked = etpEnabled, onCheckedChange = null)
                }
            }

            if (sitePermissions.isNotEmpty()) {
                HorizontalDivider(color = subColor.copy(alpha = 0.18f))
                Text(
                    stringResource(R.string.site_permissions_header),
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                )
                sitePermissions.forEach { perm ->
                    val labelRes = permissionLabelRes(perm.permission) ?: return@forEach
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text(stringResource(labelRes), style = MaterialTheme.typography.bodyMedium, color = fgColor)
                            Text(
                                text = stringResource(
                                    if (perm.value == ContentPermission.VALUE_ALLOW) R.string.site_permission_allowed
                                    else R.string.site_permission_blocked,
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = subColor,
                            )
                        }
                        TextButton(
                            onClick = {
                                container.runtime.storageController.setPermission(perm, ContentPermission.VALUE_PROMPT)
                                scope.launch { loadPermissions() }
                            },
                        ) {
                            Text(stringResource(R.string.site_permission_reset))
                        }
                    }
                }
            }

            if (rawHost.isNotBlank()) {
                HorizontalDivider(color = subColor.copy(alpha = 0.18f))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .clickable {
                            val hostLabel = displayHost.ifBlank { rawHost }
                            onDismiss()
                            container.appScope.launch {
                                container.tabs.clearSiteData(state.id, rawHost)
                                onClearedSiteData(hostLabel)
                            }
                        }
                        .padding(vertical = 12.dp),
                ) {
                    Icon(
                        Icons.Outlined.DeleteOutline,
                        contentDescription = null,
                        tint = if (glass) LocalContentColor.current.copy(alpha = 0.8f) else MaterialTheme.colorScheme.error,
                        modifier = Modifier.size(24.dp),
                    )
                    Spacer(Modifier.width(16.dp))
                    Text(
                        stringResource(R.string.site_clear_cookies),
                        style = MaterialTheme.typography.bodyLarge,
                        color = fgColor,
                    )
                }
            }
        }
    }

    if (glass) {
        GlassBottomDrawer(onDismiss = onDismiss) {
            body()
        }
    } else {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
            Spacer(Modifier.height(4.dp))
            body()
        }
    }
}

internal fun permissionLabelRes(permission: Int): Int? = when (permission) {
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_GEOLOCATION -> R.string.perm_name_location
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION -> R.string.perm_name_notifications
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_AUTOPLAY_AUDIBLE -> R.string.perm_name_autoplay
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_PERSISTENT_STORAGE -> R.string.perm_name_persistent_storage
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS -> R.string.perm_name_drm
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_STORAGE_ACCESS -> R.string.perm_name_storage
    org.mozilla.geckoview.GeckoSession.PermissionDelegate.PERMISSION_XR -> R.string.perm_name_xr
    else -> null
}
