package com.vastsea.hilal.data

import org.json.JSONArray
import org.json.JSONObject

fun JSONArray?.objects(): List<JSONObject> =
    if (this == null) emptyList() else (0 until length()).mapNotNull(::optJSONObject)

fun JSONArray?.strings(): List<String> =
    if (this == null) emptyList() else (0 until length()).map(::getString)
