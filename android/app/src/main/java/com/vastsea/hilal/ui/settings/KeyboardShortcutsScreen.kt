package com.vastsea.hilal.ui.settings

import android.view.KeyEvent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.RestartAlt
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.focusTarget
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.KeyCombo
import com.vastsea.hilal.browser.KeyboardShortcuts
import com.vastsea.hilal.browser.ShortcutAction
import com.vastsea.hilal.ui.library.LibraryScaffold

@Composable
fun KeyboardShortcutsScreen(
    container: AppContainer,
    onBack: () -> Unit,
) {
    val settings by container.settings.settings.collectAsState()
    val overrides = settings.keyboardShortcuts
    var recordingAction by remember { mutableStateOf<ShortcutAction?>(null) }

    DisposableEffect(recordingAction) {
        container.isRecordingShortcut = recordingAction != null
        onDispose { container.isRecordingShortcut = false }
    }

    LibraryScaffold(
        title = stringResource(R.string.shortcuts_title),
        onBack = onBack,
        actions = {
            if (overrides.isNotEmpty()) {
                IconButton(
                    onClick = {
                        container.settings.update { it.copy(keyboardShortcuts = emptyMap()) }
                    },
                ) {
                    Icon(
                        Icons.Outlined.RestartAlt,
                        contentDescription = stringResource(R.string.shortcuts_reset_all),
                    )
                }
            }
        },
    ) { padding ->
        val actions = ShortcutAction.entries
        LazyColumn(
            contentPadding = PaddingValues(
                start = 12.dp,
                end = 12.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 28.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(ListItemDefaults.SegmentedGap),
            modifier = Modifier.fillMaxSize(),
        ) {
            item(key = "intro") {
                Text(
                    text = stringResource(R.string.shortcuts_summary),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
                )
            }
            actions.forEachIndexed { index, action ->
                item(key = action.id) {
                    val combo = KeyboardShortcuts.effectiveCombo(action, overrides)
                    val isCustom = action.id in overrides
                    SegmentedListItem(
                        onClick = { recordingAction = action },
                        shapes = ListItemDefaults.segmentedShapes(index, actions.size),
                        trailingContent = {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = if (isCustom) MaterialTheme.colorScheme.primaryContainer
                                else MaterialTheme.colorScheme.surfaceContainerHighest,
                            ) {
                                Text(
                                    text = combo.format(),
                                    style = MaterialTheme.typography.labelMedium.copy(fontFamily = FontFamily.Monospace),
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (isCustom) MaterialTheme.colorScheme.onPrimaryContainer
                                    else MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                )
                            }
                        },
                    ) {
                        Text(shortcutActionLabel(action))
                    }
                }
            }
            item(key = "bottomSpacer") { Spacer(Modifier.height(12.dp)) }
        }
    }

    recordingAction?.let { target ->
        val focusRequester = remember { FocusRequester() }
        val targetLabel = shortcutActionLabel(target)

        LaunchedEffect(target) {
            focusRequester.requestFocus()
        }

        AlertDialog(
            onDismissRequest = { recordingAction = null },
            modifier = Modifier
                .focusRequester(focusRequester)
                .focusTarget()
                .onPreviewKeyEvent { keyEvent ->
                    val native = keyEvent.nativeKeyEvent
                    if (native.action == KeyEvent.ACTION_DOWN) {
                        if (native.keyCode == KeyEvent.KEYCODE_ESCAPE) {
                            recordingAction = null
                            return@onPreviewKeyEvent true
                        }
                        val combo = KeyCombo.fromKeyEvent(native)
                        if (combo != null) {
                            container.settings.update { cur ->
                                val nextMap = LinkedHashMap(cur.keyboardShortcuts)
                                // Remove conflicting override from any other action sharing this combo
                                ShortcutAction.entries.forEach { other ->
                                    if (other != target && KeyboardShortcuts.effectiveCombo(other, nextMap) == combo) {
                                        nextMap.remove(other.id)
                                    }
                                }
                                if (combo == target.defaultCombo) {
                                    nextMap.remove(target.id)
                                } else {
                                    nextMap[target.id] = combo.serialize()
                                }
                                cur.copy(keyboardShortcuts = nextMap)
                            }
                            recordingAction = null
                            return@onPreviewKeyEvent true
                        }
                    }
                    false
                },
            title = { Text(stringResource(R.string.shortcuts_record_title)) },
            text = { Text(stringResource(R.string.shortcuts_record_body, targetLabel)) },
            confirmButton = {
                if (target.id in overrides) {
                    TextButton(
                        onClick = {
                            container.settings.update { cur ->
                                cur.copy(keyboardShortcuts = cur.keyboardShortcuts - target.id)
                            }
                            recordingAction = null
                        },
                    ) {
                        Text(stringResource(R.string.shortcuts_reset_one))
                    }
                }
            },
            dismissButton = {
                TextButton(onClick = { recordingAction = null }) {
                    Text(stringResource(R.string.cancel))
                }
            },
        )
    }
}

@Composable
internal fun shortcutActionLabel(action: ShortcutAction): String = when (action) {
    ShortcutAction.NewTab -> stringResource(R.string.shortcut_action_new_tab)
    ShortcutAction.NewPrivateTab -> stringResource(R.string.shortcut_action_new_private_tab)
    ShortcutAction.CloseTab -> stringResource(R.string.shortcut_action_close_tab)
    ShortcutAction.UndoCloseTab -> stringResource(R.string.shortcut_action_reopen_tab)
    ShortcutAction.FocusAddressBar -> stringResource(R.string.shortcut_action_focus_address)
    ShortcutAction.FindInPage -> stringResource(R.string.shortcut_action_find_in_page)
    ShortcutAction.ReloadPage -> stringResource(R.string.shortcut_action_reload)
    ShortcutAction.NavigateBack -> stringResource(R.string.shortcut_action_back)
    ShortcutAction.NavigateForward -> stringResource(R.string.shortcut_action_forward)
    ShortcutAction.NextTab -> stringResource(R.string.shortcut_action_next_tab)
    ShortcutAction.PreviousTab -> stringResource(R.string.shortcut_action_prev_tab)
    ShortcutAction.NewWorkspace -> stringResource(R.string.workspace_new)
    ShortcutAction.NextWorkspace -> stringResource(R.string.shortcut_action_next_workspace)
    ShortcutAction.PreviousWorkspace -> stringResource(R.string.shortcut_action_prev_workspace)
    ShortcutAction.ToggleSplitView -> stringResource(R.string.shortcut_action_split_view)
    ShortcutAction.ToggleCompactMode -> stringResource(R.string.shortcut_action_compact_mode)
    ShortcutAction.OpenBoosts -> stringResource(R.string.shortcut_action_boosts)
    ShortcutAction.OpenBookmarks -> stringResource(R.string.shortcut_action_bookmarks)
    ShortcutAction.OpenHistory -> stringResource(R.string.shortcut_action_history)
    ShortcutAction.OpenSettings -> stringResource(R.string.settings)
}
