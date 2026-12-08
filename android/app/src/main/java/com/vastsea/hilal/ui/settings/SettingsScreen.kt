package com.vastsea.hilal.ui.settings

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.SystemClock
import android.provider.Settings as SystemSettings
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.ListItemShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.ToggleButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.await
import com.vastsea.hilal.data.AccentMode
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.data.AppLanguage
import com.vastsea.hilal.data.PrivacyProfile
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.data.WideTabLayout
import com.vastsea.hilal.gecko.GeckoProvider
import com.vastsea.hilal.security.DeviceAuth
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.browser.ColorPanelSheet
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.isGlassSupported
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.library.LibraryScaffold
import com.vastsea.hilal.ui.theme.AppLocaleManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.mozilla.geckoview.StorageController

private const val SOURCE_URL = "https://github.com/vastsea0/hilal-browser"

@Composable
fun SettingsScreen(
    container: AppContainer,
    onBack: () -> Unit,
    onOpen: (String) -> Unit,
    onNavigate: (Screen) -> Unit = {},
) {
    val repo = container.settings
    val settings by repo.settings.collectAsState()
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var showClearData by remember { mutableStateOf(false) }
    var showColorPanel by remember { mutableStateOf(false) }
    var isDefaultBrowser by remember { mutableStateOf(checkIsDefaultBrowser(context)) }
    var roleRequestStartedAt by remember { mutableLongStateOf(0L) }

    val roleLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        val nowDefault = checkIsDefaultBrowser(context)
        isDefaultBrowser = nowDefault
        if (!nowDefault && SystemClock.elapsedRealtime() - roleRequestStartedAt < 250L) {
            openDefaultAppsSettings(context)
        }
    }

    var pendingBiometricDisable by remember { mutableStateOf(false) }
    val legacyCredentialLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { res ->
        if (pendingBiometricDisable && res.resultCode == android.app.Activity.RESULT_OK) {
            repo.update { it.copy(biometricPrivateTabs = false) }
            container.setPrivateTabsUnlocked(false)
        }
        pendingBiometricDisable = false
    }

    DisposableEffect(lifecycleOwner, context) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                isDefaultBrowser = checkIsDefaultBrowser(context)
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val glass = isLiquidGlassActive()

    LibraryScaffold(title = stringResource(R.string.settings), onBack = onBack) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = padding.calculateTopPadding(), bottom = padding.calculateBottomPadding() + 24.dp),
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
        ) {
            // GENERAL
            section(R.string.settings_general)
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(0, 6),
                    title = stringResource(R.string.settings_default_browser),
                    summary = stringResource(
                        if (isDefaultBrowser) R.string.settings_default_browser_active
                        else R.string.settings_default_browser_inactive,
                    ),
                    onClick = {
                        if (!isDefaultBrowser && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            val roleManager = context.getSystemService(RoleManager::class.java)
                            if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_BROWSER)) {
                                roleRequestStartedAt = SystemClock.elapsedRealtime()
                                roleLauncher.launch(roleManager.createRequestRoleIntent(RoleManager.ROLE_BROWSER))
                                return@Item
                            }
                        }
                        openDefaultAppsSettings(context)
                    },
                )
            }
            item {
                val langLabels = listOf(
                    stringResource(R.string.language_system),
                    stringResource(R.string.language_en),
                    stringResource(R.string.language_tr),
                )
                SegmentedChoiceItem(
                    shapes = ListItemDefaults.segmentedShapes(1, 6),
                    title = stringResource(R.string.settings_language),
                    labels = langLabels,
                    selectedIndex = settings.appLanguage.ordinal,
                    glass = glass,
                    onSelect = { idx ->
                        val nextLang = AppLanguage.entries[idx]
                        repo.update { it.copy(appLanguage = nextLang) }
                        AppLocaleManager.applyLanguage(context.applicationContext, nextLang)
                    },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(2, 6),
                    title = stringResource(R.string.settings_search_engine),
                    summary = stringResource(R.string.settings_search_and_bangs_summary, settings.searchEngine),
                    onClick = { onNavigate(Screen.SearchSettings) },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(3, 6),
                    title = stringResource(R.string.settings_search_suggestions),
                    summary = stringResource(R.string.settings_search_suggestions_summary),
                    checked = settings.searchSuggestions,
                    onChange = { value -> repo.update { it.copy(searchSuggestions = value) } },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(4, 6),
                    title = stringResource(R.string.shortcuts_title),
                    summary = stringResource(R.string.shortcuts_summary),
                    onClick = { onNavigate(Screen.KeyboardShortcuts) },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(5, 6),
                    title = stringResource(R.string.welcome_reopen),
                    summary = stringResource(R.string.welcome_reopen_summary),
                    onClick = { onNavigate(Screen.Welcome) },
                )
            }

            // APPEARANCE
            section(R.string.settings_appearance)
            item {
                val styleLabels = listOf(
                    stringResource(R.string.ui_style_material),
                    stringResource(R.string.ui_style_liquid_glass),
                )
                SegmentedChoiceItem(
                    shapes = ListItemDefaults.segmentedShapes(0, 7),
                    title = stringResource(R.string.settings_ui_style),
                    labels = styleLabels,
                    selectedIndex = settings.uiStyle.ordinal,
                    glass = glass,
                    enabled = { index -> index == 0 || isGlassSupported() },
                    onSelect = { index -> repo.update { it.copy(uiStyle = UiStyle.entries[index]) } },
                )
            }
            item {
                val themeLabels = listOf(
                    stringResource(R.string.theme_system),
                    stringResource(R.string.theme_light),
                    stringResource(R.string.theme_dark),
                )
                SegmentedChoiceItem(
                    shapes = ListItemDefaults.segmentedShapes(1, 7),
                    title = stringResource(R.string.settings_theme),
                    labels = themeLabels,
                    selectedIndex = settings.themeMode.ordinal,
                    glass = glass,
                    onSelect = { index -> repo.update { it.copy(themeMode = ThemeMode.entries[index]) } },
                )
            }
            item {
                val accentSummary = when (settings.accentMode) {
                    AccentMode.Workspace -> stringResource(R.string.accent_mode_workspace)
                    AccentMode.Global -> stringResource(R.string.accent_mode_global)
                    AccentMode.Wallpaper -> stringResource(R.string.accent_mode_wallpaper)
                    AccentMode.FollowSite -> stringResource(R.string.accent_mode_follow_site)
                }
                Item(
                    shapes = ListItemDefaults.segmentedShapes(2, 7),
                    title = stringResource(R.string.color_panel_title),
                    summary = "$accentSummary · ${stringResource(R.string.auto_boost_header)}",
                    onClick = { showColorPanel = true },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(3, 7),
                    title = stringResource(R.string.settings_dark_websites),
                    summary = stringResource(R.string.settings_dark_websites_summary),
                    checked = settings.darkWebsites,
                    onChange = { value -> repo.update { it.copy(darkWebsites = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(4, 7),
                    title = stringResource(R.string.settings_haptics),
                    summary = stringResource(R.string.settings_haptics_summary),
                    checked = settings.haptics,
                    onChange = { value -> repo.update { it.copy(haptics = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(5, 7),
                    title = stringResource(R.string.settings_dissolve_on_zap),
                    summary = stringResource(R.string.settings_dissolve_on_zap_summary),
                    checked = settings.dissolveOnZap,
                    onChange = { value -> repo.update { it.copy(dissolveOnZap = value) } },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(6, 7),
                    title = stringResource(R.string.settings_new_tab),
                    summary = stringResource(R.string.settings_new_tab_summary),
                    onClick = { onNavigate(Screen.CustomizeNewTab) },
                )
            }

            // LAYOUT
            section(R.string.settings_layout)
            item {
                val posLabels = listOf(
                    stringResource(R.string.bar_position_bottom),
                    stringResource(R.string.bar_position_top),
                )
                SegmentedChoiceItem(
                    shapes = ListItemDefaults.segmentedShapes(0, 3),
                    title = stringResource(R.string.settings_bar_position),
                    labels = posLabels,
                    selectedIndex = settings.addressBarPosition.ordinal,
                    glass = glass,
                    onSelect = { idx -> repo.update { it.copy(addressBarPosition = AddressBarPosition.entries[idx]) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(1, 3),
                    title = stringResource(R.string.compact_mode_label),
                    summary = stringResource(R.string.compact_mode_summary),
                    checked = settings.compactMode,
                    onChange = { value -> repo.update { it.copy(compactMode = value) } },
                )
            }
            item {
                val wideLabels = listOf(
                    stringResource(R.string.wide_tabs_sidebar),
                    stringResource(R.string.wide_tabs_top_strip),
                    stringResource(R.string.wide_tabs_both),
                )
                SegmentedChoiceItem(
                    shapes = ListItemDefaults.segmentedShapes(2, 3),
                    title = stringResource(R.string.settings_wide_tabs),
                    labels = wideLabels,
                    selectedIndex = settings.wideTabLayout.ordinal,
                    glass = glass,
                    onSelect = { idx -> repo.update { it.copy(wideTabLayout = WideTabLayout.entries[idx]) } },
                )
            }

            // WORKSPACES & TABS
            section(R.string.settings_workspaces_and_tabs)
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(0, 3),
                    title = stringResource(R.string.settings_share_pinned),
                    summary = stringResource(R.string.settings_share_pinned_summary),
                    checked = settings.sharePinnedTabs,
                    onChange = { value -> repo.update { it.copy(sharePinnedTabs = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(1, 3),
                    title = stringResource(R.string.settings_share_folders),
                    summary = stringResource(R.string.settings_share_folders_summary),
                    checked = settings.shareTabFolders,
                    onChange = { value -> repo.update { it.copy(shareTabFolders = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(2, 3),
                    title = stringResource(R.string.settings_workspace_in_bar),
                    summary = stringResource(R.string.settings_workspace_in_bar_summary),
                    checked = settings.showWorkspaceInBar,
                    onChange = { value -> repo.update { it.copy(showWorkspaceInBar = value) } },
                )
            }

            // PRIVACY
            section(R.string.settings_privacy)
            item {
                val profileLabels = listOf(
                    stringResource(R.string.privacy_profile_balanced),
                    stringResource(R.string.privacy_profile_strict),
                    stringResource(R.string.privacy_profile_maximum),
                )
                val profileDetails = when (settings.privacyProfile) {
                    PrivacyProfile.Balanced -> stringResource(R.string.privacy_balanced_details)
                    PrivacyProfile.Strict -> stringResource(R.string.privacy_strict_details)
                    PrivacyProfile.Maximum -> stringResource(R.string.privacy_maximum_details)
                }
                val profileWarning = when (settings.privacyProfile) {
                    PrivacyProfile.Balanced -> null
                    PrivacyProfile.Strict -> stringResource(R.string.privacy_strict_warning)
                    PrivacyProfile.Maximum -> stringResource(R.string.privacy_maximum_warning)
                }
                val restartRequired = GeckoProvider.requiresRuntimeRestart(container.bootPrivacyProfile, settings.privacyProfile)

                SegmentedListItem(
                    onClick = {},
                    shapes = ListItemDefaults.segmentedShapes(0, 6),
                    supportingContent = {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(top = 8.dp)) {
                            if (glass) {
                                GlassSegmentedControl(
                                    items = profileLabels,
                                    selectedIndex = settings.privacyProfile.ordinal,
                                    onSelect = { idx ->
                                        val next = PrivacyProfile.entries[idx]
                                        repo.update { it.copy(privacyProfile = next) }
                                        container.tabs.syncPrivacyProfileToSessions(next)
                                    },
                                    useLightweightBar = true,
                                    modifier = Modifier.fillMaxWidth(),
                                )
                            } else {
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    PrivacyProfile.entries.forEachIndexed { index, profile ->
                                        ToggleButton(
                                            checked = settings.privacyProfile == profile,
                                            onCheckedChange = {
                                                repo.update { it.copy(privacyProfile = profile) }
                                                container.tabs.syncPrivacyProfileToSessions(profile)
                                            },
                                            shapes = when (index) {
                                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                                PrivacyProfile.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                            },
                                            modifier = Modifier.weight(1f),
                                        ) {
                                            Text(profileLabels[index], maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        }
                                    }
                                }
                            }
                            Text(profileDetails, style = MaterialTheme.typography.bodySmall)
                            if (profileWarning != null) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = MaterialTheme.colorScheme.errorContainer.copy(alpha = 0.65f),
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Text(
                                        text = profileWarning,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onErrorContainer,
                                        modifier = Modifier.padding(12.dp),
                                    )
                                }
                            }
                            if (restartRequired) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer,
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Column(
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                        modifier = Modifier.padding(12.dp),
                                    ) {
                                        Text(
                                            text = stringResource(R.string.privacy_restart_needed),
                                            style = MaterialTheme.typography.bodySmall,
                                            fontWeight = FontWeight.Medium,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                                        )
                                        Button(
                                            onClick = { restartAppProcess(context, container) },
                                        ) {
                                            Text(stringResource(R.string.privacy_restart_action))
                                        }
                                    }
                                }
                            }
                        }
                    },
                ) { Text(stringResource(R.string.settings_privacy_profile)) }
            }
            item {
                SegmentedListItem(
                    onClick = {},
                    shapes = ListItemDefaults.segmentedShapes(1, 6),
                    supportingContent = {
                        Text(
                            text = stringResource(R.string.privacy_honesty_body),
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                    },
                ) {
                    Text(stringResource(R.string.privacy_honesty_title))
                }
            }
            item {
                val authTitle = stringResource(R.string.biometric_prompt_title)
                val authSubtitle = stringResource(R.string.biometric_prompt_subtitle)
                val cancelText = stringResource(R.string.cancel)
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(2, 6),
                    title = stringResource(R.string.settings_biometric_private),
                    summary = stringResource(R.string.settings_biometric_private_summary),
                    checked = settings.biometricPrivateTabs,
                    onChange = { enable ->
                        if (enable) {
                            if (!DeviceAuth.isDeviceSecure(context)) {
                                Toast.makeText(context, R.string.biometric_setup_required, Toast.LENGTH_SHORT).show()
                            } else {
                                container.setPrivateTabsUnlocked(true)
                                repo.update { it.copy(biometricPrivateTabs = true) }
                            }
                        } else if (container.privateTabsUnlocked.value || !DeviceAuth.isDeviceSecure(context)) {
                            repo.update { it.copy(biometricPrivateTabs = false) }
                        } else {
                            DeviceAuth.authenticate(
                                context = context,
                                title = authTitle,
                                subtitle = authSubtitle,
                                cancelLabel = cancelText,
                                onResult = { ok ->
                                    if (ok) {
                                        repo.update { it.copy(biometricPrivateTabs = false) }
                                        container.setPrivateTabsUnlocked(false)
                                    }
                                },
                                onLegacyIntentRequired = { intent ->
                                    pendingBiometricDisable = true
                                    legacyCredentialLauncher.launch(intent)
                                },
                            )
                        }
                    },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(3, 6),
                    title = stringResource(R.string.settings_live_updates),
                    summary = stringResource(R.string.settings_live_updates_summary),
                    checked = settings.liveUpdates,
                    onChange = { value -> repo.update { it.copy(liveUpdates = value) } },
                )
            }
            item {
                val appContext = context.applicationContext
                Item(
                    shapes = ListItemDefaults.segmentedShapes(4, 6),
                    title = stringResource(R.string.settings_live_updates_check_now),
                    summary = stringResource(R.string.settings_live_updates_check_now_summary),
                    onClick = {
                        container.appScope.launch {
                            val ok = container.live.checkManually()
                            Toast.makeText(
                                appContext,
                                if (ok) R.string.settings_live_updates_checked else R.string.settings_live_updates_check_failed,
                                Toast.LENGTH_SHORT,
                            ).show()
                        }
                    },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(5, 6),
                    title = stringResource(R.string.settings_clear_data),
                    summary = stringResource(R.string.settings_clear_data_summary),
                    onClick = { showClearData = true },
                )
            }

            // ABOUT
            section(R.string.settings_about)
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(0, 4),
                    title = stringResource(R.string.app_name),
                    summary = "${stringResource(R.string.settings_version, BuildConfig.VERSION_NAME)} · GeckoView ${GeckoProvider.engineVersion}",
                    onClick = { onNavigate(Screen.About) },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(1, 4),
                    title = stringResource(R.string.boost_community_button),
                    summary = stringResource(R.string.boost_gallery_subtitle),
                    onClick = { onNavigate(Screen.BoostGallery) },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(2, 4),
                    title = stringResource(R.string.about_licenses),
                    summary = stringResource(R.string.about_licenses_summary),
                    onClick = { onNavigate(Screen.Licenses) },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(3, 4),
                    title = stringResource(R.string.settings_source),
                    summary = SOURCE_URL.removePrefix("https://"),
                    onClick = { onOpen(SOURCE_URL) },
                )
            }
        }
    }

    if (showColorPanel) {
        ColorPanelSheet(
            container = container,
            currentUrl = container.tabs.selected?.current?.url,
            onDismiss = { showColorPanel = false },
        )
    }

    if (showClearData) {
        ClearBrowsingDataDialog(
            onConfirm = { options ->
                showClearData = false
                val appContext = context.applicationContext
                container.appScope.launch {
                    if (options.history) {
                        withContext(Dispatchers.IO) { container.database.history().deleteSince(0) }
                    }
                    if (options.downloads) {
                        withContext(Dispatchers.IO) { container.database.downloads().clearCompleted() }
                    }
                    val flags = buildGeckoClearFlags(options)
                    if (flags != 0L) {
                        runCatching { container.runtime.storageController.clearData(flags).await() }
                    }
                    if (options.cookiesAndSiteData) {
                        container.tabs.workspaces.value.forEach { workspace ->
                            workspace.contextId?.let { ctxId ->
                                runCatching { container.runtime.storageController.clearDataForSessionContext(ctxId) }
                            }
                        }
                    }
                    Toast.makeText(appContext, R.string.clear_data_done, Toast.LENGTH_SHORT).show()
                }
            },
            onDismiss = { showClearData = false },
        )
    }
}

private fun restartAppProcess(context: Context, container: AppContainer) {
    container.tabs.persistNow()
    GeckoProvider.writeConfigFile(context.filesDir, container.settings.current.privacyProfile)
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
    }
    if (launch != null) {
        context.startActivity(launch)
    }
    Runtime.getRuntime().exit(0)
}

@Composable
private fun SegmentedChoiceItem(
    shapes: ListItemShapes,
    title: String,
    labels: List<String>,
    selectedIndex: Int,
    glass: Boolean,
    enabled: (Int) -> Boolean = { true },
    onSelect: (Int) -> Unit,
) {
    SegmentedListItem(
        onClick = {},
        shapes = shapes,
        supportingContent = {
            if (glass) {
                GlassSegmentedControl(
                    items = labels,
                    selectedIndex = selectedIndex,
                    onSelect = onSelect,
                    enabled = enabled,
                    useLightweightBar = true,
                    modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                )
            } else {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                    modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                ) {
                    labels.forEachIndexed { index, label ->
                        ToggleButton(
                            checked = selectedIndex == index,
                            onCheckedChange = { onSelect(index) },
                            enabled = enabled(index),
                            shapes = when (index) {
                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                labels.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                            },
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(label, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        },
    ) { Text(title) }
}

internal data class ClearBrowsingDataOptions(
    val history: Boolean = true,
    val cookiesAndSiteData: Boolean = true,
    val cachedFiles: Boolean = true,
    val sitePermissions: Boolean = false,
    val downloads: Boolean = false,
) {
    val hasAnySelection: Boolean
        get() = history || cookiesAndSiteData || cachedFiles || sitePermissions || downloads
}

internal fun buildGeckoClearFlags(options: ClearBrowsingDataOptions): Long {
    var flags = 0L
    if (options.cookiesAndSiteData) {
        flags = flags or
            StorageController.ClearFlags.COOKIES or
            StorageController.ClearFlags.DOM_STORAGES or
            StorageController.ClearFlags.AUTH_SESSIONS
    }
    if (options.cachedFiles) {
        flags = flags or StorageController.ClearFlags.ALL_CACHES
    }
    if (options.sitePermissions) {
        flags = flags or StorageController.ClearFlags.PERMISSIONS or StorageController.ClearFlags.SITE_SETTINGS
    }
    return flags
}

@Composable
private fun ClearBrowsingDataDialog(
    onConfirm: (ClearBrowsingDataOptions) -> Unit,
    onDismiss: () -> Unit,
) {
    var options by remember { mutableStateOf(ClearBrowsingDataOptions()) }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.settings_clear_data)) },
        text = {
            Column {
                ClearOptionRow(
                    label = stringResource(R.string.clear_data_history),
                    checked = options.history,
                    onCheckedChange = { options = options.copy(history = it) },
                )
                ClearOptionRow(
                    label = stringResource(R.string.clear_data_cookies),
                    checked = options.cookiesAndSiteData,
                    onCheckedChange = { options = options.copy(cookiesAndSiteData = it) },
                )
                ClearOptionRow(
                    label = stringResource(R.string.clear_data_cache),
                    checked = options.cachedFiles,
                    onCheckedChange = { options = options.copy(cachedFiles = it) },
                )
                ClearOptionRow(
                    label = stringResource(R.string.clear_data_permissions),
                    checked = options.sitePermissions,
                    onCheckedChange = { options = options.copy(sitePermissions = it) },
                )
                ClearOptionRow(
                    label = stringResource(R.string.clear_data_downloads),
                    checked = options.downloads,
                    onCheckedChange = { options = options.copy(downloads = it) },
                )
            }
        },
        confirmButton = {
            TextButton(
                enabled = options.hasAnySelection,
                onClick = { onConfirm(options) },
            ) {
                Text(stringResource(R.string.clear_data_confirm))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.cancel))
            }
        },
    )
}

@Composable
private fun ClearOptionRow(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .toggleable(
                value = checked,
                role = Role.Checkbox,
                onValueChange = onCheckedChange,
            ),
    ) {
        Checkbox(checked = checked, onCheckedChange = null)
        Text(label, modifier = Modifier.padding(start = 12.dp))
    }
}

private fun checkIsDefaultBrowser(context: Context): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = context.getSystemService(RoleManager::class.java)
        if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_BROWSER)) {
            return roleManager.isRoleHeld(RoleManager.ROLE_BROWSER)
        }
    }
    val probe = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com"))
    val resolved = context.packageManager.resolveActivity(probe, PackageManager.MATCH_DEFAULT_ONLY)
    return resolved?.activityInfo?.packageName == context.packageName
}

private fun openDefaultAppsSettings(context: Context) {
    val defaultApps = Intent(SystemSettings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
        context.startActivity(defaultApps)
    } catch (_: Exception) {
        val appDetails = Intent(
            SystemSettings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", context.packageName, null),
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(appDetails) }
    }
}

private fun androidx.compose.foundation.lazy.LazyListScope.section(title: Int) {
    item(key = "s:$title") {
        Spacer(Modifier.height(4.dp))
        Text(
            stringResource(title),
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(start = 16.dp, top = 16.dp, bottom = 8.dp),
        )
    }
}

@Composable
private fun Item(shapes: ListItemShapes, title: String, summary: String?, onClick: () -> Unit) {
    SegmentedListItem(
        onClick = onClick,
        shapes = shapes,
        supportingContent = textSlot(summary),
    ) { Text(title) }
}

private fun textSlot(text: String?): (@Composable () -> Unit)? =
    if (text.isNullOrBlank()) null else { { Text(text) } }

@Composable
private fun SwitchItem(
    shapes: ListItemShapes,
    title: String,
    summary: String?,
    checked: Boolean,
    enabled: Boolean = true,
    onChange: (Boolean) -> Unit,
) {
    SegmentedListItem(
        checked = checked,
        onCheckedChange = onChange,
        enabled = enabled,
        shapes = shapes,
        supportingContent = textSlot(summary),
        trailingContent = { Switch(checked = checked, onCheckedChange = null, enabled = enabled) },
    ) { Text(title) }
}
