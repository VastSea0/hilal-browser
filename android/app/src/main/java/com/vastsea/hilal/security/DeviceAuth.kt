package com.vastsea.hilal.security

import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.os.Build
import android.os.CancellationSignal

/**
 * Platform biometric / device-credential authenticator that works directly with
 * ComponentActivity without requiring FragmentActivity.
 */
object DeviceAuth {

    fun isDeviceSecure(context: Context): Boolean {
        val keyguard = context.getSystemService(KeyguardManager::class.java)
        return keyguard?.isDeviceSecure == true
    }

    /**
     * Launches biometric/PIN authentication on Android 9+ directly via [BiometricPrompt],
     * or returns a fallback [Intent] for Android 8.0-8.1 (`createConfirmDeviceCredentialIntent`).
     */
    fun authenticate(
        context: Context,
        title: String,
        subtitle: String,
        cancelLabel: String,
        onResult: (Boolean) -> Unit,
        onLegacyIntentRequired: (Intent) -> Unit,
    ): CancellationSignal? {
        if (!isDeviceSecure(context)) {
            onResult(false)
            return null
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val signal = CancellationSignal()
            val builder = BiometricPrompt.Builder(context)
                .setTitle(title)
                .setSubtitle(subtitle)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                builder.setAllowedAuthenticators(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG or
                        BiometricManager.Authenticators.BIOMETRIC_WEAK or
                        BiometricManager.Authenticators.DEVICE_CREDENTIAL,
                )
            } else if (Build.VERSION.SDK_INT == Build.VERSION_CODES.Q) {
                @Suppress("DEPRECATION")
                builder.setDeviceCredentialAllowed(true)
            } else {
                builder.setNegativeButton(cancelLabel, context.mainExecutor) { _, _ ->
                    onResult(false)
                }
            }
            val prompt = builder.build()
            prompt.authenticate(
                signal,
                context.mainExecutor,
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult?) {
                        onResult(true)
                    }

                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence?) {
                        onResult(false)
                    }
                },
            )
            return signal
        }

        val keyguard = context.getSystemService(KeyguardManager::class.java)
        @Suppress("DEPRECATION")
        val legacyIntent = keyguard?.createConfirmDeviceCredentialIntent(title, subtitle)
        if (legacyIntent != null) {
            onLegacyIntentRequired(legacyIntent)
        } else {
            onResult(false)
        }
        return null
    }
}

