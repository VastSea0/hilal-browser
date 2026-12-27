package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.LockOpen
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Security
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.search.leftToRight
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SwitchRow
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission

/** How the page came here, what its site may do, and a way to remove what it has stored. */
@Composable
fun SiteInfoSheet(app: AppState, tab: Tab) {
    val tabs = app.hilal.tabs
    val host = hostOf(tab.url)
    var permissions by remember { mutableStateOf(emptyList<ContentPermission>()) }
    LaunchedEffect(tab.url) { permissions = tabs.permissionsOf(tab).filter { nameOf(it) != null } }

    Sheet(app::closePanel, host) { closeThen ->
        Text(
            leftToRight(tab.url),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 3,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(horizontal = 8.dp),
        )
        Group {
            Connection(tab)
            val isProtected = host !in app.hilal.settings.trackersAllowedOn
            val blocked = tab.blockedTrackers
            SwitchRow(
                stringResource(R.string.tracking_protection),
                isProtected,
                summary = when {
                    !isProtected -> stringResource(R.string.trackers_allowed)
                    blocked.count == 0 -> stringResource(R.string.trackers_none)
                    else -> stringResource(R.string.trackers_blocked, blocked.count, blocked.hosts.take(5).joinToString())
                },
                icon = Icons.Outlined.Shield,
            ) { tabs.setTrackersAllowed(host, !it) }
        }
        if (permissions.isNotEmpty()) Group(stringResource(R.string.site_permissions)) {
            for (permission in permissions) ListRow(
                stringResource(nameOf(permission) ?: continue),
                summary = stringResource(if (permission.value == ContentPermission.VALUE_ALLOW) R.string.allowed else R.string.blocked),
                trailing = {
                    TextButton({
                        tabs.reset(permission)
                        permissions = permissions - permission
                    }) { Text(stringResource(R.string.ask_again)) }
                },
            )
        }
        Group {
            ListRow(stringResource(R.string.site_data_clear), icon = Icons.Outlined.Delete) {
                closeThen {
                    tabs.clearSiteData(host)
                    app.say(R.string.site_data_cleared)
                }
            }
        }
    }
}

@Composable
private fun Connection(tab: Tab) {
    val (icon, text) = when (tab.security) {
        Security.Secure -> Icons.Outlined.Lock to R.string.connection_secure
        Security.Insecure -> Icons.Outlined.LockOpen to R.string.connection_insecure
        Security.None -> Icons.Outlined.Info to R.string.connection_none
    }
    ListRow(
        stringResource(text),
        summary = tab.certificateIssuer?.ifBlank { null }?.let { stringResource(R.string.certificate_issuer, it) },
        leading = {
            Icon(icon, contentDescription = null, tint = if (tab.security == Security.Insecure) MaterialTheme.colorScheme.error else LocalContentColor.current)
        },
    )
}

private fun nameOf(permission: ContentPermission): Int? = when (permission.permission) {
    PermissionDelegate.PERMISSION_GEOLOCATION -> R.string.permission_location
    PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION -> R.string.permission_notifications
    PermissionDelegate.PERMISSION_AUTOPLAY_AUDIBLE -> R.string.permission_autoplay
    PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS -> R.string.permission_drm
    PermissionDelegate.PERMISSION_STORAGE_ACCESS -> R.string.permission_storage_access
    PermissionDelegate.PERMISSION_LOCAL_DEVICE_ACCESS -> R.string.permission_local_device
    PermissionDelegate.PERMISSION_LOCAL_NETWORK_ACCESS -> R.string.permission_local_network
    PermissionDelegate.PERMISSION_XR -> R.string.permission_xr
    else -> null
}
