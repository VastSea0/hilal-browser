package com.vastsea.hilal.ui.library

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.DeleteSweep
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.data.HistoryDao
import com.vastsea.hilal.data.HistoryEntry
import com.vastsea.hilal.ui.Target
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.Question
import com.vastsea.hilal.ui.components.RadioLine
import com.vastsea.hilal.ui.components.SearchField
import com.vastsea.hilal.ui.components.emptyText
import com.vastsea.hilal.ui.components.group
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.FormatStyle
import kotlinx.coroutines.launch

@Composable
fun HistoryScreen(history: HistoryDao, onBack: () -> Unit, onOpen: (String, Target) -> Unit) {
    val scope = rememberCoroutineScope()
    var text by rememberSaveable { mutableStateOf("") }
    var isClearing by remember { mutableStateOf(false) }
    val recent by remember { history.recent() }.collectAsState(null)
    val found by produceState<List<HistoryEntry>?>(null, text, recent) {
        value = if (text.isBlank()) null else history.search(text.trim(), limit = 200)
    }
    val entries = if (text.isBlank()) recent else found
    val dateFormat = DateTimeFormatter.ofLocalizedDate(FormatStyle.FULL).withLocale(LocalConfiguration.current.locales[0])
    val today = LocalDate.now()
    val names = mapOf(today to stringResource(R.string.today), today.minusDays(1) to stringResource(R.string.yesterday))

    ListScreen(
        title = stringResource(R.string.history),
        onBack = onBack,
        actions = {
            IconButton({ isClearing = true }, enabled = !recent.isNullOrEmpty()) {
                Icon(Icons.Outlined.DeleteSweep, stringResource(R.string.history_clear))
            }
        },
    ) {
        item { SearchField(text, stringResource(R.string.history_search), Modifier.padding(bottom = 8.dp)) { text = it } }
        val groups = when {
            entries == null -> emptyMap()
            text.isNotBlank() -> mapOf(null to entries)
            else -> entries.groupBy { dayOf(it.lastVisited) }
        }
        for ((day, visits) in groups) {
            group(day?.let { names[it] ?: it.format(dateFormat) }, visits, { it.id }) { entry, shapes ->
                PageRow(entry.title, entry.url, shapes, onOpen = { onOpen(entry.url, it) }) {
                    Item(stringResource(R.string.delete), Icons.Outlined.Delete) { scope.launch { history.delete(entry.id) } }
                }
            }
        }
        if (entries?.isEmpty() == true) {
            emptyText { stringResource(if (text.isBlank()) R.string.history_empty else R.string.nothing_found) }
        }
    }

    if (isClearing) ClearQuestion { since ->
        isClearing = false
        if (since != null) scope.launch { history.deleteSince(since) }
    }
}

private fun dayOf(time: Long): LocalDate = Instant.ofEpochMilli(time).atZone(ZoneId.systemDefault()).toLocalDate()

private enum class Period(val label: Int) {
    Hour(R.string.history_clear_hour),
    Today(R.string.history_clear_today),
    All(R.string.history_clear_all);

    val start: Long
        get() = when (this) {
            Hour -> Instant.now().minusSeconds(3600).toEpochMilli()
            Today -> LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            All -> 0
        }
}

/** Asks from when on the history is deleted. */
@Composable
private fun ClearQuestion(onAnswer: (since: Long?) -> Unit) {
    var period by remember { mutableStateOf(Period.Hour) }
    Question(
        title = stringResource(R.string.history_clear),
        action = stringResource(R.string.delete),
        isDestructive = true,
        onAnswer = { onAnswer(if (it) period.start else null) },
    ) { for (option in Period.entries) RadioLine(stringResource(option.label), option == period) { period = option } }
}
