package com.vastsea.hilal.browser

import android.view.KeyEvent
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class KeyboardShortcutsTest {

    @Test
    fun defaultDesktopAlignedShortcutsFormatAndSerializeCleanly() {
        assertEquals("Ctrl+T", ShortcutAction.NewTab.defaultCombo.format())
        assertEquals("Ctrl+W", ShortcutAction.CloseTab.defaultCombo.format())
        assertEquals("Ctrl+L", ShortcutAction.FocusAddressBar.defaultCombo.format())
        assertEquals("Ctrl+Shift+P", ShortcutAction.NewPrivateTab.defaultCombo.format())
        assertEquals("Ctrl+Alt+W", ShortcutAction.NewWorkspace.defaultCombo.format())
        assertEquals("Ctrl+Alt+]", ShortcutAction.NextWorkspace.defaultCombo.format())
        assertEquals("Ctrl+Alt+M", ShortcutAction.ToggleCompactMode.defaultCombo.format())

        for (action in ShortcutAction.entries) {
            val serialized = action.defaultCombo.serialize()
            assertEquals(action.defaultCombo, KeyCombo.deserialize(serialized))
        }
    }

    @Test
    fun customShortcutOverridesRoundTripAndIgnoreMalformedEntries() {
        val customCombo = KeyCombo(ctrl = true, shift = true, keyCode = KeyEvent.KEYCODE_K)
        val overrides = mapOf(
            ShortcutAction.FocusAddressBar.id to customCombo.serialize(),
            "unknown_action" to customCombo.serialize(),
            ShortcutAction.NewTab.id to "0:0:0:${KeyEvent.KEYCODE_A}", // unmodified letter rejected
        )
        val encoded = KeyboardShortcuts.encodeOverrides(overrides)
        val decoded = KeyboardShortcuts.decodeOverrides(encoded + "\ninvalid_line")

        assertEquals(1, decoded.size)
        assertEquals(customCombo, KeyboardShortcuts.effectiveCombo(ShortcutAction.FocusAddressBar, decoded))
        assertEquals(ShortcutAction.NewTab.defaultCombo, KeyboardShortcuts.effectiveCombo(ShortcutAction.NewTab, decoded))
        assertNull(KeyCombo.deserialize("0:0:0:${KeyEvent.KEYCODE_Z}"))
        assertEquals(KeyCombo(keyCode = KeyEvent.KEYCODE_F5), KeyCombo.deserialize("0:0:0:${KeyEvent.KEYCODE_F5}"))
    }
}
