package com.vastsea.hilal.live

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.security.KeyPairGenerator
import java.security.Signature
import java.security.SignatureException
import java.security.spec.ECGenParameterSpec
import java.util.Base64

class LiveUpdatesTest {
    private val base64 = Base64.getEncoder()

    @Test
    fun `only what is signed is used`() {
        val keys = KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec("secp256r1")) }.generateKeyPair()
        val publicKey = base64.encodeToString(keys.public.encoded)
        val signature = Signature.getInstance("SHA256withECDSA").run {
            initSign(keys.private)
            update("moon".toByteArray())
            base64.encodeToString(sign())
        }
        fun envelope(payload: String) =
            JSONObject().put("payload", base64.encodeToString(payload.toByteArray())).put("signature", signature).toString()

        assertEquals("moon", openEnvelope(envelope("moon"), publicKey))
        assertThrows(SignatureException::class.java) { openEnvelope(envelope("sun"), publicKey) }
        assertThrows(SignatureException::class.java) { openEnvelope(envelope("moon"), LiveUpdates.PUBLIC_KEY) }
    }

    @Test
    fun `parts for other versions are left out`() {
        val content = parseContent(
            JSONObject(
                """{
                "format": 1, "serial": 7,
                "flags": {"workspaces": true, "old": {"value": true, "maxVersionCode": 100}, "new": {"value": false, "minVersionCode": 100}},
                "notices": [
                    {"id": "1", "title": {"en": "Hello", "tr": "Merhaba"}, "url": "https://a.org/"},
                    {"id": "2", "title": "Later", "minVersionCode": 300}
                ],
                "siteFixes": [{"id": "a", "matches": ["*://a.org/*"], "css": "p { margin: 0 }"}],
                "searchEngines": [{"name": "A", "searchUrl": "https://a.org/?q=%s"}, {"name": "B", "searchUrl": "https://b.org/"}],
                "bangs": [{"trigger": "!A", "url": "https://a.org/?q=%s"}],
                "latestApk": {"versionCode": 200, "versionName": "2.0", "url": "https://a.org/a.apk"}
                }""",
            ),
            versionCode = 200,
        )
        assertEquals(7, content.serial)
        assertEquals(mapOf("workspaces" to true, "new" to false), content.flags)
        assertEquals(Notice("1", mapOf("en" to "Hello", "tr" to "Merhaba"), mapOf("en" to ""), "https://a.org/"), content.notices.single())
        assertEquals("document_idle", content.siteFixes.single().runAt)
        assertEquals("A", content.engines.single().name)
        assertEquals(listOf("a"), content.bangs.single().triggers)
        assertEquals(null, content.newerApp)
    }
}
