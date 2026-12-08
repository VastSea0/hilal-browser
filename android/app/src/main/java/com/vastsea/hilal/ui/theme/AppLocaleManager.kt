package com.vastsea.hilal.ui.theme

import android.app.LocaleManager
import android.content.Context
import android.content.ContextWrapper
import android.content.res.Configuration
import android.content.res.Resources
import android.os.Build
import android.os.LocaleList
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat
import com.vastsea.hilal.data.AppLanguage
import java.util.Locale

private class LocalizedContextWrapper(
    base: Context,
    private val localizedResources: Resources,
) : ContextWrapper(base) {
    override fun getResources(): Resources = localizedResources
}

object AppLocaleManager {

    fun applyLanguage(context: Context, language: AppLanguage) {
        val tag = language.tag
        runCatching {
            val locales = if (tag.isEmpty()) LocaleListCompat.getEmptyLocaleList()
            else LocaleListCompat.forLanguageTags(tag)
            AppCompatDelegate.setApplicationLocales(locales)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            runCatching {
                val manager = context.getSystemService(LocaleManager::class.java)
                manager?.applicationLocales = if (tag.isEmpty()) LocaleList.getEmptyLocaleList()
                else LocaleList.forLanguageTags(tag)
            }
        }
    }

    fun readSystemPerAppLanguage(context: Context): AppLanguage? {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val locales = runCatching {
                context.getSystemService(LocaleManager::class.java)?.applicationLocales
            }.getOrNull() ?: return null
            if (locales.isEmpty) return AppLanguage.System
            return AppLanguage.fromTag(locales[0]?.language)
        }
        val compat = runCatching { AppCompatDelegate.getApplicationLocales() }.getOrNull() ?: return null
        if (compat.isEmpty) return null
        return AppLanguage.fromTag(compat[0]?.language)
    }

    /**
     * Used only inside [android.app.Activity.attachBaseContext] before the Activity attaches.
     * Leaves the base context untouched when following the system language.
     */
    fun wrapBaseContext(base: Context, language: AppLanguage): Context {
        if (language == AppLanguage.System) return base
        val targetLocale = resolveLocale(language)
        Locale.setDefault(targetLocale)
        val config = Configuration(base.resources.configuration)
        config.setLocale(targetLocale)
        config.setLayoutDirection(targetLocale)
        return base.createConfigurationContext(config)
    }

    /**
     * Wraps an Activity or Context for Compose without detaching the Activity from the
     * [ContextWrapper] chain, preserving ActivityResultRegistryOwner, OnBackPressedDispatcherOwner,
     * Window tokens, and GeckoView host compatibility while updating resources live.
     */
    fun localizedContext(base: Context, language: AppLanguage): Context {
        val targetLocale = resolveLocale(language)
        Locale.setDefault(targetLocale)
        val currentLocale = base.resources.configuration.locales.let { list ->
            if (!list.isEmpty) list[0] else null
        }
        if (currentLocale?.language == targetLocale.language &&
            (targetLocale.country.isEmpty() || currentLocale.country == targetLocale.country)
        ) {
            return base
        }
        val config = Configuration(base.resources.configuration)
        config.setLocale(targetLocale)
        config.setLayoutDirection(targetLocale)
        val localizedResources = base.createConfigurationContext(config).resources
        return LocalizedContextWrapper(base, localizedResources)
    }

    fun resolveLocale(language: AppLanguage): Locale {
        if (language != AppLanguage.System) {
            return Locale.forLanguageTag(language.tag)
        }
        val sysLocales = Resources.getSystem().configuration.locales
        return if (!sysLocales.isEmpty) sysLocales[0] else Locale.getDefault()
    }

    fun geckoLocalesFor(language: AppLanguage): Array<String>? = when (language) {
        AppLanguage.System -> null
        AppLanguage.English -> arrayOf("en-US", "en")
        AppLanguage.Turkish -> arrayOf("tr-TR", "tr", "en-US")
    }
}
