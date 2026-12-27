package com.vastsea.hilal.data

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import kotlin.properties.ReadWriteProperty
import kotlin.reflect.KProperty

/** Values kept in a preferences file. What shows one of them is redrawn when it changes. */
abstract class Preferences(protected val prefs: SharedPreferences) {
    protected fun boolean(key: String, default: Boolean) =
        Preference(prefs.getBoolean(key, default)) { putBoolean(key, it) }

    protected fun float(key: String, default: Float) =
        Preference(prefs.getFloat(key, default)) { putFloat(key, it) }

    protected fun long(key: String, default: Long) =
        Preference(prefs.getLong(key, default)) { putLong(key, it) }

    protected fun string(key: String, default: String) =
        Preference(prefs.getString(key, null) ?: default) { putString(key, it) }

    protected fun strings(key: String) =
        Preference(prefs.getStringSet(key, null)?.toSet().orEmpty()) { putStringSet(key, it) }

    /** Kept as its position, so the choices of [E] must stay in their order. */
    protected fun <E : Enum<E>> choice(key: String, default: E) =
        Preference(default.declaringJavaClass.enumConstants!!.getOrNull(prefs.getInt(key, default.ordinal)) ?: default) {
            putInt(key, it.ordinal)
        }

    /** Kept as text of its own format. */
    protected fun <T> text(key: String, read: (String) -> T, write: (T) -> String) =
        Preference(read(prefs.getString(key, null).orEmpty())) { putString(key, write(it)) }

    /** Not protected, because the Compose compiler then forgets a field that its own code reads. */
    inner class Preference<T> internal constructor(
        initial: T,
        private val save: SharedPreferences.Editor.(T) -> Unit,
    ) : ReadWriteProperty<Any, T> {
        private var current by mutableStateOf(initial)

        override fun getValue(thisRef: Any, property: KProperty<*>) = current

        override fun setValue(thisRef: Any, property: KProperty<*>, value: T) {
            if (value == current) return
            current = value
            prefs.edit().apply { save(value) }.apply()
        }
    }
}
