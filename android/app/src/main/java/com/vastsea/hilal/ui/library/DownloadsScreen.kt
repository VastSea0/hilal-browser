package com.vastsea.hilal.ui.library

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.text.format.Formatter
import android.widget.Toast
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.data.DownloadEntry
import com.vastsea.hilal.downloads.DownloadController
import com.vastsea.hilal.search.hostOf
import com.vastsea.hilal.ui.components.ListRow
import com.vastsea.hilal.ui.components.ListScreen
import com.vastsea.hilal.ui.components.emptyText
import com.vastsea.hilal.ui.components.group
import kotlinx.coroutines.launch

@Composable
fun DownloadsScreen(controller: DownloadController, onBack: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val downloads by remember { controller.downloads }.collectAsState(null)

    ListScreen(stringResource(R.string.downloads), onBack) {
        group(null, downloads.orEmpty(), { it.id }) { entry, shapes ->
            ListRow(
                entry.fileName,
                Modifier.animateItem(),
                summary = when (entry.status) {
                    DownloadEntry.STATUS_RUNNING -> stringResource(R.string.download_running)
                    DownloadEntry.STATUS_FAILED -> stringResource(R.string.download_failed)
                    else -> listOf(Formatter.formatShortFileSize(context, entry.sizeBytes), hostOf(entry.url)).filter { it.isNotEmpty() }.joinToString(" · ")
                },
                leading = {
                    when (entry.status) {
                        DownloadEntry.STATUS_RUNNING -> LoadingIndicator(Modifier.size(24.dp))
                        DownloadEntry.STATUS_FAILED -> Icon(Icons.Outlined.ErrorOutline, contentDescription = null, tint = MaterialTheme.colorScheme.error)
                        else -> Icon(Icons.Outlined.Description, contentDescription = null)
                    }
                },
                trailing = {
                    IconButton({ scope.launch { controller.delete(entry) } }) { Icon(Icons.Outlined.Delete, stringResource(R.string.delete)) }
                },
                isSingleLine = true,
                shapes = shapes,
                onClick = if (entry.status == DownloadEntry.STATUS_DONE) ({ context.open(entry) }) else null,
            )
        }
        if (downloads?.isEmpty() == true) emptyText { stringResource(R.string.downloads_empty) }
    }
}

private fun Context.open(entry: DownloadEntry) {
    val intent = Intent(Intent.ACTION_VIEW)
        .setDataAndType(Uri.parse(entry.contentUri), entry.mimeType ?: "*/*")
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    try {
        startActivity(intent)
    } catch (_: ActivityNotFoundException) {
        Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show()
    } catch (_: SecurityException) {
        // Android says so if the file was deleted.
        Toast.makeText(this, R.string.download_gone, Toast.LENGTH_SHORT).show()
    }
}
