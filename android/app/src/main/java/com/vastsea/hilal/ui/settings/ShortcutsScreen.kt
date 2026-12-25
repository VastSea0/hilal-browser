package com.vastsea.hilal.ui.settings

import androidx.compose.foundation.focusable
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.RestartAlt
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.KeyEvent
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isAltPressed
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.isMetaPressed
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.nativeKeyCode
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.res.stringResource
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.Keys
import com.vastsea.hilal.browser.Shortcut
import com.vastsea.hilal.browser.keysOf
import com.vastsea.hilal.browser.with
import com.vastsea.hilal.data.Settings
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.group

@Composable
fun ShortcutsScreen(settings: Settings, onBack: () -> Unit) {
    var changing by remember { mutableStateOf<Shortcut?>(null) }

    ListScreen(
        title = stringResource(R.string.shortcuts),
        onBack = onBack,
        actions = if (settings.shortcuts.isEmpty()) null else {
            { IconButton({ settings.shortcuts = emptyMap() }) { Icon(Icons.Outlined.RestartAlt, stringResource(R.string.shortcuts_reset)) } }
        },
    ) {
        group(null, Shortcut.entries, { it.id }) { shortcut, shapes ->
            ListRow(
                stringResource(shortcut.label),
                trailing = { Text(settings.shortcuts.keysOf(shortcut)?.label ?: stringResource(R.string.none)) },
                shapes = shapes,
            ) { changing = shortcut }
        }
    }

    changing?.let { shortcut ->
        KeysDialog(shortcut, { settings.shortcuts = settings.shortcuts.with(shortcut, it) }, { changing = null })
    }
}

/** Waits for the new keys. */
@Composable
private fun KeysDialog(shortcut: Shortcut, onKeys: (Keys) -> Unit, onClose: () -> Unit) {
    val focus = remember { FocusRequester() }
    LaunchedEffect(Unit) { focus.requestFocus() }
    AlertDialog(
        onDismissRequest = onClose,
        title = { Text(stringResource(shortcut.label)) },
        text = { Text(stringResource(R.string.shortcuts_press)) },
        confirmButton = { TextButton(onClose) { Text(stringResource(R.string.cancel)) } },
        modifier = Modifier.focusRequester(focus).focusable().onPreviewKeyEvent { event ->
            val keys = event.keys
            if (event.type != KeyEventType.KeyDown || !keys.canBeShortcut) return@onPreviewKeyEvent false
            onKeys(keys)
            onClose()
            true
        },
    )
}

private val KeyEvent.keys get() = Keys(key.nativeKeyCode, isCtrlPressed || isMetaPressed, isAltPressed, isShiftPressed)

private val Shortcut.label: Int
    get() = when (this) {
        Shortcut.NewTab -> R.string.new_tab
        Shortcut.CloseTab -> R.string.close_tab
        Shortcut.UndoCloseTab -> R.string.shortcut_reopen_tab
        Shortcut.NewPrivateTab -> R.string.new_private_tab
        Shortcut.NextTab -> R.string.shortcut_next_tab
        Shortcut.PreviousTab -> R.string.shortcut_previous_tab
        Shortcut.AddressBar -> R.string.shortcut_address_bar
        Shortcut.Back -> R.string.back
        Shortcut.Forward -> R.string.forward
        Shortcut.Reload -> R.string.reload
        Shortcut.Find -> R.string.find_in_page
        Shortcut.NewWorkspace -> R.string.workspace_new
        Shortcut.NextWorkspace -> R.string.shortcut_next_workspace
        Shortcut.PreviousWorkspace -> R.string.shortcut_previous_workspace
        Shortcut.CompactMode -> R.string.compact_mode
        Shortcut.SplitView -> R.string.split_view
        Shortcut.Boosts -> R.string.boost
        Shortcut.Bookmarks -> R.string.bookmarks
        Shortcut.History -> R.string.history
        Shortcut.Settings -> R.string.settings
    }
