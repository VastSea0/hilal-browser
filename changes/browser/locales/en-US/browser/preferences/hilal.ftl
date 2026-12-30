# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

### Hilal's part of Settings

## Overview

hilal-settings-overview-title = Overview
    .title = { hilal-settings-overview-title }
hilal-settings-overview =
    .heading = { hilal-settings-overview-title }
hilal-settings-overview-look =
    .label = Look
hilal-settings-overview-privacy =
    .label = Privacy
hilal-settings-overview-level =
    .label = { hilal-welcome-privacy-label }
hilal-settings-overview-more =
    .label = More
hilal-settings-overview-workspaces =
    .label = { hilal-settings-workspaces-title }
hilal-settings-overview-import =
    .label = Import from another browser

## Appearance

hilal-settings-theme-mode =
    .label = Theme
# While a theme from addons.mozilla.org is on
hilal-settings-theme-mode-installed =
    .label = Theme
    .description = Hilal wears a theme that you installed.
hilal-settings-theme-mode-system =
    .label = { hilal-welcome-theme-system }
hilal-settings-theme-mode-light =
    .label = { hilal-welcome-theme-light }
hilal-settings-theme-mode-dark =
    .label = { hilal-welcome-theme-dark }
hilal-settings-accent-mode =
    .label = Accent color
hilal-settings-accent-mode-workspace = By workspace
hilal-settings-accent-mode-global = One color
hilal-settings-accent =
    .label = Color
# Variables:
#   $name (String) - the name of the workspace
hilal-settings-accent-of-workspace =
    .label = Color of the workspace “{ $name }”
hilal-settings-accent-own =
    .label = Another color
hilal-settings-glass =
    .label = Window
    .description =
        { PLATFORM() ->
            [macos] Glass lets the desktop show through the sidebar and the toolbar. Panels follow the next time { -brand-short-name } starts.
            [windows] On Windows 11, glass lets the desktop show through the sidebar and the toolbar.
           *[other] Glass gives the sidebar and the toolbar a soft shine.
        }
hilal-settings-automatic-boosts =
    .label = Automatic Boosts
    .description = Sites that you have not boosted take on the color of the browser.
hilal-settings-automatic-boosts-off =
    .label = { hilal-auto-boost-off }
hilal-settings-automatic-boosts-compatible =
    .label = { hilal-auto-boost-compatible }
    .description = Sites with a dark theme of their own stay as they are
hilal-settings-automatic-boosts-all =
    .label = { hilal-auto-boost-all }
hilal-settings-icon =
    .label = App icon
hilal-settings-icon-follows-accent =
    .label = Match the accent color
# Variables:
#   $name (String) - a color, or "default" for Hilal's own icon
hilal-settings-icon-choice =
    .title =
        { $name ->
            [default] Original
           *[other] { hilal-color-name }
        }
    .aria-label = { hilal-settings-icon-choice.title }

## Home and startup

hilal-settings-newtab =
    .label = { -firefox-home-brand-name }
hilal-settings-newtab-customize =
    .label = Customize { -firefox-home-brand-name }
    .description = Background, clock and shortcuts
hilal-settings-command-bar =
    .label = Search bar instead of a new tab
    .description =
        { PLATFORM() ->
            [macos] ⌘T opens a search bar over the page you are on. A new tab only opens for what you choose there.
           *[other] Ctrl+T opens a search bar over the page you are on. A new tab only opens for what you choose there.
        }

## Search

hilal-settings-bangs =
    .label = Bangs
    .description = Add a bang such as !w to a search to go straight to a site: “!w crescent” looks it up in Wikipedia. Type ! in the address bar to see them all. For a bang of your own, add a search engine with a keyword that starts with an exclamation mark.

## Privacy

hilal-settings-level =
    .label = { hilal-welcome-privacy-label }
    .description = A level sets tracking protection and what sites can see and do. Stricter levels can break sites, and none hides your IP address.
hilal-settings-level-standard =
    .label = { hilal-welcome-privacy-standard }
    .description = { hilal-welcome-privacy-standard-desc }
hilal-settings-level-strict =
    .label = { hilal-welcome-privacy-strict }
    .description = { hilal-welcome-privacy-strict-desc }
hilal-settings-level-extreme =
    .label = { hilal-welcome-privacy-extreme }
    .description = { hilal-welcome-privacy-extreme-desc }

## Tabs and browsing

hilal-settings-layout-sidebar =
    .label = { hilal-welcome-tabs-sidebar }
    .title = Tabs and toolbar in the sidebar
    .description = Tabs and toolbar in the sidebar
hilal-settings-hide-toolbar =
    .label = Hide the toolbar
    .description = It slides in when the pointer is at the top edge of the window.
hilal-settings-density =
    .label = Size of the toolbar and tabs
hilal-settings-customize-toolbar =
    .label = { hilal-editor-title }
hilal-settings-links-from-apps =
    .label = Links from other apps
    .description = A small window shows just the page, with a button that moves it into a tab.
hilal-settings-links-from-apps-window =
    .label = Small window
hilal-settings-links-from-apps-tab =
    .label = New tab
hilal-settings-links-from-apps-next =
    .label = New tab next to the current one
hilal-settings-peek =
    .label = Peek at links
    .description =
        { PLATFORM() ->
            [macos] Option-click a link to open it in a card over the page.
           *[other] Alt+click a link to open it in a card over the page.
        }
hilal-settings-archive =
    .label = Archive unused tabs
    .description = Tabs that you have not looked at for this long move to the recently closed tabs. Pinned tabs and tab groups stay.
hilal-settings-archive-off =
    .label = Never
hilal-settings-archive-12h =
    .label = 12 hours
hilal-settings-archive-24h =
    .label = 1 day
hilal-settings-archive-7d =
    .label = 1 week

## Workspaces

hilal-settings-workspaces-title = Workspaces
    .title = { hilal-settings-workspaces-title }
hilal-settings-workspaces =
    .heading = { hilal-settings-workspaces-title }
hilal-settings-workspaces-enabled =
    .label = Use workspaces
    .description = Keep personal, work and social tabs apart, each with its own color, cookies and logins.
hilal-settings-workspaces-pinned-tabs =
    .label = Show pinned tabs in every workspace
hilal-settings-workspaces-tab-groups =
    .label = Show tab groups in every workspace
hilal-settings-workspace-add =
    .label = New workspace
# Variables:
#   $name (String) - the name of the workspace
hilal-settings-workspace-edit =
    .title = Edit { $name }
    .aria-label = Edit { $name }
hilal-settings-workspace-delete =
    .title = Delete { $name }
    .aria-label = Delete { $name }

## Accessibility

hilal-settings-shortcuts-link =
    .label = Change keyboard shortcuts
