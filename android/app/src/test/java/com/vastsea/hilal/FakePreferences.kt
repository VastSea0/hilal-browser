package com.vastsea.hilal

import android.content.SharedPreferences

/** Keeps preferences in memory. */
class FakePreferences(private vararg val initial: Pair<String, Any>) : SharedPreferences, SharedPreferences.Editor {
    private val values = mutableMapOf(*initial)

    override fun getAll() = values
    override fun contains(key: String) = key in values
    override fun getString(key: String, default: String?) = values[key] as String? ?: default
    @Suppress("UNCHECKED_CAST")
    override fun getStringSet(key: String, default: MutableSet<String>?) = values[key] as MutableSet<String>? ?: default
    override fun getInt(key: String, default: Int) = values[key] as Int? ?: default
    override fun getLong(key: String, default: Long) = values[key] as Long? ?: default
    override fun getFloat(key: String, default: Float) = values[key] as Float? ?: default
    override fun getBoolean(key: String, default: Boolean) = values[key] as Boolean? ?: default
    override fun registerOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener) = Unit
    override fun unregisterOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener) = Unit

    override fun edit() = this
    override fun putString(key: String, value: String?) = put(key, value)
    override fun putStringSet(key: String, value: MutableSet<String>?) = put(key, value)
    override fun putInt(key: String, value: Int) = put(key, value)
    override fun putLong(key: String, value: Long) = put(key, value)
    override fun putFloat(key: String, value: Float) = put(key, value)
    override fun putBoolean(key: String, value: Boolean) = put(key, value)
    override fun remove(key: String) = put(key, null)
    override fun clear() = this.also { values.clear() }
    override fun commit() = true
    override fun apply() = Unit

    private fun put(key: String, value: Any?): FakePreferences {
        if (value == null) values -= key else values[key] = value
        return this
    }
}
