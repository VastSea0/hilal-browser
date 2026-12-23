# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

## Hilal Browser Settings

hilal-settings-nav-look = Look and feel
hilal-settings-nav-tabs = Sidebar and tabs
hilal-settings-nav-workspaces = Workspaces
hilal-settings-nav-shortcuts = Keyboard shortcuts
hilal-page-look =
    .heading = Appearance & Boosts
    .description = One color for each workspace or one for everything, and sites that take on your colors.
hilal-page-tabs =
    .heading = Layout, Tabs & Browsing
    .description = Where your tabs and toolbar go, what a new tab opens, and what hides until you need it.
hilal-page-workspaces =
    .heading = Workspaces
    .description = A space for each part of your life, with its own tabs and color. Swipe across the sidebar to switch.
hilal-page-shortcuts =
    .heading = Keyboard shortcuts
    .description = The keys for Hilal's actions. Choose Edit, then press the new keys.

## Workspaces

hilal-workspaces-header = Workspaces
hilal-workspaces-enabled = Use workspaces
    .label = Enable workspaces
hilal-workspaces-pinned-public = Pinned tabs in every workspace
    .label = Make pinned tabs visible in all workspaces
hilal-workspaces-groups-public = Folders in every workspace
    .label = Make tab groups visible in all workspaces
hilal-workspaces-enabled-desc = Keep personal, work and social tabs apart, each with its own color
hilal-workspaces-pinned-public-desc = Pinned sites stay with you when you switch
hilal-workspaces-groups-public-desc = Tab groups stay with you when you switch
hilal-compact-header = Compact mode
hilal-compact-sidebar = Hide the sidebar
hilal-compact-sidebar-desc = Move the pointer to the left edge of the window to show it. Toggle with { PLATFORM() ->
        [macos] ⌘⌥M
       *[other] Ctrl+Alt+M
    }.
hilal-compact-topbar = Hide the top bar
hilal-compact-topbar-desc = Move the pointer to the top edge of the window or sidebar to show the toolbar. Toggle with { PLATFORM() ->
        [macos] ⌘⌥T
       *[other] Ctrl+Alt+T
    }.
hilal-workspaces-reset-description = Deletes every workspace and its settings. This can't be undone.
hilal-workspaces-reset-button = Reset workspaces
    .label = Reset Workspaces
hilal-workspaces-reset-confirm-title = Reset workspaces
hilal-workspaces-reset-confirm-message = This will delete all workspace data and cannot be undone. Continue?

## Theme & Accent Color

hilal-theme-color-header = Colors
hilal-accent-mode-title = Accent color
hilal-accent-mode-desc = A color for each workspace, or one color everywhere
hilal-auto-colors-header = Sites in your colors
hilal-auto-boost-desc = Recolor sites you have not boosted with the browser's accent color. "Compatible" leaves sites that already have a dark theme alone.
hilal-auto-boost-darken-desc = Automatic boosts turn light pages dark while Hilal is dark.
hilal-follow-site-title = Use the site's color for the browser
hilal-follow-site-desc = Take the accent color of the page you are on, from its theme color or a guess from its design.
hilal-accent-mode-workspace = Per workspace
    .label = Workspaces
hilal-accent-mode-global = One color
    .label = Global Accent
hilal-workspace-colors-subdesc = The browser takes on a workspace's color when you switch to it.
hilal-workspace-active-badge = Active
    .label = Active
hilal-global-color-title = Color
hilal-global-color-desc = Used for every workspace and the whole browser
hilal-global-custom-color =
    .title = Custom color

## App Icon

hilal-app-icon-header = App icon
hilal-icon-mode-title = Icon color mode
hilal-icon-mode-desc = Keep one icon color from settings, or match the browser's main color automatically
hilal-icon-mode-manual = Choose in settings
hilal-icon-mode-auto = Follow browser color
hilal-icon-picker-manual-desc = Pick a Material Design color for the browser icon across your OS.
hilal-icon-picker-auto-desc = Automatically watching the browser's main color and updating the icon.
hilal-icon-original = Original

## Privacy Level

hilal-privacy-description = A level sets tracking protection and what sites can see and do. Stricter levels can break sites, and none hides your IP address.
hilal-privacy-level-title = Protection level
hilal-privacy-level-standard = Balanced
hilal-privacy-level-strict = Strict
hilal-privacy-level-extreme = Maximum

## Bangs

hilal-bangs-header = Bangs
hilal-bangs-add-button = Add bang
    .label = Add Bang
hilal-bangs-remove-button = Remove
    .label = Remove Selected
hilal-bangs-save-button = Save
    .label = Save
hilal-bangs-cancel-button = Cancel
    .label = Cancel
hilal-bangs-trigger-label = Trigger:
hilal-bangs-searchurl-label = Search URL:
hilal-bangs-homeurl-label = Home URL (optional):
hilal-bangs-default-label = (default)
hilal-bangs-custom-label = (custom)
hilal-bangs-error-required = Enter a trigger and a search URL.
hilal-bangs-error-query = The search URL needs {"{query}"} where the search terms go.
# Variables:
#   $trigger (String) - the trigger the user typed, without the !
hilal-bangs-error-reserved = !{ $trigger } is a built-in bang. Choose another trigger.

## Keyboard Shortcuts

hilal-shortcuts-header = Keyboard shortcuts
hilal-shortcuts-reset = Restore defaults
hilal-shortcuts-cat-workspaces = Workspaces
hilal-shortcuts-cat-sidebar = Sidebar
hilal-shortcuts-cat-tabs = Tabs and windows
hilal-shortcuts-cat-navigation = Navigation
hilal-shortcut-new-workspace = New workspace
hilal-shortcut-new-workspace-desc = Make a workspace, with its own color and tabs
hilal-shortcut-toggle-workspaces = Workspaces on or off
hilal-shortcut-toggle-workspaces-desc = Turn workspaces off to see every tab, or back on
hilal-shortcut-next-workspace = Next workspace
hilal-shortcut-next-workspace-desc = Switch to the workspace after this one
hilal-shortcut-prev-workspace = Previous workspace
hilal-shortcut-prev-workspace-desc = Switch to the workspace before this one
hilal-shortcut-compact-sidebar = Hide the sidebar
hilal-shortcut-compact-sidebar-desc = It slides back in when the pointer reaches the window's edge
hilal-shortcut-compact-topbar = Hide the top bar
hilal-shortcut-compact-topbar-desc = It slides back in when the pointer reaches the window's top
hilal-shortcut-sidebar-panel = Sidebar panel
hilal-shortcut-sidebar-panel-desc = Show or hide the panel next to the sidebar
hilal-shortcut-bookmarks = Bookmarks
hilal-shortcut-bookmarks-desc = Show or hide your bookmarks next to the sidebar
hilal-shortcut-history = History
hilal-shortcut-history-desc = Show or hide your history next to the sidebar
hilal-shortcut-new-tab = New tab
hilal-shortcut-new-tab-desc = Open a new tab
hilal-shortcut-close-tab = Close tab
hilal-shortcut-close-tab-desc = Close the tab you are on
hilal-shortcut-reopen-tab = Reopen closed tab
hilal-shortcut-reopen-tab-desc = Bring back the tab you closed last
hilal-shortcut-new-window = New window
hilal-shortcut-new-window-desc = Open a new window
hilal-shortcut-close-window = Close window
hilal-shortcut-close-window-desc = Close this window and its tabs
hilal-shortcut-address-bar = Address bar
hilal-shortcut-address-bar-desc = Jump to the address bar to search or enter an address
hilal-shortcut-edit = Edit
hilal-shortcut-recording = Press the keys…
hilal-shortcut-off = Off
hilal-shortcut-clear =
    .title = Turn this shortcut off
hilal-shortcut-conflict = Already used by “{ $action }”
hilal-shortcut-overwrite = Use it here
hilal-shortcut-cancel = Cancel
hilal-shortcuts-reset-confirm-title = Restore defaults
hilal-shortcuts-reset-confirm-message = Set every keyboard shortcut back to its default?

## Hilal About

hilal-about-version-title = { -brand-full-name }
hilal-about-version-subtitle = Built on Firefox ESR
hilal-about-version-button = Version Details
    .label = Version Details

## Hilal sidebar and tabs

hilal-sidebar-header = Layout
hilal-tab-layout-title = Tab layout
hilal-tab-layout-desc = Where your tabs are shown. With Both, pinned tabs and folders stay in the sidebar and open tabs go on top.
hilal-tab-layout-vertical = Sidebar
hilal-tab-layout-dual = Both
hilal-tab-layout-horizontal = Top
hilal-toolbar-position-title = Toolbar
hilal-toolbar-position-desc = With tabs in the sidebar, Back, Forward and the address bar can move into it so pages use the full window height
hilal-toolbar-position-top = Top
hilal-toolbar-position-sidebar = Sidebar
hilal-newtab-mode-title = New tab
hilal-newtab-mode-desc = A new tab opens the new tab page, or a search bar over the page you are on
hilal-newtab-mode-page = Page
hilal-newtab-mode-commandbar = Search bar
hilal-sidebar-density-title = Density
hilal-sidebar-density-desc = Compact fits more tabs in the sidebar
hilal-sidebar-density-comfortable = Comfortable
hilal-sidebar-density-compact = Compact
hilal-glass-title = Window material
hilal-glass-desc = Glass lets the desktop show through the sidebar and top bar. On macOS 26 and later it is Liquid Glass.
hilal-glass-off = Solid
hilal-glass-glass = Glass
hilal-glass-clear = Clear
hilal-links-external-title = Links from other apps
hilal-links-external-desc = A mini window shows just the page, with a button that moves it into Hilal, as Little Arc does
hilal-links-external-mini = Mini window
hilal-links-external-tab = New tab
hilal-archive-title = Archive unused tabs
hilal-archive-desc = Tabs you have not looked at move to Recently closed. Pinned tabs and folders stay.
hilal-archive-off = Never
hilal-archive-12h = 12 hours
hilal-archive-24h = 1 day
hilal-archive-7d = 1 week
hilal-sidebar-footer-title = Sidebar buttons
hilal-sidebar-footer-desc = Shortcuts shown at the bottom of the sidebar
hilal-sidebar-footer-bookmarks = Bookmarks
hilal-sidebar-footer-history = History
hilal-sidebar-footer-downloads = Downloads
hilal-sidebar-footer-passwords = Passwords
hilal-sidebar-footer-privacy = Privacy and security
hilal-sidebar-footer-settings = Settings

## Hilal Home and startup page

hilal-home-homepage-group =
    .label = Home page and new tabs
    .description = What opens in a new window and in a new tab
hilal-home-new-windows =
    .label = Home page and new windows
hilal-home-choice-newtab =
    .label = { -brand-short-name } new tab page (default)
hilal-home-newtab-group =
    .label = New tab page
    .description = What { -brand-short-name }’s new tab page shows. The Customize button on the page changes the same settings.
hilal-home-newtab-background =
    .label = Background
hilal-home-newtab-bg-none =
    .label = Workspace colors
hilal-home-newtab-bg-tint =
    .label = Workspace tint
hilal-home-newtab-bg-sage =
    .label = Sage
hilal-home-newtab-bg-sky =
    .label = Sky
hilal-home-newtab-bg-lavender =
    .label = Lavender
hilal-home-newtab-bg-rose =
    .label = Rose
hilal-home-newtab-bg-sand =
    .label = Sand
hilal-home-newtab-bg-slate =
    .label = Slate
hilal-home-newtab-bg-image =
    .label = Your image
hilal-home-newtab-clock-shapes =
    .label = Shapes behind the clock
hilal-home-newtab-clock-24 =
    .label = 24-hour clock
hilal-home-newtab-date =
    .label = Date under the clock
hilal-home-newtab-shortcuts =
    .label = Shortcuts
hilal-home-newtab-two-rows =
    .label = Two rows of shortcuts
hilal-home-newtab-chips =
    .label = Bookmarks, history, downloads and settings buttons
hilal-home-newtab-reset =
    .label = Reset new tab page

## Hilal Control Center Hub & Unified Categories

hilal-hub-heading = Settings
hilal-nav-all-settings = All settings
hilal-nav-pill-look = Appearance
hilal-nav-pill-tabs = Layout & tabs
hilal-nav-pill-workspaces = Workspaces
hilal-nav-pill-search = Home & search
hilal-nav-pill-privacy = Privacy & data
hilal-nav-pill-downloads = Downloads
hilal-nav-pill-shortcuts = Shortcuts
hilal-nav-pill-system = System & sync

hilal-hub-layout-title = Window layout
hilal-hub-compact-chip = Auto-hide
hilal-hub-layout-group =
    .aria-label = Window layout
hilal-hub-theme-title = Appearance & tint
hilal-hub-theme-group =
    .aria-label = Theme
hilal-hub-customize-colors = Colors & boosts
hilal-hub-privacy-details = Manage
hilal-hub-browser-title = { -brand-short-name } Browser
hilal-hub-default-active = Default browser
hilal-hub-make-default = Make default
# Variables:
#   $version (String) - browser display version
hilal-hub-version-line = Version { $version } · Built on Firefox ESR
hilal-hub-action-sync = Sync & account
hilal-hub-action-import = Import data
hilal-hub-action-addons = Extensions
hilal-hub-action-passwords = Passwords

hilal-hub-all-categories = All categories
hilal-cat-look-title = Appearance & Boosts
hilal-cat-look-desc = Theme, accents, boosts, fonts, zoom
hilal-cat-tabs-title = Layout, Tabs & Browsing
hilal-cat-tabs-desc = Sidebar or top tabs, compact mode, media
hilal-cat-workspaces-title = Workspaces
hilal-cat-workspaces-desc = Separate spaces, containers, pinned tabs
hilal-cat-shortcuts-title = Keyboard Shortcuts
hilal-cat-shortcuts-desc = Bindings for spaces, sidebar, and tabs
hilal-cat-search-title = Home, Search & !Bangs
hilal-cat-search-desc = Startup, new tab, engines, !bangs
hilal-cat-privacy-title = Privacy, Passwords & Data
hilal-cat-privacy-desc = Shield, logins, cookies, permissions, DNS
hilal-cat-downloads-title = Downloads & Applications
hilal-cat-downloads-desc = Save folder, prompts, file handlers
hilal-cat-system-title = System, Languages & Sync
hilal-cat-system-desc = Updates, sync, language, and about

# Variables:
#   $count (Number) - number of active workspaces
hilal-hub-workspaces-count =
    { $count ->
        [one] { $count } space
       *[other] { $count } spaces
    }
# Variables:
#   $count (Number) - number of keyboard shortcuts
hilal-hub-shortcuts-count = { $count } bindings
# Variables:
#   $count (Number) - number of customized keyboard shortcuts
hilal-shortcuts-custom-count = { $count } custom
# Variables:
#   $count (Number) - number of configured bangs
hilal-hub-bangs-count = { $count } !bangs
hilal-hub-downloads-auto = Save automatically
hilal-hub-downloads-ask = Always ask

hilal-page-search =
    .heading = Home, Search & !Bangs
    .description = What opens on startup and in new tabs, your default search engine, and !bang shortcuts.
hilal-page-privacy =
    .heading = Privacy, Passwords & Data
    .description = Tiered tracking protection, saved logins, cookies, site permissions, and encrypted DNS.
hilal-page-downloads =
    .heading = Downloads & Applications
    .description = Where downloaded files are saved and how { -brand-short-name } opens file types and links.
hilal-page-system =
    .heading = System, Languages & Sync
    .description = { -brand-short-name } version and updates, account sync, browser import, languages, and accessibility.

hilal-privacy-group =
    .aria-label = Protection level
hilal-privacy-tier-standard-note = Strict tracking protection, HTTPS-only mode and clean links, for everyday sites.
hilal-privacy-tier-strict-note = Also turns off WebRTC and password saving, and hides which site you came from. Most video calls will not work.
hilal-privacy-tier-extreme-note = Also turns off JavaScript, blocks camera, microphone and location, and saves no history. Many sites will not work.

hilal-shortcuts-filter-input =
    .placeholder = Filter shortcuts…
    .aria-label = Filter shortcuts
hilal-bangs-filter-input =
    .placeholder = Filter !bangs…
    .aria-label = Filter bangs
hilal-filter-no-results = No matching items.
hilal-privacy-advanced-link = Advanced tracking filters
hilal-privacy-dashboard-link = Protections dashboard
hilal-system-default-title = Default browser
hilal-system-default-desc = Open links and web files in { -brand-short-name } automatically.
