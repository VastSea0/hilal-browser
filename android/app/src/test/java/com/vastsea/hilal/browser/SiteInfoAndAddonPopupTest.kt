package com.vastsea.hilal.browser

import com.vastsea.hilal.data.SettingsRepository
import com.vastsea.hilal.ui.browser.permissionLabelRes
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import org.mozilla.geckoview.GeckoSession.PermissionDelegate

class SiteInfoAndAddonPopupTest {

    @Test
    fun normalizeExceptionHostStripsWwwAndCase() {
        assertEquals("example.com", SettingsRepository.normalizeExceptionHost("  WWW.Example.COM "))
        assertEquals("sub.domain.org", SettingsRepository.normalizeExceptionHost("sub.domain.org"))
        assertNull(SettingsRepository.normalizeExceptionHost("   "))
        assertNull(SettingsRepository.normalizeExceptionHost(null))
    }

    @Test
    fun parseDistinguishedNameExtractsQuotedAndEscapedOrganizationOrCommonName() {
        val letsEncrypt = "CN=E5,O=Let's Encrypt,C=US"
        assertEquals("Let's Encrypt", parseDistinguishedNameField(letsEncrypt, "O"))
        assertEquals("E5", parseDistinguishedNameField(letsEncrypt, "CN"))

        val quotedComma = "CN=example.com, O=\"DigiCert, Inc.\", C=US"
        assertEquals("DigiCert, Inc.", parseDistinguishedNameField(quotedComma, "O"))

        val escapedComma = "CN=Test CA, O=Acme\\, Corp., C=TR"
        assertEquals("Acme, Corp.", parseDistinguishedNameField(escapedComma, "O"))
    }

    @Test
    fun permissionLabelMappingCoversUserFacingPermissions() {
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_GEOLOCATION))
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_DESKTOP_NOTIFICATION))
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_AUTOPLAY_AUDIBLE))
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_PERSISTENT_STORAGE))
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS))
        assertNotNull(permissionLabelRes(PermissionDelegate.PERMISSION_STORAGE_ACCESS))
        assertNull(permissionLabelRes(PermissionDelegate.PERMISSION_AUTOPLAY_INAUDIBLE))
    }
}
