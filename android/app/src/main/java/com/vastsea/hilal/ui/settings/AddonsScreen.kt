package com.vastsea.hilal.ui.settings

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.Addon
import com.vastsea.hilal.addons.AddonController
import com.vastsea.hilal.addons.AddonRequest
import com.vastsea.hilal.addons.AddonUpdates
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.MenuButton
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.group

private const val STORE = "https://addons.mozilla.org/android/"

@Composable
fun AddonsScreen(addons: AddonController, onBack: () -> Unit, onOpenPage: (String) -> Unit) {
    ListScreen(stringResource(R.string.addons), onBack) {
        group({ null }) { for (addon in addons.addons) AddonRow(addons, addon, onOpenPage) }
        group({ null }) {
            ListRow(
                stringResource(R.string.addons_check_updates),
                summary = summaryOf(addons.updates),
                icon = Icons.Outlined.Refresh,
                enabled = !addons.updates.isChecking,
            ) { addons.checkForUpdates() }
            ListRow(stringResource(R.string.addons_get_more), icon = Icons.Outlined.Search) { onOpenPage(STORE) }
        }
    }
}

@Composable
private fun AddonRow(addons: AddonController, addon: Addon, onOpenPage: (String) -> Unit) = ListRow(
    addon.name,
    summary = listOf(addon.version, addon.description).filter { it.isNotBlank() }.joinToString(" · "),
    leading = { AddonIcon(addon, 40.dp) },
    trailing = {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Switch(addon.isEnabled, onCheckedChange = null)
            MenuButton {
                addon.optionsUrl?.let { Item(stringResource(R.string.settings), Icons.Outlined.Settings) { onOpenPage(it) } }
                Item(stringResource(R.string.addon_remove), Icons.Outlined.Delete) { addons.uninstall(addon) }
            }
        }
    },
) { addons.setEnabled(addon, !addon.isEnabled) }

@Composable
fun AddonIcon(addon: Addon, size: Dp) {
    val icon = addon.icon
    if (icon == null) Icon(Icons.Outlined.Extension, contentDescription = null, Modifier.size(size))
    else Image(icon.asImageBitmap(), contentDescription = null, Modifier.size(size))
}

@Composable
private fun summaryOf(updates: AddonUpdates): String = when {
    updates.isChecking -> stringResource(R.string.addons_checking)
    updates.waiting.isNotEmpty() -> stringResource(R.string.addons_waiting, updates.waiting.joinToString())
    updates.hasFailed -> stringResource(R.string.addons_update_failed)
    updates.afterRestart.isNotEmpty() -> stringResource(R.string.addons_after_restart, updates.afterRestart.joinToString())
    updates.updated.isNotEmpty() -> stringResource(R.string.addons_updated, updates.updated.joinToString())
    updates.isChecked -> stringResource(R.string.addons_up_to_date)
    else -> stringResource(R.string.addons_update_daily)
}

/** Asks before an add-on gets new permissions. */
@Composable
fun AddonQuestion(request: AddonRequest) {
    val (everywhere, sites) = request.origins.partition { it == "<all_urls>" || it.startsWith("*://*/") }
    val permissions = buildList {
        if (everywhere.isNotEmpty()) add(stringResource(R.string.addon_all_sites))
        else if (sites.isNotEmpty()) {
            val names = sites.map { it.substringAfter("://").substringBefore('/').removePrefix("*.") }
            add(stringResource(R.string.addon_sites, names.distinct().joinToString()))
        }
        addAll(request.permissions)
    }
    Question(
        title = stringResource(if (request.isUpdate) R.string.addon_update_title else R.string.addon_add_title, request.name),
        action = stringResource(if (request.isUpdate) R.string.addon_update else R.string.add),
        onAnswer = request::answer,
        icon = { Icon(Icons.Outlined.Extension, contentDescription = null) },
    ) {
        if (permissions.isNotEmpty()) {
            Text(stringResource(if (request.isUpdate) R.string.addon_update_body else R.string.addon_add_body))
            for (permission in permissions) Text("• $permission")
        }
    }
}
