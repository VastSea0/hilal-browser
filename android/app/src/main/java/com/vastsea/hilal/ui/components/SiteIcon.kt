package com.vastsea.hilal.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.vastsea.hilal.search.siteOf

/** The first letter of a site, on a color that is always the same for that site. */
@Composable
fun SiteIcon(host: String, size: Dp = 40.dp, shape: Shape = MaterialShapes.Cookie6Sided.toShape()) {
    val colors = MaterialTheme.colorScheme
    val site = siteOf(host)
    val (background, ink) = when (site.hashCode().mod(3)) {
        0 -> colors.primaryContainer to colors.onPrimaryContainer
        1 -> colors.secondaryContainer to colors.onSecondaryContainer
        else -> colors.tertiaryContainer to colors.onTertiaryContainer
    }
    Box(Modifier.size(size).background(background, shape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            site.firstOrNull { it.isLetterOrDigit() }?.uppercase() ?: "•",
            style = MaterialTheme.typography.titleLarge,
            color = ink,
        )
    }
}
