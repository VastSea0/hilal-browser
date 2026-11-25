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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.ListItemShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.SegmentedListItem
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.R
import com.vastsea.hilal.addons.await
import com.vastsea.hilal.data.PrivacyProfile
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.search.SearchEngines
import com.vastsea.hilal.security.DeviceAuth
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.glass.GlassSegmentedControl
import com.vastsea.hilal.ui.glass.isGlassSupported
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.library.LibraryScaffold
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
    var pickEngine by remember { mutableStateOf(false) }
    var showClearData by remember { mutableStateOf(false) }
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

    LibraryScaffold(title = stringResource(R.string.settings), onBack = onBack) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = padding.calculateTopPadding(), bottom = padding.calculateBottomPadding() + 24.dp),
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
        ) {
            section(R.string.settings_general)
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(0, 3),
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
                Item(shapes = ListItemDefaults.segmentedShapes(1, 3), title = stringResource(R.string.settings_search_engine), summary = settings.searchEngine, onClick = { pickEngine = true })
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(2, 3),
                    title = stringResource(R.string.settings_search_suggestions),
                    summary = stringResource(R.string.settings_search_suggestions_summary),
                    checked = settings.searchSuggestions,
                    onChange = { value -> repo.update { it.copy(searchSuggestions = value) } },
                )
            }

            section(R.string.settings_appearance)
            item {
                val styleLabels = listOf(
                    stringResource(R.string.ui_style_material),
                    stringResource(R.string.ui_style_liquid_glass),
                )
                val glass = isLiquidGlassActive()
                SegmentedListItem(onClick = {}, shapes = ListItemDefaults.segmentedShapes(0, 6), supportingContent = {
                    if (glass) {
                        GlassSegmentedControl(
                            items = styleLabels,
                            selectedIndex = settings.uiStyle.ordinal,
                            onSelect = { index -> repo.update { it.copy(uiStyle = UiStyle.entries[index]) } },
                            enabled = { index -> index == 0 || isGlassSupported() },
                            useLightweightBar = true,
                            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                        )
                    } else {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                        ) {
                            UiStyle.entries.forEachIndexed { index, style ->
                                ToggleButton(
                                    checked = settings.uiStyle == style,
                                    onCheckedChange = { repo.update { it.copy(uiStyle = style) } },
                                    enabled = style == UiStyle.Material || isGlassSupported(),
                                    shapes = when (index) {
                                        0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                        else -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                    },
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Text(styleLabels[index])
                                }
                            }
                        }
                    }
                }) { Text(stringResource(R.string.settings_ui_style)) }
            }
            item {
                val themeLabels = listOf(
                    stringResource(R.string.theme_system),
                    stringResource(R.string.theme_light),
                    stringResource(R.string.theme_dark),
                )
                val glass = isLiquidGlassActive()
                SegmentedListItem(onClick = {}, shapes = ListItemDefaults.segmentedShapes(1, 6), supportingContent = {
                    if (glass) {
                        GlassSegmentedControl(
                            items = themeLabels,
                            selectedIndex = settings.themeMode.ordinal,
                            onSelect = { index -> repo.update { it.copy(themeMode = ThemeMode.entries[index]) } },
                            useLightweightBar = true,
                            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                        )
                    } else {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(ButtonGroupDefaults.ConnectedSpaceBetween),
                            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                        ) {
                            ThemeMode.entries.forEachIndexed { index, mode ->
                                ToggleButton(
                                    checked = settings.themeMode == mode,
                                    onCheckedChange = { repo.update { it.copy(themeMode = mode) } },
                                    shapes = when (index) {
                                        0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                        ThemeMode.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                        else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                    },
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Text(themeLabels[index])
                                }
                            }
                        }
                    }
                }) { Text(stringResource(R.string.settings_theme)) }
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(2, 6),
                    title = stringResource(R.string.settings_dynamic_color),
                    summary = stringResource(R.string.settings_dynamic_color_summary),
                    checked = settings.dynamicColor,
                    enabled = android.os.Build.VERSION.SDK_INT >= 31,
                    onChange = { value -> repo.update { it.copy(dynamicColor = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(3, 6),
                    title = stringResource(R.string.settings_dark_websites),
                    summary = stringResource(R.string.settings_dark_websites_summary),
                    checked = settings.darkWebsites,
                    onChange = { value -> repo.update { it.copy(darkWebsites = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(4, 6),
                    title = stringResource(R.string.settings_haptics),
                    summary = stringResource(R.string.settings_haptics_summary),
                    checked = settings.haptics,
                    onChange = { value -> repo.update { it.copy(haptics = value) } },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(5, 6),
                    title = stringResource(R.string.settings_new_tab),
                    summary = stringResource(R.string.settings_new_tab_summary),
                    onClick = { onNavigate(Screen.CustomizeNewTab) },
                )
            }

            section(R.string.settings_privacy)
            item {
                val profileLabels = listOf(
                    stringResource(R.string.privacy_profile_balanced),
                    stringResource(R.string.privacy_profile_strict),
                    stringResource(R.string.privacy_profile_maximum),
                )
                val profileSummary = when (settings.privacyProfile) {
                    PrivacyProfile.Balanced -> stringResource(R.string.privacy_profile_balanced_desc)
                    PrivacyProfile.Strict -> stringResource(R.string.privacy_profile_strict_desc)
                    PrivacyProfile.Maximum -> stringResource(R.string.privacy_profile_maximum_desc)
                }
                val glass = isLiquidGlassActive()
                SegmentedListItem(
                    onClick = {},
                    shapes = ListItemDefaults.segmentedShapes(0, 5),
                    supportingContent = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 8.dp)) {
                            if (glass) {
                                GlassSegmentedControl(
                                    items = profileLabels,
                                    selectedIndex = settings.privacyProfile.ordinal,
                                    onSelect = { idx -> repo.update { it.copy(privacyProfile = PrivacyProfile.entries[idx]) } },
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
                                            onCheckedChange = { repo.update { it.copy(privacyProfile = profile) } },
                                            shapes = when (index) {
                                                0 -> ButtonGroupDefaults.connectedLeadingButtonShapes()
                                                PrivacyProfile.entries.lastIndex -> ButtonGroupDefaults.connectedTrailingButtonShapes()
                                                else -> ButtonGroupDefaults.connectedMiddleButtonShapes()
                                            },
                                            modifier = Modifier.weight(1f),
                                        ) {
                                            Text(profileLabels[index])
                                        }
                                    }
                                }
                            }
                            Text(profileSummary, style = MaterialTheme.typography.bodySmall)
                        }
                    },
                ) { Text(stringResource(R.string.settings_privacy_profile)) }
            }
            item {
                val authTitle = stringResource(R.string.biometric_prompt_title)
                val authSubtitle = stringResource(R.string.biometric_prompt_subtitle)
                val cancelText = stringResource(R.string.cancel)
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(1, 5),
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
                    shapes = ListItemDefaults.segmentedShapes(2, 5),
                    title = stringResource(R.string.settings_telemetry),
                    summary = stringResource(R.string.settings_telemetry_summary),
                    checked = settings.telemetry,
                    onChange = { value -> repo.update { it.copy(telemetry = value) } },
                )
            }
            item {
                SwitchItem(
                    shapes = ListItemDefaults.segmentedShapes(3, 5),
                    title = stringResource(R.string.settings_live_updates),
                    summary = stringResource(R.string.settings_live_updates_summary),
                    checked = settings.liveUpdates,
                    onChange = { value -> repo.update { it.copy(liveUpdates = value) } },
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(4, 5),
                    title = stringResource(R.string.settings_clear_data),
                    summary = stringResource(R.string.settings_clear_data_summary),
                    onClick = { showClearData = true },
                )
            }

            section(R.string.settings_about)
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(0, 2),
                    title = stringResource(R.string.app_name),
                    summary = stringResource(R.string.settings_version, BuildConfig.VERSION_NAME),
                    onClick = {},
                )
            }
            item {
                Item(
                    shapes = ListItemDefaults.segmentedShapes(1, 2),
                    title = stringResource(R.string.settings_source),
                    summary = SOURCE_URL.removePrefix("https://"),
                    onClick = { onOpen(SOURCE_URL) },
                )
            }
        }
    }

    if (pickEngine) {
        AlertDialog(
            onDismissRequest = { pickEngine = false },
            title = { Text(stringResource(R.string.settings_search_engine)) },
            text = {
                Column {
                    SearchEngines.all.forEach { engine ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 48.dp)
                                .selectable(
                                    selected = settings.searchEngine == engine.name,
                                    role = Role.RadioButton,
                                    onClick = {
                                        repo.update { it.copy(searchEngine = engine.name) }
                                        pickEngine = false
                                    },
                                ),
                        ) {
                            RadioButton(selected = settings.searchEngine == engine.name, onClick = null)
                            Text(engine.name, modifier = Modifier.padding(start = 16.dp))
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { pickEngine = false }) { Text(stringResource(R.string.cancel)) } },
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
        Text(
            stringResource(title),
            style = MaterialTheme.typography.titleSmall,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(start = 16.dp, top = 20.dp, bottom = 8.dp),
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
