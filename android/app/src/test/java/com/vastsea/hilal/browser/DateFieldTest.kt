package com.vastsea.hilal.browser

import java.time.LocalDate
import java.time.LocalTime
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.mozilla.geckoview.GeckoSession.PromptDelegate.DateTimePrompt.Type

class DateFieldTest {
    private val date = LocalDate.of(2027, 1, 2)
    private val time = LocalTime.of(9, 5)

    @Test
    fun writesWhatEveryKindOfFieldExpects() {
        assertEquals("2027-01-02", dateText(Type.DATE, date, time))
        assertEquals("2027-01", dateText(Type.MONTH, date, time))
        assertEquals("09:05", dateText(Type.TIME, date, time))
        assertEquals("2027-01-02T09:05", dateText(Type.DATETIME_LOCAL, date, time))
        // The first days of January can belong to the last week of the year before.
        assertEquals("2026-W53", dateText(Type.WEEK, date, time))
    }

    @Test
    fun readsWhatAFieldAlreadyHolds() {
        assertEquals(date, dateIn("2027-01-02", Type.DATE))
        assertEquals(date, dateIn("2027-01-02T09:05", Type.DATETIME_LOCAL))
        assertEquals(LocalDate.of(2027, 1, 1), dateIn("2027-01", Type.MONTH))
        assertEquals(LocalDate.of(2026, 12, 28), dateIn("2026-W53", Type.WEEK))
        assertEquals(time, timeIn("09:05"))
        assertEquals(time, timeIn("2027-01-02T09:05"))
    }

    @Test
    fun aFieldCanBeEmpty() {
        assertNull(dateIn("", Type.DATE))
        assertNull(dateIn("", Type.WEEK))
        assertNull(timeIn(""))
    }
}
