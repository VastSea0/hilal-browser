package com.vastsea.hilal.browser

import android.view.KeyEvent
import org.junit.Assert.assertEquals
import org.junit.Test

class ShortcutsTest {
    @Test
    fun `no two shortcuts have the same keys`() {
        assertEquals(Shortcut.entries.size, Shortcut.entries.distinctBy { it.default }.size)
    }

    @Test
    fun `keys belong to one shortcut`() {
        val defaults = emptyMap<Shortcut, Keys>()
        val newTab = Shortcut.NewTab.default
        assertEquals(Shortcut.NewTab, defaults.find(newTab))
        assertEquals(null, defaults.find(Keys(KeyEvent.KEYCODE_F12)))

        val moved = defaults.with(Shortcut.Reload, newTab)
        assertEquals(Shortcut.Reload, moved.find(newTab))
        assertEquals(newTab, moved.keysOf(Shortcut.Reload))
        assertEquals(null, moved.keysOf(Shortcut.NewTab))
        assertEquals(null, moved.find(Shortcut.Reload.default))

        assertEquals(defaults, moved.with(Shortcut.NewTab, newTab))
    }

    @Test
    fun `own keys are kept`() {
        val own = mapOf(
            Shortcut.NewTab to Keys(KeyEvent.KEYCODE_N, ctrl = true),
            Shortcut.Reload to Keys(KeyEvent.KEYCODE_F5),
        )
        assertEquals(own, decodeShortcuts(encodeShortcuts(own)))
        assertEquals(mapOf(Shortcut.NewTab to Keys(42, ctrl = true)), decodeShortcuts("new_tab=1:0:0:42\nunknown=1:0:0:42\nfind_in_page=1"))
        assertEquals(emptyMap<Shortcut, Keys>(), decodeShortcuts(""))
    }
}
