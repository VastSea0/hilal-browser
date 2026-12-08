package com.vastsea.hilal.ui.browser

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.Bookmark
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CollectionsBookmark
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.DesktopWindows
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.FindInPage
import androidx.compose.material.icons.outlined.Fullscreen
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.LockOpen
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Tab
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.FilledTonalIconToggleButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.AddonActionItem
import com.vastsea.hilal.browser.Security
import com.vastsea.hilal.browser.TabState
import com.vastsea.hilal.data.Bookmark
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.GlassIconButton
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.launch

@Composable
fun PageMenu(
    container: AppContainer,
    state: TabState?,
    session: org.mozilla.geckoview.GeckoSession?,
    isSplitActive: Boolean = false,
    compactMode: Boolean = false,
    onBack: () -> Unit,
    onForward: () -> Unit,
    onReload: () -> Unit,
    onShare: () -> Unit,
    onFind: () -> Unit,
    onSiteInfo: () -> Unit,
    onBoost: () -> Unit,
    onColorPanel: () -> Unit = {},
    onToggleSplitView: () -> Unit = {},
    onToggleCompactMode: (Boolean) -> Unit = {},
    onToggleDesktop: (Boolean) -> Unit,
    onNewTab: (isPrivate: Boolean) -> Unit,
    onNavigate: (Screen) -> Unit,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    val scope = rememberCoroutineScope()
    val bookmarks = container.database.bookmarks()
    val url = state?.url?.takeUnless { state.isBlank }
    val isBookmarked by remember(url) { url?.let(bookmarks::isBookmarked) ?: flowOf(false) }.collectAsState(false)
    val addons by container.addons.addons.collectAsState()
    val actionRevision by container.addons.actionRevision.collectAsState()
    val extensionActions = remember(addons, actionRevision, session) {
        container.addons.actionsForSession(session)
    }

    val menuContent: @Composable (closeThen: (() -> Unit) -> Unit) -> Unit = { closeThen ->
        val subtitleColor = if (glass) glassContentColor().copy(alpha = 0.7f) else MaterialTheme.colorScheme.onSurfaceVariant
        Column(Modifier.padding(bottom = if (glass) 4.dp else 16.dp)) {
            if (url != null && state != null) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp)
                        .clip(RoundedCornerShape(24.dp))
                        .clickable { closeThen(onSiteInfo) }
                        .padding(horizontal = 14.dp, vertical = 8.dp),
                ) {
                    val securityIcon = when (state.security) {
                        Security.Secure -> Icons.Outlined.Lock
                        Security.Insecure -> Icons.Outlined.LockOpen
                        Security.None -> Icons.Outlined.Info
                    }
                    Icon(
                        imageVector = securityIcon,
                        contentDescription = stringResource(R.string.site_info),
                        tint = if (state.security == Security.Insecure) MaterialTheme.colorScheme.error else subtitleColor,
                        modifier = Modifier.size(20.dp),
                    )
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            state.displayTitle,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            InputResolver.displayUrl(url),
                            style = MaterialTheme.typography.bodySmall,
                            color = subtitleColor,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
                Spacer(Modifier.height(12.dp))
            }
            Row(
                horizontalArrangement = Arrangement.SpaceEvenly,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            ) {
                MenuIconButton(Icons.AutoMirrored.Outlined.ArrowBack, R.string.back, enabled = state?.canGoBack == true) { closeThen(onBack) }
                MenuIconButton(Icons.AutoMirrored.Outlined.ArrowForward, R.string.forward, enabled = state?.canGoForward == true) { closeThen(onForward) }
                MenuIconButton(
                    if (state?.isLoading == true) Icons.Outlined.Close else Icons.Outlined.Refresh,
                    if (state?.isLoading == true) R.string.stop else R.string.reload,
                    enabled = url != null,
                ) { closeThen(onReload) }
                if (glass) {
                    GlassIconButton(
                        onClick = {
                            val current = state ?: return@GlassIconButton
                            scope.launch {
                                if (!isBookmarked) bookmarks.insert(Bookmark(url = current.url, title = current.title))
                                else bookmarks.deleteUrl(current.url)
                            }
                        },
                        enabled = url != null && state?.isPrivate != true,
                        size = 56.dp,
                        useLightweight = true,
                        modifier = if (isBookmarked) {
                            Modifier.background(MaterialTheme.colorScheme.primary.copy(alpha = 0.25f), CircleShape)
                        } else {
                            Modifier
                        },
                    ) {
                        Icon(
                            if (isBookmarked) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = stringResource(if (isBookmarked) R.string.bookmarked else R.string.bookmark),
                            tint = if (isBookmarked) MaterialTheme.colorScheme.primary else LocalContentColor.current,
                        )
                    }
                } else {
                    FilledTonalIconToggleButton(
                        checked = isBookmarked,
                        onCheckedChange = { checked ->
                            val current = state ?: return@FilledTonalIconToggleButton
                            scope.launch {
                                if (checked) bookmarks.insert(Bookmark(url = current.url, title = current.title))
                                else bookmarks.deleteUrl(current.url)
                            }
                        },
                        enabled = url != null && state?.isPrivate != true,
                        shapes = IconButtonDefaults.toggleableShapes(),
                        modifier = Modifier.size(56.dp),
                    ) {
                        Icon(
                            if (isBookmarked) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = stringResource(if (isBookmarked) R.string.bookmarked else R.string.bookmark),
                        )
                    }
                }
                MenuIconButton(Icons.Outlined.Share, R.string.share, enabled = url != null) { closeThen(onShare) }
            }
            Spacer(Modifier.height(12.dp))
            if (url != null) {
                MenuRow(Icons.Outlined.FindInPage, R.string.find_in_page) { closeThen(onFind) }
                if (url.startsWith("http://", ignoreCase = true) || url.startsWith("https://", ignoreCase = true)) {
                    MenuRow(Icons.Outlined.AutoFixHigh, R.string.boost_menu_label) { closeThen(onBoost) }
                }
            }
            MenuRow(Icons.Outlined.Palette, R.string.color_panel_menu_label) { closeThen(onColorPanel) }
            MenuRow(Icons.Outlined.Explore, R.string.boost_community_button) { closeThen { onNavigate(Screen.BoostGallery) } }
            MenuRow(
                Icons.Outlined.VerticalSplit,
                if (isSplitActive) R.string.split_view_close else R.string.split_view_new_tab,
            ) { closeThen(onToggleSplitView) }
            MenuToggleRow(
                icon = Icons.Outlined.Fullscreen,
                label = R.string.compact_mode_label,
                checked = compactMode,
            ) { next ->
                closeThen { onToggleCompactMode(next) }
            }
            if (state != null) {
                MenuToggleRow(
                    icon = Icons.Outlined.DesktopWindows,
                    label = R.string.desktop_site,
                    checked = state.desktopMode,
                ) { next ->
                    closeThen { onToggleDesktop(next) }
                }
            }
            extensionActions.forEach { item ->
                ExtensionActionRow(item = item) {
                    closeThen { container.addons.triggerAction(item.addonId, session) }
                }
            }
            MenuRow(Icons.Outlined.Tab, R.string.new_tab) { closeThen { onNewTab(false) } }
            MenuRow(Icons.Outlined.VisibilityOff, R.string.new_private_tab) { closeThen { onNewTab(true) } }
            MenuRow(Icons.Outlined.History, R.string.history) { closeThen { onNavigate(Screen.History) } }
            MenuRow(Icons.Outlined.CollectionsBookmark, R.string.bookmarks) { closeThen { onNavigate(Screen.Bookmarks) } }
            MenuRow(Icons.Outlined.Download, R.string.downloads) { closeThen { onNavigate(Screen.Downloads) } }
            MenuRow(Icons.Outlined.Extension, R.string.addons) { closeThen { onNavigate(Screen.Addons) } }
            MenuRow(Icons.Outlined.Settings, R.string.settings) { closeThen { onNavigate(Screen.Settings) } }
        }
    }

    if (glass) {
        GlassBottomDrawer(onDismiss = onDismiss) {
            menuContent { action ->
                onDismiss()
                action()
            }
        }
    } else {
        val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        fun closeThen(action: () -> Unit) {
            scope.launch { sheet.hide() }.invokeOnCompletion {
                onDismiss()
                action()
            }
        }
        ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheet) {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                menuContent(::closeThen)
            }
        }
    }
}

@Composable
private fun MenuIconButton(icon: ImageVector, label: Int, enabled: Boolean, onClick: () -> Unit) {
    if (isLiquidGlassActive()) {
        GlassIconButton(onClick = onClick, enabled = enabled, size = 56.dp, useLightweight = true) {
            Icon(icon, contentDescription = stringResource(label))
        }
    } else {
        FilledTonalIconButton(
            onClick = onClick,
            enabled = enabled,
            shapes = IconButtonDefaults.shapes(),
            modifier = Modifier.size(56.dp),
        ) {
            Icon(icon, contentDescription = stringResource(label))
        }
    }
}

@Composable
fun MenuRow(icon: ImageVector, label: Int, onClick: () -> Unit) {
    val iconTint = if (isLiquidGlassActive()) {
        LocalContentColor.current.copy(alpha = 0.78f)
    } else {
        MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp)
            .clip(RoundedCornerShape(28.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 14.dp),
    ) {
        Icon(icon, contentDescription = null, tint = iconTint)
        Spacer(Modifier.width(20.dp))
        Text(stringResource(label), style = MaterialTheme.typography.bodyLarge)
    }
}

@Composable
private fun MenuToggleRow(
    icon: ImageVector,
    label: Int,
    checked: Boolean,
    onToggle: (Boolean) -> Unit,
) {
    val iconTint = if (isLiquidGlassActive()) {
        LocalContentColor.current.copy(alpha = 0.78f)
    } else {
        MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp)
            .clip(RoundedCornerShape(28.dp))
            .clickable { onToggle(!checked) }
            .padding(horizontal = 16.dp, vertical = 10.dp),
    ) {
        Icon(icon, contentDescription = null, tint = iconTint)
        Spacer(Modifier.width(20.dp))
        Text(
            stringResource(label),
            style = MaterialTheme.typography.bodyLarge,
            modifier = Modifier.weight(1f),
        )
        Switch(checked = checked, onCheckedChange = null)
    }
}

@Composable
private fun ExtensionActionRow(
    item: AddonActionItem,
    onClick: () -> Unit,
) {
    val iconTint = if (isLiquidGlassActive()) {
        LocalContentColor.current.copy(alpha = 0.78f)
    } else {
        MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp)
            .clip(RoundedCornerShape(28.dp))
            .clickable(enabled = item.enabled, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 12.dp),
    ) {
        val bitmap = remember(item.icon) { item.icon?.asImageBitmap() }
        if (bitmap != null) {
            Image(bitmap, contentDescription = null, modifier = Modifier.size(24.dp))
        } else {
            Icon(Icons.Outlined.Extension, contentDescription = null, tint = iconTint, modifier = Modifier.size(24.dp))
        }
        Spacer(Modifier.width(20.dp))
        Text(
            text = item.addonName,
            style = MaterialTheme.typography.bodyLarge,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f),
        )
        if (!item.badgeText.isNullOrBlank()) {
            val bgColor = item.badgeBackgroundColor?.let(::Color) ?: MaterialTheme.colorScheme.secondaryContainer
            val fgColor = item.badgeTextColor?.let(::Color) ?: MaterialTheme.colorScheme.onSecondaryContainer
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .background(bgColor, CircleShape)
                    .padding(horizontal = 10.dp, vertical = 3.dp),
            ) {
                Text(
                    text = item.badgeText,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = fgColor,
                )
            }
        }
    }
}

/** Long press on the address bar: copy, paste-and-go, share, edit the current address. */
@Composable
fun QuickActionsSheet(
    url: String?,
    onPasteAndGo: (String) -> Unit,
    onCopied: () -> Unit,
    onShare: () -> Unit,
    onEdit: (String) -> Unit,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    val context = LocalContext.current
    val clipboard = remember { context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager }
    val clip = remember {
        clipboard.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(context)?.toString()?.trim()
            ?.takeIf { it.isNotEmpty() && it.length < 2000 }
    }
    val scope = rememberCoroutineScope()

    val actionsContent: @Composable (closeThen: (() -> Unit) -> Unit) -> Unit = { closeThen ->
        Column(Modifier.padding(bottom = if (glass) 4.dp else 16.dp)) {
            if (clip != null) {
                MenuRow(Icons.Outlined.ContentPaste, R.string.paste_and_go) { closeThen { onPasteAndGo(clip) } }
            }
            if (url != null) {
                MenuRow(Icons.Outlined.ContentCopy, R.string.copy_link) {
                    clipboard.setPrimaryClip(ClipData.newPlainText(url, url))
                    // Android 13+ shows its own confirmation for clipboard writes.
                    closeThen { if (android.os.Build.VERSION.SDK_INT < 33) onCopied() }
                }
                MenuRow(Icons.Outlined.Share, R.string.share) { closeThen(onShare) }
                MenuRow(Icons.Outlined.Edit, R.string.address_edit) { closeThen { onEdit(url) } }
            }
        }
    }

    if (glass) {
        GlassBottomDrawer(onDismiss = onDismiss) {
            actionsContent { action ->
                onDismiss()
                action()
            }
        }
    } else {
        val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        fun closeThen(action: () -> Unit) {
            scope.launch { sheet.hide() }.invokeOnCompletion {
                onDismiss()
                action()
            }
        }
        ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheet) {
            actionsContent(::closeThen)
        }
    }
}
