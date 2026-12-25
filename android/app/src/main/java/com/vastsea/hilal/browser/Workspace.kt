package com.vastsea.hilal.browser

import androidx.compose.runtime.Immutable
import java.util.UUID

// The names of colors and icons are kept in tabs.json.

enum class WorkspaceColor(val argb: Long) {
    Blue(0xFF4C8DF6),
    Turquoise(0xFF26B5B0),
    Green(0xFF4CAF50),
    Yellow(0xFFE0B000),
    Orange(0xFFF57C00),
    Red(0xFFE5484D),
    Pink(0xFFE0569B),
    Purple(0xFF8E6CEF),
}

enum class WorkspaceIcon { Circle, Home, Work, School, Shopping, Code, Travel, Games, Heart, Star }

/** A group of tabs. An isolated one has its own cookies, logins and site data. */
@Immutable
data class Workspace(
    val name: String,
    val icon: WorkspaceIcon = WorkspaceIcon.Circle,
    val color: WorkspaceColor = WorkspaceColor.Blue,
    val isolated: Boolean = false,
    val id: String = UUID.randomUUID().toString(),
) {
    /** The name of its cookie jar; null for the one that all others share. */
    val contextId: String? get() = if (isolated && id != DEFAULT_ID) "hilal-ws-$id" else null

    companion object {
        /** The workspace that cannot be deleted. */
        const val DEFAULT_ID = "default"
    }
}

/** Tabs of a workspace under one name. */
@Immutable
data class TabFolder(
    val name: String,
    val color: WorkspaceColor,
    val workspaceId: String,
    val collapsed: Boolean = false,
    override val id: String = UUID.randomUUID().toString(),
) : TabRow
