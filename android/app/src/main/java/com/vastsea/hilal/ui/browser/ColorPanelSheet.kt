package com.vastsea.hilal.ui.browser

import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.WorkspaceColor
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.data.AutoBoostMode
import com.vastsea.hilal.data.BoostRepository
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.glass.GlassBottomDrawer
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ColorPanelSheet(
    container: AppContainer,
    currentUrl: String?,
    onDismiss: () -> Unit,
) {
    val glass = isLiquidGlassActive()
    val settings by container.settings.settings.collectAsState()
    val workspaces by container.tabs.workspaces.collectAsState()
    val activeWorkspaceId by container.tabs.activeWorkspaceId.collectAsState()
    val activeWorkspace = workspaces.firstOrNull { it.id == activeWorkspaceId }
    val currentHost = currentUrl?.takeIf { it.startsWith("http") }?.let { BoostRepository.normalizeHost(InputResolver.host(it)) }

    val availableModes = buildList {
        add(AccentMode.Workspace to stringResource(R.string.accent_mode_workspace))
        add(AccentMode.Global to stringResource(R.string.accent_mode_global))
        add(AccentMode.FollowSite to stringResource(R.string.accent_mode_follow_site))
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            add(AccentMode.Wallpaper to stringResource(R.string.accent_mode_wallpaper))
        }
    }

    val body: @Composable () -> Unit = {
        val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
        val subColor = if (glass) glassContentColor().copy(alpha = 0.72f) else MaterialTheme.colorScheme.onSurfaceVariant

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = if (glass) 10.dp else 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text(
                text = stringResource(R.string.color_panel_title),
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.SemiBold,
                color = fgColor,
            )

            Text(
                text = stringResource(R.string.accent_mode_label),
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.primary,
            )

            val selectedModeIdx = availableModes.indexOfFirst { it.first == settings.accentMode }.coerceAtLeast(0)
            if (glass) {
                GlassSegmentedControl(
                    items = availableModes.map { it.second },
                    selectedIndex = selectedModeIdx,
                    onSelect = { idx ->
                        val picked = availableModes[idx].first
                        container.settings.update {
                            it.copy(
                                accentMode = picked,
                                dynamicColor = picked == AccentMode.Wallpaper,
                            )
                        }
                    },
                    useLightweightBar = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            } else {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    availableModes.forEachIndexed { index, (mode, label) ->
                        ToggleButton(
                            checked = settings.accentMode == mode,
                            onCheckedChange = {
                                container.settings.update {
                                    it.copy(
                                        accentMode = mode,
                                        dynamicColor = mode == AccentMode.Wallpaper,
                                    )
                                }
                            },
                            shapes = when (index) {
                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                availableModes.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                            },
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }

            val modeDesc = when (settings.accentMode) {
                AccentMode.FollowSite -> stringResource(R.string.accent_mode_follow_site_desc)
                AccentMode.Wallpaper -> stringResource(R.string.settings_dynamic_color_summary)
                else -> stringResource(R.string.accent_mode_workspace_desc)
            }
            Text(modeDesc, style = MaterialTheme.typography.bodySmall, color = subColor)

            if (settings.accentMode == AccentMode.Workspace && activeWorkspace != null) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                ) {
                    WorkspaceColor.entries.forEach { option ->
                        val isSelected = activeWorkspace.color == option
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .background(option.color, CircleShape)
                                .then(
                                    if (isSelected) Modifier.border(3.dp, fgColor, CircleShape)
                                    else Modifier,
                                )
                                .clickable {
                                    container.tabs.updateWorkspace(
                                        id = activeWorkspace.id,
                                        name = activeWorkspace.name,
                                        icon = activeWorkspace.icon,
                                        color = option,
                                        isolated = activeWorkspace.isolated,
                                    )
                                },
                        )
                    }
                }
            } else if (settings.accentMode == AccentMode.Global) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                ) {
                    WorkspaceColor.entries.forEach { option ->
                        val isSelected = settings.globalAccentArgb == option.argb
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .background(option.color, CircleShape)
                                .then(
                                    if (isSelected) Modifier.border(3.dp, fgColor, CircleShape)
                                    else Modifier,
                                )
                                .clickable {
                                    container.settings.update { it.copy(globalAccentArgb = option.argb) }
                                },
                        )
                    }
                }
            }

            HorizontalDivider(color = subColor.copy(alpha = 0.16f))

            Text(
                text = stringResource(R.string.auto_boost_header),
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.primary,
            )

            val autoLabels = listOf(
                stringResource(R.string.auto_boost_off),
                stringResource(R.string.auto_boost_compatible),
                stringResource(R.string.auto_boost_all),
            )
            if (glass) {
                GlassSegmentedControl(
                    items = autoLabels,
                    selectedIndex = settings.autoBoostMode.ordinal,
                    onSelect = { idx -> container.settings.update { it.copy(autoBoostMode = AutoBoostMode.entries[idx]) } },
                    useLightweightBar = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            } else {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    AutoBoostMode.entries.forEachIndexed { index, mode ->
                        ToggleButton(
                            checked = settings.autoBoostMode == mode,
                            onCheckedChange = { container.settings.update { it.copy(autoBoostMode = mode) } },
                            shapes = when (index) {
                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                AutoBoostMode.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                            },
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(autoLabels[index], maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }

            Text(
                text = stringResource(R.string.auto_boost_desc),
                style = MaterialTheme.typography.bodySmall,
                color = subColor,
            )

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .clickable {
                        container.settings.update { it.copy(autoBoostDarken = !settings.autoBoostDarken) }
                    }
                    .padding(vertical = 4.dp),
            ) {
                Text(
                    stringResource(R.string.auto_boost_darken),
                    style = MaterialTheme.typography.bodyLarge,
                    color = fgColor,
                    modifier = Modifier.weight(1f),
                )
                Spacer(Modifier.width(8.dp))
                Switch(checked = settings.autoBoostDarken, onCheckedChange = null)
            }

            if (currentHost != null) {
                val excluded = container.settings.isAutoBoostExcluded(currentHost)
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .clickable {
                            container.settings.setAutoBoostExcluded(currentHost, !excluded)
                        }
                        .padding(vertical = 4.dp),
                ) {
                    Text(
                        stringResource(R.string.auto_boost_exclude_host, currentHost),
                        style = MaterialTheme.typography.bodyLarge,
                        color = fgColor,
                        modifier = Modifier.weight(1f),
                    )
                    Spacer(Modifier.width(8.dp))
                    Switch(checked = excluded, onCheckedChange = null)
                }
            }

            if (settings.autoBoostExcludedHosts.isNotEmpty()) {
                Text(
                    text = stringResource(R.string.auto_boost_excluded_header),
                    style = MaterialTheme.typography.labelLarge,
                    color = subColor,
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    settings.autoBoostExcludedHosts.sorted().forEach { hostItem ->
                        FilterChip(
                            selected = true,
                            onClick = { container.settings.setAutoBoostExcluded(hostItem, false) },
                            label = { Text(hostItem) },
                            trailingIcon = {
                                Icon(Icons.Outlined.Close, contentDescription = stringResource(R.string.delete), modifier = Modifier.size(16.dp))
                            },
                        )
                    }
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
            Column(Modifier.verticalScroll(rememberScrollState())) {
                Spacer(Modifier.height(4.dp))
                body()
            }
        }
    }
}
