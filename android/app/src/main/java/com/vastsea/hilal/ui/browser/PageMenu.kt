package com.vastsea.hilal.ui.browser

import android.content.ClipboardManager
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.height
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.BookmarkAdd
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.DesktopWindows
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.FindInPage
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.UnfoldLess
import androidx.compose.material.icons.outlined.VerticalSplit
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.Badge
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.Addon
import com.vastsea.hilal.browser.Tab
import com.vastsea.hilal.data.Bookmark
import com.vastsea.hilal.ui.AppState
import com.vastsea.hilal.ui.Panel
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SwitchRow
import com.vastsea.hilal.ui.settings.AddonIcon
import kotlinx.coroutines.launch

/** What can be done with the page and the browser. */
@Composable
fun PageMenu(app: AppState, tab: Tab) = Sheet(app::closePanel) { closeThen ->
    val hilal = app.hilal
    if (!tab.isBlank) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { PageButtons(app, tab, closeThen) }
        Group {
            ListRow(stringResource(R.string.find_in_page), icon = Icons.Outlined.FindInPage) { closeThen { app.panel = Panel.Find } }
            if (tab.isWebsite) ListRow(stringResource(R.string.boost), icon = Icons.Outlined.AutoFixHigh) { closeThen { app.panel = Panel.Boost } }
            SwitchRow(stringResource(R.string.desktop_site), tab.isDesktop, icon = Icons.Outlined.DesktopWindows) { isDesktop ->
                closeThen { hilal.tabs.setDesktop(tab, isDesktop) }
            }
            for (addon in hilal.addons.addons) AddonRow(app, addon, tab, closeThen)
        }
    }
    Group {
        ListRow(stringResource(R.string.new_tab), icon = Icons.Outlined.Add) { closeThen { app.newTab() } }
        ListRow(stringResource(R.string.new_private_tab), icon = Icons.Outlined.VisibilityOff) { closeThen { app.newTab(isPrivate = true) } }
        SwitchRow(stringResource(R.string.split_view), hilal.tabs.second != null, icon = Icons.Outlined.VerticalSplit) { closeThen(app::toggleSplitView) }
        SwitchRow(stringResource(R.string.compact_mode), hilal.settings.compactMode, icon = Icons.Outlined.UnfoldLess) { closeThen(app::toggleCompactMode) }
        ListRow(stringResource(R.string.colors_title), icon = Icons.Outlined.Palette) { closeThen { app.panel = Panel.Colors } }
    }
    Group {
        @Composable
        fun Link(text: Int, icon: ImageVector, screen: Screen) = ListRow(stringResource(text), icon = icon) { closeThen { app.open(screen) } }
        Link(R.string.bookmarks, Icons.Outlined.BookmarkBorder, Screen.Bookmarks)
        Link(R.string.history, Icons.Outlined.History, Screen.History)
        Link(R.string.downloads, Icons.Outlined.Download, Screen.Downloads)
        Link(R.string.addons, Icons.Outlined.Extension, Screen.Addons)
        Link(R.string.settings, Icons.Outlined.Settings, Screen.Settings)
    }
}

@Composable
private fun RowScope.PageButtons(app: AppState, tab: Tab, closeThen: (() -> Unit) -> Unit) {
    val hilal = app.hilal
    val bookmarks = hilal.database.bookmarks()
    val isBookmarked by remember(tab.url) { bookmarks.isBookmarked(tab.url) }.collectAsState(false)

    PageButton(R.string.back, Icons.AutoMirrored.Outlined.ArrowBack, tab.canGoBack) { closeThen { tab.session.goBack() } }
    PageButton(R.string.forward, Icons.AutoMirrored.Outlined.ArrowForward, tab.canGoForward) { closeThen { tab.session.goForward() } }
    if (tab.isLoading) PageButton(R.string.stop, Icons.Outlined.Close) { closeThen { tab.session.stop() } }
    else PageButton(R.string.reload, Icons.Outlined.Refresh) { closeThen(app::reload) }
    PageButton(
        if (isBookmarked) R.string.bookmark_delete else R.string.bookmark_add,
        if (isBookmarked) Icons.Filled.Bookmark else Icons.Outlined.BookmarkAdd,
    ) {
        hilal.scope.launch {
            if (isBookmarked) bookmarks.deleteUrl(tab.url) else bookmarks.insert(Bookmark(url = tab.url, title = tab.name))
        }
    }
    PageButton(R.string.share, Icons.Outlined.Share) { closeThen { app.share(tab.url) } }
}

@Composable
private fun RowScope.PageButton(text: Int, icon: ImageVector, enabled: Boolean = true, onClick: () -> Unit) =
    FilledTonalIconButton(onClick, Modifier.weight(1f).height(52.dp), enabled) { Icon(icon, stringResource(text)) }

/** What the button of [addon] is in a toolbar. */
@Composable
private fun AddonRow(app: AppState, addon: Addon, tab: Tab, closeThen: (() -> Unit) -> Unit) {
    val action = app.hilal.addons.actionOf(addon, tab) ?: return
    if (!addon.isEnabled || action.enabled == false) return
    val badge = action.badgeText
    ListRow(
        action.title?.ifBlank { null } ?: addon.name,
        leading = { AddonIcon(addon, 24.dp) },
        trailing = if (badge.isNullOrBlank()) null else ({ Badge { Text(badge) } }),
    ) { closeThen { action.click() } }
}

/** What a long press on the address bar offers. */
@Composable
fun AddressMenu(app: AppState, tab: Tab) = Sheet(app::closePanel) { closeThen ->
    val clipboard = LocalContext.current.getSystemService(ClipboardManager::class.java)
    Group {
        if (clipboard.hasPrimaryClip()) ListRow(stringResource(R.string.paste_and_go), icon = Icons.Outlined.ContentPaste) {
            // Whoever copies a whole document does not want to search for it.
            val text = clipboard.primaryClip?.getItemAt(0)?.text?.toString()?.trim()?.take(2_000)
            closeThen { if (!text.isNullOrEmpty()) app.open(app.hilal.search.resolve(text)) }
        }
        if (!tab.isBlank) {
            ListRow(stringResource(R.string.copy_link), icon = Icons.Outlined.ContentCopy) { closeThen { app.copy(tab.url) } }
            ListRow(stringResource(R.string.share), icon = Icons.Outlined.Share) { closeThen { app.share(tab.url) } }
        }
        ListRow(stringResource(R.string.address_edit), icon = Icons.Outlined.Edit) { closeThen { app.panel = Panel.Address } }
    }
}
