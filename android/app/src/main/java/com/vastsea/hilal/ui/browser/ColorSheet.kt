package com.vastsea.hilal.ui.browser

import android.os.Build
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.InputChip
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.data.AutoBoostMode
import com.vastsea.hilal.data.with
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.components.ColorDots
import com.vastsea.hilal.ui.components.Group
import com.vastsea.hilal.ui.components.PanelRow
import com.vastsea.hilal.ui.components.Sheet
import com.vastsea.hilal.ui.components.SwitchRow
import com.vastsea.hilal.ui.components.TextChoice

/** Where the color of the app comes from, and whether pages get it too. */
@Composable
fun ColorSheet(hilal: HilalApplication, onClosed: () -> Unit) = Sheet(onClosed, stringResource(R.string.colors_title)) {
    val settings = hilal.settings
    val tabs = hilal.tabs

    Group {
        PanelRow {
            TextChoice(
                buildMap {
                    put(AccentMode.Workspace, stringResource(R.string.accent_workspace))
                    put(AccentMode.Own, stringResource(R.string.accent_own))
                    put(AccentMode.Site, stringResource(R.string.accent_site))
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) put(AccentMode.Wallpaper, stringResource(R.string.accent_wallpaper))
                },
                settings.accentMode,
            ) { settings.accentMode = it }
            when (settings.accentMode) {
                AccentMode.Workspace -> ColorDots(tabs.workspace.color) { tabs.update(tabs.workspace.copy(color = it)) }
                AccentMode.Own -> ColorDots(WorkspaceColor.entries.find { it.argb == settings.ownAccent }) { settings.ownAccent = it.argb }
                AccentMode.Site -> Text(stringResource(R.string.accent_site_summary))
                AccentMode.Wallpaper -> Text(stringResource(R.string.accent_wallpaper_summary))
            }
        }
    }

    Group(stringResource(R.string.auto_boost)) {
        PanelRow {
            TextChoice(
                mapOf(
                    AutoBoostMode.Off to stringResource(R.string.auto_boost_off),
                    AutoBoostMode.Compatible to stringResource(R.string.auto_boost_compatible),
                    AutoBoostMode.All to stringResource(R.string.auto_boost_all),
                ),
                settings.autoBoostMode,
            ) { settings.autoBoostMode = it }
            Text(
                stringResource(
                    when (settings.autoBoostMode) {
                        AutoBoostMode.Off -> R.string.auto_boost_off_summary
                        AutoBoostMode.Compatible -> R.string.auto_boost_compatible_summary
                        AutoBoostMode.All -> R.string.auto_boost_all_summary
                    },
                ),
            )
        }
        if (settings.autoBoostMode != AutoBoostMode.Off) {
            SwitchRow(stringResource(R.string.auto_boost_darken), settings.autoBoostDarken) { settings.autoBoostDarken = it }
            val host = hostOf(tabs.active?.url.orEmpty())
            if (host.isNotEmpty()) {
                SwitchRow(stringResource(R.string.auto_boost_on_host, host), host !in settings.autoBoostExcluded) {
                    settings.autoBoostExcluded = settings.autoBoostExcluded.with(host, !it)
                }
            }
            if (settings.autoBoostExcluded.isNotEmpty()) PanelRow {
                Text(stringResource(R.string.auto_boost_excluded))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (excluded in settings.autoBoostExcluded.sorted()) InputChip(
                        selected = false,
                        onClick = { settings.autoBoostExcluded -= excluded },
                        label = { Text(excluded) },
                        trailingIcon = { Icon(Icons.Outlined.Close, stringResource(R.string.delete)) },
                    )
                }
            }
        }
    }
}
