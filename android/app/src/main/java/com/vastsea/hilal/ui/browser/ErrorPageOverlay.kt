package com.vastsea.hilal.ui.browser

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Dns
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.GppBad
import androidx.compose.material.icons.outlined.Https
import androidx.compose.material.icons.outlined.LinkOff
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.TimerOff
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.R
import com.vastsea.hilal.browser.ErrorKind
import com.vastsea.hilal.browser.PageLoadError
import com.vastsea.hilal.search.InputResolver
import com.vastsea.hilal.ui.glass.GlassAmbientCanvas
import com.vastsea.hilal.ui.glass.glassContentColor
import com.vastsea.hilal.ui.glass.isLiquidGlassActive
import com.vastsea.hilal.ui.glass.liquidGlassRim

@Composable
fun ErrorPageOverlay(
    error: PageLoadError,
    canGoBack: Boolean,
    bottomPadding: Dp,
    onRetry: () -> Unit,
    onGoBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val glass = isLiquidGlassActive()
    val hostOrUrl = InputResolver.host(error.url).ifBlank { error.url }

    val (icon, titleRes, bodyRes) = when (error.kind) {
        ErrorKind.Offline -> Triple(Icons.Outlined.CloudOff, R.string.error_offline_title, R.string.error_offline_body)
        ErrorKind.DnsNotFound -> Triple(Icons.Outlined.Dns, R.string.error_dns_title, R.string.error_dns_body)
        ErrorKind.ConnectionTimeout -> Triple(Icons.Outlined.TimerOff, R.string.error_timeout_title, R.string.error_timeout_body)
        ErrorKind.ConnectionRefused -> Triple(Icons.Outlined.LinkOff, R.string.error_refused_title, R.string.error_refused_body)
        ErrorKind.SslSecurity -> Triple(Icons.Outlined.GppBad, R.string.error_ssl_title, R.string.error_ssl_body)
        ErrorKind.HttpsOnly -> Triple(Icons.Outlined.Https, R.string.error_https_only_title, R.string.error_https_only_body)
        ErrorKind.MalformedUrl -> Triple(Icons.Outlined.ErrorOutline, R.string.error_malformed_title, R.string.error_malformed_body)
        ErrorKind.Generic -> Triple(Icons.Outlined.ErrorOutline, R.string.error_generic_title, R.string.error_generic_body)
    }

    val badgeShape = when (error.kind) {
        ErrorKind.SslSecurity, ErrorKind.HttpsOnly -> MaterialShapes.Sunny.toShape()
        ErrorKind.Offline -> MaterialShapes.Ghostish.toShape()
        else -> MaterialShapes.Cookie9Sided.toShape()
    }
    val isSecurityAlert = error.kind == ErrorKind.SslSecurity || error.kind == ErrorKind.HttpsOnly
    val badgeBg = if (isSecurityAlert) MaterialTheme.colorScheme.errorContainer else MaterialTheme.colorScheme.primaryContainer
    val badgeFg = if (isSecurityAlert) MaterialTheme.colorScheme.onErrorContainer else MaterialTheme.colorScheme.onPrimaryContainer
    val fgColor = if (glass) glassContentColor() else MaterialTheme.colorScheme.onSurface
    val subColor = if (glass) glassContentColor().copy(alpha = 0.75f) else MaterialTheme.colorScheme.onSurfaceVariant

    Box(modifier = modifier.fillMaxSize()) {
        if (glass) {
            GlassAmbientCanvas(
                accentColor = if (isSecurityAlert) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                secondaryColor = MaterialTheme.colorScheme.tertiary,
            )
        } else {
            Surface(color = MaterialTheme.colorScheme.surface, modifier = Modifier.fillMaxSize()) {}
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 28.dp)
                .padding(bottom = bottomPadding),
        ) {
            Surface(
                shape = badgeShape,
                color = badgeBg,
                modifier = Modifier
                    .size(88.dp)
                    .liquidGlassRim(badgeShape),
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = badgeFg,
                        modifier = Modifier.size(40.dp),
                    )
                }
            }
            Spacer(Modifier.height(22.dp))
            Text(
                text = stringResource(titleRes),
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                color = fgColor,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = stringResource(bodyRes, hostOrUrl),
                style = MaterialTheme.typography.bodyLarge,
                color = subColor,
                textAlign = TextAlign.Center,
                modifier = Modifier.widthIn(max = 420.dp),
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = "ERR_${error.kind.name.uppercase()} (0x${error.rawCode.toString(16)})",
                style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                color = subColor.copy(alpha = 0.7f),
            )
            Spacer(Modifier.height(26.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                if (canGoBack) {
                    FilledTonalButton(onClick = onGoBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(stringResource(R.string.error_go_back))
                    }
                }
                Button(onClick = onRetry) {
                    Icon(Icons.Outlined.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(R.string.error_try_again))
                }
            }
        }
    }
}
