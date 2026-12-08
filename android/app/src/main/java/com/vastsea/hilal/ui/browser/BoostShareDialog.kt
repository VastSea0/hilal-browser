package com.vastsea.hilal.ui.browser

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.AppContainer
import com.vastsea.hilal.R
import com.vastsea.hilal.data.BoostShareClient
import com.vastsea.hilal.data.SharedBoostPreview
import com.vastsea.hilal.data.SharedBoostRef

@Composable
fun BoostShareDialog(
    container: AppContainer,
    ref: SharedBoostRef,
    fallbackHost: String?,
    onOpenSite: (String) -> Unit,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    var loading by remember(ref) { mutableStateOf(true) }
    var preview by remember(ref) { mutableStateOf<SharedBoostPreview?>(null) }

    LaunchedEffect(ref) {
        loading = true
        preview = BoostShareClient.resolve(ref, fallbackHost = fallbackHost)
        loading = false
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    Icons.Outlined.AutoFixHigh,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(22.dp),
                )
                Spacer(Modifier.width(10.dp))
                Text(stringResource(R.string.boost_preview_title))
            }
        },
        text = {
            when {
                loading -> {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                    ) {
                        CircularProgressIndicator(modifier = Modifier.size(24.dp), strokeWidth = 2.5.dp)
                        Text(stringResource(R.string.boost_preview_loading))
                    }
                }
                preview == null -> {
                    Text(
                        stringResource(R.string.boost_preview_failed),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                else -> {
                    val resolved = preview!!
                    val swatch = Color(resolved.boost.primaryAccentArgb())
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.surfaceContainerHigh,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(14.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(36.dp)
                                        .background(swatch, CircleShape),
                                )
                                Spacer(Modifier.width(12.dp))
                                Column(Modifier.weight(1f)) {
                                    Text(
                                        text = resolved.boost.name,
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.SemiBold,
                                    )
                                    if (!resolved.author.isNullOrBlank()) {
                                        Text(
                                            text = stringResource(R.string.boost_gallery_author, resolved.author),
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                }
                            }
                        }
                        Text(
                            text = stringResource(R.string.boost_preview_domain, resolved.boost.host),
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Medium,
                        )
                        Text(
                            text = stringResource(R.string.boost_preview_features, summarizeBoostFeatures(resolved.boost)),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        },
        confirmButton = {
            val resolved = preview
            if (!loading && resolved != null) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilledTonalButton(
                        onClick = {
                            container.boosts.upsert(resolved.boost.copy(enabled = true), keepEvenIfEmpty = true)
                            Toast.makeText(context, R.string.boost_imported, Toast.LENGTH_SHORT).show()
                            onDismiss()
                        },
                    ) {
                        Text(stringResource(R.string.boost_gallery_install))
                    }
                    Button(
                        onClick = {
                            container.boosts.upsert(resolved.boost.copy(enabled = true), keepEvenIfEmpty = true)
                            Toast.makeText(context, R.string.boost_imported, Toast.LENGTH_SHORT).show()
                            onDismiss()
                            onOpenSite("https://${resolved.boost.host}")
                        },
                    ) {
                        Text(stringResource(R.string.boost_preview_add_and_open))
                    }
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.cancel))
            }
        },
    )
}
