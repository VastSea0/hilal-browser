package com.vastsea.hilal.browser

import android.net.Uri
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoSession.ContentDelegate.ContextElement
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PromptDelegate.BasePrompt
import org.mozilla.geckoview.GeckoSession.PromptDelegate.PromptResponse

/**
 * Something that the page in [tab] asks the user. It waits in [TabStore.requests] until it is
 * answered; [dismiss] is what closing the question means.
 */
sealed class PageRequest(val tab: Tab) {
    abstract fun dismiss()

    /** A dialog of the page, a login, a choice from a list or a file to upload. */
    class Prompt(tab: Tab, val prompt: BasePrompt, private val result: GeckoResult<PromptResponse>) : PageRequest(tab) {
        fun answer(response: PromptResponse) = result.complete(response)
        override fun dismiss() = answer(prompt.dismiss())
    }

    /** [kind] is one of the PERMISSION constants of [PermissionDelegate]. */
    class Permission(tab: Tab, val host: String, val kind: Int, private val answer: (Boolean) -> Unit) : PageRequest(tab) {
        fun allow() = answer(true)
        override fun dismiss() = answer(false)
    }

    class Media(
        tab: Tab,
        val host: String,
        val camera: PermissionDelegate.MediaSource?,
        val microphone: PermissionDelegate.MediaSource?,
        private val callback: PermissionDelegate.MediaCallback,
    ) : PageRequest(tab) {
        fun allow() = callback.grant(camera, microphone)
        override fun dismiss() = callback.reject()
    }

    /** What Android has to allow before Gecko can, such as the camera. */
    class SystemPermissions(
        tab: Tab,
        val permissions: List<String>,
        private val callback: PermissionDelegate.Callback,
    ) : PageRequest(tab) {
        fun allow() = callback.grant()
        override fun dismiss() = callback.reject()
    }

    /** A link that belongs to another app, such as "mailto:". */
    class OpenApp(tab: Tab, val uri: Uri) : PageRequest(tab) {
        override fun dismiss() = Unit
    }

    /** The menu of a link or a picture that was held. */
    class Menu(tab: Tab, val element: ContextElement) : PageRequest(tab) {
        override fun dismiss() = Unit
    }
}
