package com.vastsea.hilal.security

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.hardware.biometrics.BiometricManager.Authenticators
import android.hardware.biometrics.BiometricPrompt
import android.os.Build
import android.os.CancellationSignal
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import com.vastsea.hilal.R
import com.vastsea.hilal.hilal
import kotlin.coroutines.resume
import kotlinx.coroutines.CancellableContinuation
import kotlinx.coroutines.suspendCancellableCoroutine

private val Context.keyguard get() = getSystemService(KeyguardManager::class.java)

val Context.hasScreenLock: Boolean get() = keyguard.isDeviceSecure

/** Asks for the fingerprint, the face or the screen lock before private tabs can be seen. */
suspend fun ComponentActivity.unlockPrivateTabs(): Boolean {
    if (!hilal.privateTabsUnlocked && hasScreenLock) {
        hilal.privateTabsUnlocked = suspendCancellableCoroutine {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) askWithPrompt(it) else askWithLockScreen(it)
        }
    }
    return hilal.privateTabsUnlocked || !hasScreenLock
}

private fun ComponentActivity.askWithPrompt(answer: CancellableContinuation<Boolean>) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
    val prompt = BiometricPrompt.Builder(this)
        .setTitle(getString(R.string.unlock_title))
        .setSubtitle(getString(R.string.unlock_body))
        .apply {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK or Authenticators.DEVICE_CREDENTIAL)
            } else {
                @Suppress("DEPRECATION")
                setDeviceCredentialAllowed(true)
            }
        }
        .build()
    val cancel = CancellationSignal()
    answer.invokeOnCancellation { cancel.cancel() }
    prompt.authenticate(cancel, mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
        override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) = answer.resume(true)

        override fun onAuthenticationError(errorCode: Int, message: CharSequence) {
            if (answer.isActive) answer.resume(false)
        }
    })
}

private fun ComponentActivity.askWithLockScreen(answer: CancellableContinuation<Boolean>) {
    val launcher = activityResultRegistry.register("unlock", ActivityResultContracts.StartActivityForResult()) {
        if (answer.isActive) answer.resume(it.resultCode == Activity.RESULT_OK)
    }
    answer.invokeOnCancellation { launcher.unregister() }
    @Suppress("DEPRECATION")
    launcher.launch(keyguard.createConfirmDeviceCredentialIntent(getString(R.string.unlock_title), getString(R.string.unlock_body)))
}
