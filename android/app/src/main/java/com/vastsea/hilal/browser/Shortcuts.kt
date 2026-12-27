package com.vastsea.hilal.browser

import android.view.KeyCharacterMap
import android.view.KeyEvent
import androidx.compose.runtime.Immutable

/** What keys of a hardware keyboard can do. The settings keep the ids. */
enum class Shortcut(val id: String, val default: Keys) {
    NewTab("new_tab", Keys(KeyEvent.KEYCODE_T, ctrl = true)),
    CloseTab("close_tab", Keys(KeyEvent.KEYCODE_W, ctrl = true)),
    UndoCloseTab("undo_close_tab", Keys(KeyEvent.KEYCODE_T, ctrl = true, shift = true)),
    NewPrivateTab("new_private_tab", Keys(KeyEvent.KEYCODE_P, ctrl = true, shift = true)),
    NextTab("next_tab", Keys(KeyEvent.KEYCODE_TAB, ctrl = true)),
    PreviousTab("prev_tab", Keys(KeyEvent.KEYCODE_TAB, ctrl = true, shift = true)),
    AddressBar("focus_address_bar", Keys(KeyEvent.KEYCODE_L, ctrl = true)),
    Back("navigate_back", Keys(KeyEvent.KEYCODE_DPAD_LEFT, alt = true)),
    Forward("navigate_forward", Keys(KeyEvent.KEYCODE_DPAD_RIGHT, alt = true)),
    Reload("reload_page", Keys(KeyEvent.KEYCODE_R, ctrl = true)),
    Find("find_in_page", Keys(KeyEvent.KEYCODE_F, ctrl = true)),
    NewWorkspace("new_workspace", Keys(KeyEvent.KEYCODE_W, ctrl = true, alt = true)),
    NextWorkspace("next_workspace", Keys(KeyEvent.KEYCODE_PAGE_DOWN, ctrl = true, alt = true)),
    PreviousWorkspace("prev_workspace", Keys(KeyEvent.KEYCODE_PAGE_UP, ctrl = true, alt = true)),
    CompactMode("toggle_compact_mode", Keys(KeyEvent.KEYCODE_M, ctrl = true, alt = true)),
    SplitView("toggle_split_view", Keys(KeyEvent.KEYCODE_S, ctrl = true, alt = true)),
    Boosts("open_boosts", Keys(KeyEvent.KEYCODE_B, ctrl = true, shift = true)),
    Bookmarks("open_bookmarks", Keys(KeyEvent.KEYCODE_B, ctrl = true)),
    History("open_history", Keys(KeyEvent.KEYCODE_H, ctrl = true)),
    Settings("open_settings", Keys(KeyEvent.KEYCODE_COMMA, ctrl = true)),
}

/** Keys that are pressed together. */
@Immutable
data class Keys(val code: Int, val ctrl: Boolean = false, val alt: Boolean = false, val shift: Boolean = false) {
    val label: String
        get() = listOfNotNull("Ctrl".takeIf { ctrl }, "Alt".takeIf { alt }, "Shift".takeIf { shift }, keyLabel(code)).joinToString("+")

    /** People need all other keys for typing. */
    val canBeShortcut: Boolean
        get() = (ctrl || alt || code in KeyEvent.KEYCODE_F1..KeyEvent.KEYCODE_F12) && !KeyEvent.isModifierKey(code)
}

private fun keyLabel(code: Int): String = when (code) {
    KeyEvent.KEYCODE_DPAD_LEFT -> "←"
    KeyEvent.KEYCODE_DPAD_RIGHT -> "→"
    KeyEvent.KEYCODE_DPAD_UP -> "↑"
    KeyEvent.KEYCODE_DPAD_DOWN -> "↓"
    else -> KeyCharacterMap.load(KeyCharacterMap.VIRTUAL_KEYBOARD).getDisplayLabel(code)
        .takeIf { it.isLetterOrDigit() || it in "[],./\\-=;'`" }?.toString()
        ?: KeyEvent.keyCodeToString(code).removePrefix("KEYCODE_").lowercase().split('_').joinToString(" ") { it.replaceFirstChar(Char::uppercase) }
}

// The settings keep only the shortcuts that the user has changed.

/** What [keys] do. The user's choice goes before a default with the same keys. */
fun Map<Shortcut, Keys>.find(keys: Keys): Shortcut? =
    entries.find { it.value == keys }?.key ?: Shortcut.entries.find { it !in this && it.default == keys }

/** Null if the user gave the keys of [shortcut] to another one. */
fun Map<Shortcut, Keys>.keysOf(shortcut: Shortcut): Keys? =
    this[shortcut] ?: shortcut.default.takeIf { it !in values }

fun Map<Shortcut, Keys>.with(shortcut: Shortcut, keys: Keys): Map<Shortcut, Keys> {
    val others = filter { it.key != shortcut && it.value != keys }
    return if (keys == shortcut.default) others else others + (shortcut to keys)
}

/** Lines such as "new_tab=1:0:0:48": Ctrl, Alt, Shift and the key. */
fun encodeShortcuts(shortcuts: Map<Shortcut, Keys>): String = shortcuts.entries.joinToString("\n") { (shortcut, keys) ->
    val modifiers = listOf(keys.ctrl, keys.alt, keys.shift).joinToString(":") { if (it) "1" else "0" }
    "${shortcut.id}=$modifiers:${keys.code}"
}

fun decodeShortcuts(text: String): Map<Shortcut, Keys> = text.lines().mapNotNull { line ->
    val shortcut = Shortcut.entries.find { it.id == line.substringBefore('=') } ?: return@mapNotNull null
    val fields = line.substringAfter('=').split(':')
    val code = fields.getOrNull(3)?.toIntOrNull() ?: return@mapNotNull null
    shortcut to Keys(code, ctrl = fields[0] == "1", alt = fields[1] == "1", shift = fields[2] == "1")
}.toMap()
