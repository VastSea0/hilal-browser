package com.vastsea.hilal.browser

import android.view.KeyEvent
import androidx.compose.runtime.Immutable

enum class ShortcutAction(val id: String, val defaultCombo: KeyCombo) {
    NewTab("new_tab", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_T)),
    CloseTab("close_tab", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_W)),
    FocusAddressBar("focus_address_bar", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_L)),
    NewPrivateTab("new_private_tab", KeyCombo(ctrl = true, shift = true, keyCode = KeyEvent.KEYCODE_P)),
    UndoCloseTab("undo_close_tab", KeyCombo(ctrl = true, shift = true, keyCode = KeyEvent.KEYCODE_T)),
    NewWorkspace("new_workspace", KeyCombo(ctrl = true, alt = true, keyCode = KeyEvent.KEYCODE_W)),
    NextWorkspace("next_workspace", KeyCombo(ctrl = true, alt = true, keyCode = KeyEvent.KEYCODE_RIGHT_BRACKET)),
    PreviousWorkspace("prev_workspace", KeyCombo(ctrl = true, alt = true, keyCode = KeyEvent.KEYCODE_LEFT_BRACKET)),
    ToggleCompactMode("toggle_compact_mode", KeyCombo(ctrl = true, alt = true, keyCode = KeyEvent.KEYCODE_M)),
    ToggleSplitView("toggle_split_view", KeyCombo(ctrl = true, alt = true, keyCode = KeyEvent.KEYCODE_S)),
    OpenBoosts("open_boosts", KeyCombo(ctrl = true, shift = true, keyCode = KeyEvent.KEYCODE_B)),
    ReloadPage("reload_page", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_R)),
    FindInPage("find_in_page", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_F)),
    NavigateBack("navigate_back", KeyCombo(alt = true, keyCode = KeyEvent.KEYCODE_DPAD_LEFT)),
    NavigateForward("navigate_forward", KeyCombo(alt = true, keyCode = KeyEvent.KEYCODE_DPAD_RIGHT)),
    NextTab("next_tab", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_TAB)),
    PreviousTab("prev_tab", KeyCombo(ctrl = true, shift = true, keyCode = KeyEvent.KEYCODE_TAB)),
    OpenBookmarks("open_bookmarks", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_B)),
    OpenHistory("open_history", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_H)),
    OpenSettings("open_settings", KeyCombo(ctrl = true, keyCode = KeyEvent.KEYCODE_COMMA)),
}

@Immutable
data class KeyCombo(
    val ctrl: Boolean = false,
    val alt: Boolean = false,
    val shift: Boolean = false,
    val keyCode: Int,
) {
    fun format(): String {
        val parts = ArrayList<String>(4)
        if (ctrl) parts.add("Ctrl")
        if (alt) parts.add("Alt")
        if (shift) parts.add("Shift")
        parts.add(keyLabel(keyCode))
        return parts.joinToString("+")
    }

    fun serialize(): String = "${if (ctrl) 1 else 0}:${if (alt) 1 else 0}:${if (shift) 1 else 0}:$keyCode"

    companion object {
        private val MODIFIER_KEYS = setOf(
            KeyEvent.KEYCODE_CTRL_LEFT,
            KeyEvent.KEYCODE_CTRL_RIGHT,
            KeyEvent.KEYCODE_ALT_LEFT,
            KeyEvent.KEYCODE_ALT_RIGHT,
            KeyEvent.KEYCODE_SHIFT_LEFT,
            KeyEvent.KEYCODE_SHIFT_RIGHT,
            KeyEvent.KEYCODE_META_LEFT,
            KeyEvent.KEYCODE_META_RIGHT,
        )

        fun fromKeyEvent(event: KeyEvent): KeyCombo? {
            if (event.keyCode in MODIFIER_KEYS || event.keyCode == KeyEvent.KEYCODE_UNKNOWN) return null
            val ctrl = event.isCtrlPressed || event.isMetaPressed
            val alt = event.isAltPressed
            val shift = event.isShiftPressed
            val isFunctionKey = event.keyCode in KeyEvent.KEYCODE_F1..KeyEvent.KEYCODE_F12
            if (!ctrl && !alt && !isFunctionKey) return null
            return KeyCombo(ctrl = ctrl, alt = alt, shift = shift, keyCode = event.keyCode)
        }

        fun deserialize(raw: String?): KeyCombo? {
            if (raw.isNullOrBlank()) return null
            val parts = raw.trim().split(':')
            if (parts.size != 4) return null
            val code = parts[3].toIntOrNull()?.takeIf { it > 0 } ?: return null
            val ctrl = parts[0] == "1"
            val alt = parts[1] == "1"
            val shift = parts[2] == "1"
            val isFn = code in KeyEvent.KEYCODE_F1..KeyEvent.KEYCODE_F12
            if (!ctrl && !alt && !isFn) return null
            return KeyCombo(ctrl = ctrl, alt = alt, shift = shift, keyCode = code)
        }

        fun keyLabel(keyCode: Int): String = when (keyCode) {
            in KeyEvent.KEYCODE_A..KeyEvent.KEYCODE_Z ->
                ('A' + (keyCode - KeyEvent.KEYCODE_A)).toString()
            in KeyEvent.KEYCODE_0..KeyEvent.KEYCODE_9 ->
                ('0' + (keyCode - KeyEvent.KEYCODE_0)).toString()
            in KeyEvent.KEYCODE_F1..KeyEvent.KEYCODE_F12 ->
                "F${keyCode - KeyEvent.KEYCODE_F1 + 1}"
            KeyEvent.KEYCODE_LEFT_BRACKET -> "["
            KeyEvent.KEYCODE_RIGHT_BRACKET -> "]"
            KeyEvent.KEYCODE_COMMA -> ","
            KeyEvent.KEYCODE_PERIOD -> "."
            KeyEvent.KEYCODE_SLASH -> "/"
            KeyEvent.KEYCODE_BACKSLASH -> "\\"
            KeyEvent.KEYCODE_MINUS -> "-"
            KeyEvent.KEYCODE_EQUALS -> "="
            KeyEvent.KEYCODE_SEMICOLON -> ";"
            KeyEvent.KEYCODE_APOSTROPHE -> "'"
            KeyEvent.KEYCODE_GRAVE -> "`"
            KeyEvent.KEYCODE_TAB -> "Tab"
            KeyEvent.KEYCODE_SPACE -> "Space"
            KeyEvent.KEYCODE_ENTER -> "Enter"
            KeyEvent.KEYCODE_DEL -> "Backspace"
            KeyEvent.KEYCODE_FORWARD_DEL -> "Delete"
            KeyEvent.KEYCODE_DPAD_LEFT -> "Left"
            KeyEvent.KEYCODE_DPAD_RIGHT -> "Right"
            KeyEvent.KEYCODE_DPAD_UP -> "Up"
            KeyEvent.KEYCODE_DPAD_DOWN -> "Down"
            else -> KeyEvent.keyCodeToString(keyCode).removePrefix("KEYCODE_")
        }
    }
}

object KeyboardShortcuts {
    fun effectiveCombo(action: ShortcutAction, overrides: Map<String, String>): KeyCombo =
        KeyCombo.deserialize(overrides[action.id]) ?: action.defaultCombo

    fun resolveAction(event: KeyEvent, overrides: Map<String, String>): ShortcutAction? {
        if (event.action != KeyEvent.ACTION_DOWN || event.repeatCount > 0) return null
        val pressed = KeyCombo.fromKeyEvent(event) ?: return null
        return ShortcutAction.entries.firstOrNull { action ->
            effectiveCombo(action, overrides) == pressed
        }
    }

    fun encodeOverrides(overrides: Map<String, String>): String =
        overrides.entries
            .filter { (k, v) -> k.isNotBlank() && KeyCombo.deserialize(v) != null }
            .joinToString("\n") { (k, v) -> "$k=$v" }

    fun decodeOverrides(raw: String?): Map<String, String> {
        if (raw.isNullOrBlank()) return emptyMap()
        val map = LinkedHashMap<String, String>()
        for (line in raw.lineSequence()) {
            val idx = line.indexOf('=')
            if (idx <= 0) continue
            val id = line.substring(0, idx).trim()
            val comboRaw = line.substring(idx + 1).trim()
            if (ShortcutAction.entries.any { it.id == id } && KeyCombo.deserialize(comboRaw) != null) {
                map[id] = comboRaw
            }
        }
        return map
    }
}
