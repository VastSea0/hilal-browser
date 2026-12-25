package com.vastsea.hilal.ui.settings

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.SystemClock
import android.provider.Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CleaningServices
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Fullscreen
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Keyboard
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Public
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.TextFields
import androidx.compose.material.icons.outlined.Vibration
import androidx.compose.material.icons.outlined.WavingHand
import androidx.compose.material.icons.outlined.Workspaces
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.vastsea.hilal.BuildConfig
import com.vastsea.hilal.HilalApplication
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.BrowsingData
import com.vastsea.hilal.data.AddressBarPosition
import com.vastsea.hilal.data.Language
import com.vastsea.hilal.data.ProtectionLevel
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.data.ThemeMode
import com.vastsea.hilal.data.UiStyle
import com.vastsea.hilal.data.WideTabs
import com.vastsea.hilal.security.hasScreenLock
import com.vastsea.hilal.security.unlockPrivateTabs
import com.vastsea.hilal.ui.Screen
import com.vastsea.hilal.ui.browser.ColorSheet
import com.vastsea.hilal.ui.browser.NewTabSheet
import com.vastsea.hilal.ui.components.CheckLine
import com.vastsea.hilal.ui.components.ChoiceRow
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.OptionRow
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.SwitchRow
import com.vastsea.hilal.ui.components.group
import com.vastsea.hilal.ui.theme.CAN_BE_GLASS
import com.vastsea.hilal.ui.theme.setLanguage
import kotlinx.coroutines.launch

private enum class Front { Colors, NewTab }

@Composable
fun SettingsScreen(hilal: HilalApplication, onBack: () -> Unit, onOpen: (Screen) -> Unit) {
    val settings = hilal.settings
    var front by remember { mutableStateOf<Front?>(null) }

    ListScreen(
        title = stringResource(R.string.settings),
        onBack = onBack,
        front = {
            when (front) {
                Front.Colors -> ColorSheet(hilal) { front = null }
                Front.NewTab -> NewTabSheet(hilal.newTab) { front = null }
                null -> Unit
            }
        },
    ) {
        group({ stringResource(R.string.settings_general) }) {
            DefaultBrowserRow()
            LanguageRow(settings)
            ListRow(
                stringResource(R.string.search_title),
                summary = hilal.search.engine.name,
                icon = Icons.Outlined.Search,
            ) { onOpen(Screen.Search) }
            SwitchRow(
                stringResource(R.string.settings_suggestions),
                settings.searchSuggestions,
                summary = stringResource(R.string.settings_suggestions_summary),
                icon = Icons.Outlined.TextFields,
            ) { settings.searchSuggestions = it }
            ListRow(stringResource(R.string.shortcuts), icon = Icons.Outlined.Keyboard) { onOpen(Screen.Shortcuts) }
            ListRow(stringResource(R.string.settings_welcome), icon = Icons.Outlined.WavingHand) { settings.welcomeDone = false }
        }
        group({ stringResource(R.string.settings_appearance) }) {
            StyleOptions(settings)
            ListRow(
                stringResource(R.string.colors_title),
                summary = stringResource(R.string.settings_colors_summary),
                icon = Icons.Outlined.Palette,
            ) { front = Front.Colors }
            SwitchRow(
                stringResource(R.string.settings_dark_websites),
                settings.darkWebsites,
                summary = stringResource(R.string.settings_dark_websites_summary),
                icon = Icons.Outlined.DarkMode,
            ) { settings.darkWebsites = it }
            ListRow(stringResource(R.string.new_tab_page), icon = Icons.Outlined.Dashboard) { front = Front.NewTab }
            SwitchRow(
                stringResource(R.string.settings_haptics),
                settings.haptics,
                summary = stringResource(R.string.settings_haptics_summary),
                icon = Icons.Outlined.Vibration,
            ) { settings.haptics = it }
        }
        group({ stringResource(R.string.settings_layout) }) {
            BarPositionOption(settings)
            ChoiceRow(
                stringResource(R.string.settings_wide_tabs),
                mapOf(
                    WideTabs.Sidebar to stringResource(R.string.wide_tabs_sidebar),
                    WideTabs.Strip to stringResource(R.string.wide_tabs_strip),
                ),
                settings.wideTabs,
            ) { settings.wideTabs = it }
            SwitchRow(
                stringResource(R.string.compact_mode),
                settings.compactMode,
                summary = stringResource(R.string.compact_mode_summary),
                icon = Icons.Outlined.Fullscreen,
            ) { settings.compactMode = it }
            SwitchRow(
                stringResource(R.string.settings_workspace_in_bar),
                settings.showWorkspaceInBar,
                icon = Icons.Outlined.Workspaces,
            ) { settings.showWorkspaceInBar = it }
            SwitchRow(
                stringResource(R.string.settings_share_pinned),
                settings.sharePinnedTabs,
                icon = Icons.Outlined.PushPin,
            ) { settings.sharePinnedTabs = it }
            SwitchRow(
                stringResource(R.string.settings_share_folders),
                settings.shareTabFolders,
                icon = Icons.Outlined.Folder,
            ) { settings.shareTabFolders = it }
        }
        group({ stringResource(R.string.settings_protection) }) { ProtectionOptions(settings) }
        group({ stringResource(R.string.settings_privacy) }) {
            PrivateLockRow(settings)
            LiveUpdateRows(hilal)
            ClearDataRow(hilal)
        }
        group({ stringResource(R.string.settings_about) }) {
            ListRow(
                stringResource(R.string.app_name),
                summary = stringResource(R.string.settings_version, BuildConfig.VERSION_NAME),
                icon = Icons.Outlined.Info,
            ) { onOpen(Screen.About) }
        }
    }
}

// The welcome screen offers these too.

@Composable
fun StyleOptions(settings: Settings) {
    if (CAN_BE_GLASS) ChoiceRow(
        stringResource(R.string.settings_style),
        mapOf(
            UiStyle.Material to stringResource(R.string.style_material),
            UiStyle.Glass to stringResource(R.string.style_glass),
        ),
        settings.uiStyle,
    ) { settings.uiStyle = it }
    ChoiceRow(
        stringResource(R.string.settings_theme),
        mapOf(
            ThemeMode.System to stringResource(R.string.theme_system),
            ThemeMode.Light to stringResource(R.string.theme_light),
            ThemeMode.Dark to stringResource(R.string.theme_dark),
        ),
        settings.themeMode,
    ) { settings.themeMode = it }
}

@Composable
fun BarPositionOption(settings: Settings) = ChoiceRow(
    stringResource(R.string.settings_bar_position),
    mapOf(
        AddressBarPosition.Bottom to stringResource(R.string.bar_position_bottom),
        AddressBarPosition.Top to stringResource(R.string.bar_position_top),
    ),
    settings.addressBarPosition,
) { settings.addressBarPosition = it }

@Composable
fun ProtectionOptions(settings: Settings) {
    val levels = mapOf(
        ProtectionLevel.Balanced to (R.string.protection_balanced to R.string.protection_balanced_summary),
        ProtectionLevel.Strict to (R.string.protection_strict to R.string.protection_strict_summary),
        ProtectionLevel.Maximum to (R.string.protection_maximum to R.string.protection_maximum_summary),
    )
    for ((level, texts) in levels) {
        val (title, summary) = texts
        OptionRow(stringResource(title), level == settings.protectionLevel, stringResource(summary)) { settings.protectionLevel = level }
    }
}

@Composable
private fun LanguageRow(settings: Settings) {
    val activity = LocalActivity.current ?: return
    ChoiceRow(
        stringResource(R.string.settings_language),
        mapOf(
            Language.System to stringResource(R.string.language_system),
            Language.English to stringResource(R.string.language_en),
            Language.Turkish to stringResource(R.string.language_tr),
        ),
        settings.language,
    ) { activity.setLanguage(settings, it) }
}

@Composable
private fun DefaultBrowserRow() {
    val context = LocalContext.current
    var isDefault by remember { mutableStateOf(context.isDefaultBrowser()) }
    LifecycleResumeEffect(Unit) {
        isDefault = context.isDefaultBrowser()
        onPauseOrDispose {}
    }
    val openSystemSettings = { context.startActivity(Intent(ACTION_MANAGE_DEFAULT_APPS_SETTINGS)) }
    var askedAt by remember { mutableLongStateOf(0) }
    val question = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        // Android answers by itself if the user has refused twice.
        if (SystemClock.elapsedRealtime() - askedAt < 250 && !context.isDefaultBrowser()) openSystemSettings()
    }
    ListRow(
        stringResource(if (isDefault) R.string.settings_is_default_browser else R.string.settings_make_default_browser),
        icon = Icons.Outlined.Public,
    ) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !isDefault) {
            askedAt = SystemClock.elapsedRealtime()
            question.launch(context.getSystemService(RoleManager::class.java).createRequestRoleIntent(RoleManager.ROLE_BROWSER))
        } else {
            openSystemSettings()
        }
    }
}

private fun Context.isDefaultBrowser(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        return getSystemService(RoleManager::class.java).isRoleHeld(RoleManager.ROLE_BROWSER)
    }
    val link = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.org"))
    return packageManager.resolveActivity(link, PackageManager.MATCH_DEFAULT_ONLY)?.activityInfo?.packageName == packageName
}

@Composable
private fun PrivateLockRow(settings: Settings) {
    val activity = LocalActivity.current as ComponentActivity
    val scope = rememberCoroutineScope()
    SwitchRow(
        stringResource(R.string.settings_lock_private),
        settings.lockPrivateTabs,
        summary = stringResource(R.string.settings_lock_private_summary),
        icon = Icons.Outlined.Fingerprint,
    ) { lock ->
        when {
            !lock -> scope.launch { if (activity.unlockPrivateTabs()) settings.lockPrivateTabs = false }
            activity.hasScreenLock -> settings.lockPrivateTabs = true
            else -> Toast.makeText(activity, R.string.settings_lock_private_impossible, Toast.LENGTH_LONG).show()
        }
    }
}

@Composable
private fun LiveUpdateRows(hilal: HilalApplication) {
    val settings = hilal.settings
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    SwitchRow(
        stringResource(R.string.settings_live_updates),
        settings.liveUpdates,
        summary = stringResource(R.string.settings_live_updates_summary),
        icon = Icons.Outlined.Sync,
    ) { settings.liveUpdates = it }
    if (settings.liveUpdates) ListRow(stringResource(R.string.settings_live_updates_check)) {
        scope.launch {
            val answer = if (hilal.live.check()) R.string.settings_live_updates_checked else R.string.settings_live_updates_failed
            Toast.makeText(context, answer, Toast.LENGTH_SHORT).show()
        }
    }
}

@Composable
private fun ClearDataRow(hilal: HilalApplication) {
    val context = LocalContext.current
    var isAsking by remember { mutableStateOf(false) }
    ListRow(stringResource(R.string.clear_data_title), icon = Icons.Outlined.CleaningServices) { isAsking = true }
    if (!isAsking) return

    var chosen by remember { mutableStateOf(setOf(BrowsingData.History, BrowsingData.Cookies, BrowsingData.Cache)) }
    val names = mapOf(
        BrowsingData.History to R.string.clear_data_history,
        BrowsingData.Cookies to R.string.clear_data_cookies,
        BrowsingData.Cache to R.string.clear_data_cache,
        BrowsingData.Permissions to R.string.clear_data_permissions,
        BrowsingData.Downloads to R.string.clear_data_downloads,
    )
    Question(
        title = stringResource(R.string.clear_data_title),
        action = stringResource(R.string.delete),
        isComplete = chosen.isNotEmpty(),
        isDestructive = true,
        onAnswer = { clear ->
            isAsking = false
            if (clear) {
                hilal.tabs.clear(chosen)
                Toast.makeText(context, R.string.clear_data_done, Toast.LENGTH_SHORT).show()
            }
        },
    ) {
        for ((data, name) in names) {
            CheckLine(stringResource(name), data in chosen) { chosen = if (it) chosen + data else chosen - data }
        }
    }
}
