package com.vastsea.hilal.browser

import java.time.DateTimeException
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException
import org.mozilla.geckoview.GeckoSession.PromptDelegate.DateTimePrompt.Type

// How the date and time fields of a page write their values, by the Type of the field.

internal fun dateIn(text: String, type: Int): LocalDate? = try {
    when (type) {
        Type.MONTH -> LocalDate.parse("$text-01")
        Type.WEEK -> LocalDate.parse("$text-1", DateTimeFormatter.ISO_WEEK_DATE)
        else -> LocalDate.parse(text.substringBefore('T'))
    }
} catch (_: DateTimeParseException) {
    null
}

internal fun timeIn(text: String): LocalTime? = try {
    LocalTime.parse(text.substringAfter('T'))
} catch (_: DateTimeException) {
    null
}

internal fun dateText(type: Int, date: LocalDate, time: LocalTime): String = when (type) {
    Type.MONTH -> "$date".substringBeforeLast('-')
    Type.WEEK -> date.format(DateTimeFormatter.ISO_WEEK_DATE).substringBeforeLast('-')
    Type.TIME -> "$time"
    Type.DATETIME_LOCAL -> "${date}T$time"
    else -> "$date"
}
