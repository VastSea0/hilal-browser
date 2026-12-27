package com.vastsea.hilal.downloads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class FileNamesTest {
    @Test
    fun `names in a header`() {
        for ((header, name) in mapOf(
            """attachment; filename="Report 2.1.pdf"""" to "Report 2.1.pdf",
            "attachment;filename=report.pdf;size=9" to "report.pdf",
            """inline; filename="a \"good\" name.txt"""" to """a "good" name.txt""",
            """attachment; filename="rates.pdf"; filename*=UTF-8''%e2%82%ac%20rates+taxes.pdf""" to "€ rates+taxes.pdf",
            """attachment; filename*=iso-8859-9'tr'%FEeker.txt; filename="seker.txt"""" to "şeker.txt",
            """attachment; filename*=UTF-8''%zz; filename="plain.txt"""" to "plain.txt",
        )) assertEquals(name, fileNameIn(header))
        assertNull(fileNameIn("attachment"))
        assertNull(fileNameIn("""attachment; filename="""""))
    }

    @Test
    fun `names that are no use as a file name`() {
        assertEquals("_.._etc_passwd", cleanFileName("../../etc/passwd"))
        assertEquals("a _good_ name.txt", cleanFileName("""a "good" name.txt"""))
        assertEquals("picture_gpj.apk", cleanFileName("picture\u202Egpj.apk"))
        assertEquals("download", cleanFileName(" .. "))
    }
}
