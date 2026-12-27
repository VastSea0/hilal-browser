package com.vastsea.hilal.ui.theme

import android.app.Activity
import android.app.LocaleManager
import android.content.res.Configuration
import android.os.Build
import android.os.LocaleList
import com.vastsea.hilal.data.Language
import com.vastsea.hilal.data.Settings
import java.util.Locale

// Since Android 13 the system keeps an app's language and shows it in its own settings too. Before
// that the activity has to ask for its texts in another language when it is made.

/** To be called when the activity gets its base context. */
fun Activity.applyLanguage(settings: Settings) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        settings.language = Language.of(getSystemService(LocaleManager::class.java).applicationLocales.toLanguageTags())
    } else if (settings.language != Language.System) {
        applyOverrideConfiguration(
            Configuration().apply {
                setLocale(Locale.forLanguageTag(settings.language.tag))
                // Older versions of Android would take the size of the text from here as well.
                fontScale = 0f
            },
        )
    }
}

fun Activity.setLanguage(settings: Settings, language: Language) {
    settings.language = language
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        getSystemService(LocaleManager::class.java).applicationLocales = LocaleList.forLanguageTags(language.tag)
    } else {
        recreate()
    }
}
