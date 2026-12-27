package com.vastsea.hilal.gecko

import com.vastsea.hilal.data.ProtectionLevel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.mozilla.gecko.util.DebugConfig
import java.io.File

class GeckoSetupTest {
    @Test
    fun `Gecko can read the prefs`() {
        // The YAML library of GeckoView works differently on Android.
        val name = System.setProperty("java.runtime.name", "Android Runtime")
        val config = try {
            DebugConfig.fromFile(File("src/main/assets/geckoview-config.yaml"))
        } finally {
            System.setProperty("java.runtime.name", name)
        }
        @Suppress("UNCHECKED_CAST")
        val prefs = DebugConfig::class.java.getDeclaredField("prefs").apply { isAccessible = true }.get(config) as Map<String, Any>
        assertEquals(false, prefs["datareporting.policy.dataSubmissionEnabled"])
        assertEquals("", prefs["breakpad.reportURL"])
        assertEquals(0, prefs["network.http.speculative-parallel-limit"])
        // What a level sets has to be free again on the others.
        assertTrue(prefs.keys.none { it in prefsOf(ProtectionLevel.Maximum) })
    }

    @Test
    fun `each level adds to the one before`() {
        val (balanced, strict, maximum) = ProtectionLevel.entries.map(::prefsOf)
        assertTrue(balanced.isEmpty())
        assertEquals(strict, maximum.filterKeys { it in strict })
        assertEquals(true, maximum["privacy.resistFingerprinting"])
    }
}
