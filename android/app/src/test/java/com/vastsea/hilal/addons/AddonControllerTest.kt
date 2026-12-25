package com.vastsea.hilal.addons

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.zip.ZipFile

class AddonControllerTest {
    @Test
    fun `versions are compared by number`() {
        assertTrue(isOlder("1.9.0", than = "1.78.0"))
        assertTrue(isOlder("1.78", than = "1.78.0.1"))
        assertFalse(isOlder("1.78.0", than = "1.78"))
        assertFalse(isOlder("2.0b1", than = "1.99"))
    }

    @Test
    fun `the app names the version of uBlock Origin that it brings`() {
        val manifest = ZipFile("src/main/assets/extensions/uBlock0@raymondhill.net.xpi").use {
            it.getInputStream(it.getEntry("manifest.json")).reader().readText()
        }
        assertEquals(AddonController.UBLOCK_VERSION, JSONObject(manifest).getString("version"))
    }
}
