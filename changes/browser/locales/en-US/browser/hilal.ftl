# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

## Hilal welcome screen

hilal-welcome-skip = Skip setup
hilal-welcome-back = Back
hilal-welcome-next = Continue
hilal-welcome-finish = Start browsing
# Variables:
#   $current (Number) - the step being shown
#   $total (Number) - the number of steps
hilal-welcome-step = Step { $current } of { $total }
hilal-welcome-start = Get started
hilal-welcome-intro-title = Welcome to { -brand-short-name }
hilal-welcome-intro-sub = A few choices and you are ready to browse.

hilal-welcome-arc-title = Coming from Arc?
hilal-welcome-arc-sub = Bring your Spaces, pinned tabs and Favorites. Each Space becomes a workspace with its own color and logins.
hilal-welcome-arc-import = Import from Arc
# Name of a Space that has none in Arc. Variables:
#   $number (Number) - its place in the list
hilal-arc-space = Space { $number }
# Names of bookmark folders
hilal-arc-favorites = Favorites
hilal-arc-folder = Folder

hilal-welcome-look-title = Choose your look
hilal-welcome-look-sub = You can change these later in Settings.
hilal-welcome-theme-label = Theme
hilal-welcome-theme-system = System
hilal-welcome-theme-light = Light
hilal-welcome-theme-dark = Dark
hilal-welcome-tabs-label = Tabs
hilal-welcome-tabs-sidebar = Sidebar
hilal-welcome-tabs-sidebar-desc = Everything in the sidebar, pages at full height and a search bar for new tabs
hilal-welcome-tabs-vertical = Vertical
hilal-welcome-tabs-vertical-desc = Tabs in a sidebar on the left
hilal-welcome-tabs-horizontal = Horizontal
hilal-welcome-tabs-horizontal-desc = Tabs along the top of the window

hilal-welcome-privacy-title = Privacy and search
hilal-welcome-privacy-sub = Stricter levels block more tracking but can break some sites.
hilal-welcome-privacy-label = Protection level
hilal-welcome-privacy-standard = Balanced
hilal-welcome-privacy-standard-desc = Strict tracking protection, HTTPS-only and tracking-link cleanup. Search suggestions are off.
hilal-welcome-privacy-strict = Strict
hilal-welcome-privacy-strict-desc = Also turns off WebRTC and password saving, and hides which site you came from. Most video calls will not work.
hilal-welcome-privacy-extreme = Maximum
hilal-welcome-privacy-extreme-desc = Also turns off JavaScript, blocks camera, microphone and location, resists fingerprinting and saves no history. Many sites will not work.
hilal-welcome-search-label = Search engine

hilal-welcome-ready-title = Almost done
hilal-welcome-ready-sub = Set these up now or later from Settings.
hilal-welcome-workspaces =
    .label = Create starter workspaces
    .description = Personal, Work and Social, each with its own cookies and logins.
hilal-welcome-default =
    .label = Make { -brand-short-name } your default browser
    .description = Links from other apps will open here.
hilal-welcome-import = Import from another browser
hilal-welcome-import-desc = Bookmarks, history and passwords.
hilal-welcome-import-button = Import
hilal-welcome-workspace-label-personal = Personal
hilal-welcome-workspace-label-work = Work
hilal-welcome-workspace-label-social = Social

## Hilal New Tab

hilal-newtab-title = New Tab
hilal-newtab-default-workspace = Default
hilal-newtab-search-input =
    .placeholder = Search the web or enter address
    .aria-label = Search the web or enter address
hilal-newtab-search-clear =
    .title = Clear
    .aria-label = Clear
hilal-newtab-search-submit =
    .title = Search
    .aria-label = Search
hilal-newtab-bookmarks = Bookmarks
hilal-newtab-history = History
hilal-newtab-downloads = Downloads
hilal-newtab-settings-chip = Settings
hilal-newtab-add-shortcut = Add shortcut
hilal-newtab-edit-shortcut =
    .title = Edit { $title }
    .aria-label = Edit { $title }
hilal-newtab-dialog-title = Add shortcut
hilal-newtab-dialog-edit-title = Edit shortcut
hilal-newtab-field-name = Name
hilal-newtab-field-name-input =
    .placeholder = e.g. GitHub
hilal-newtab-field-url = Address
hilal-newtab-field-url-input =
    .placeholder = e.g. github.com
hilal-newtab-dialog-cancel = Cancel
hilal-newtab-dialog-save = Save
hilal-newtab-dialog-delete = Remove

## Hilal Toolbar

hilal-toolbar-clear =
    .title = Clear
hilal-copy-link-button =
    .label = Copy link
    .tooltiptext = { hilal-copy-link-button.label }
hilal-link-copied = Link copied
# A button in the list of address bar suggestions
# Variables:
#   $workspace (String) - The name of the workspace to switch to
hilal-switch-to-workspace = Switch to { $workspace }
hilal-toolbar-theme =
    .title = Page Theme & Tone
hilal-toolbar-sidebar-toggle =
    .title = Toggle Sidebar
hilal-toolbar-settings =
    .title = Settings
hilal-toolbar-newtab =
    .title = New Tab
hilal-toolbar-back =
    .title = Back
hilal-toolbar-forward =
    .title = Forward
hilal-toolbar-reload =
    .title = Reload
hilal-toolbar-stop =
    .title = Stop
hilal-toolbar-close-tab =
    .title = Close tab
    .aria-label = Close tab
hilal-toolbar-split-view =
    .title = Split view
hilal-toolbar-new-workspace =
    .title = New workspace

## Hilal's part of the browser window

hilal-workspaces =
    .aria-label = Workspaces
hilal-new-workspace-button =
    .tooltiptext = New workspace
hilal-workspaces-button =
    .tooltiptext = Workspaces
hilal-closed-tabs-button =
    .tooltiptext = Recently closed tabs
hilal-new-tab-group-button =
    .tooltiptext = New tab group
hilal-new-tab-button =
    .tooltiptext = New tab

hilal-menu-workspaces =
    .label = Workspaces
    .accesskey = W
hilal-menu-new-workspace =
    .label = New Workspace…
    .accesskey = N
hilal-menu-edit-workspace =
    .label = Edit Workspace…
    .accesskey = E
hilal-menu-previous-workspace =
    .label = Previous Workspace
    .accesskey = P
hilal-menu-next-workspace =
    .label = Next Workspace
    .accesskey = x
hilal-menu-hide-toolbars =
    .label = Hide Toolbars
    .accesskey = H
hilal-menu-toolbar-in-sidebar =
    .label = Toolbar in Sidebar
    .accesskey = b

## Hilal shell

hilal-shell-workspaces = Workspaces
hilal-shell-new-workspace = New workspace
# Variables:
#   $name (String) - the workspace name
hilal-ws-chip =
    .title = { $name } (right-click to edit)
# Variables:
#   $name (String) - the workspace name
hilal-ws-pill =
    .title = Workspace: { $name }. Click to switch, right-click to edit.
hilal-sidebar-bookmarks =
    .title = Bookmarks
hilal-sidebar-history =
    .title = History
hilal-sidebar-downloads =
    .title = Downloads
hilal-sidebar-passwords =
    .title = Passwords
hilal-sidebar-privacy =
    .title = Privacy and security
hilal-app-menu-devtools = Web Developer Tools
hilal-app-menu-task-manager = Task Manager
hilal-app-menu-help = Hilal Help
hilal-app-menu-report = Report a Problem
hilal-media-tab =
    .tooltiptext = Go to the tab
hilal-media-previous =
    .tooltiptext = Previous
hilal-media-next =
    .tooltiptext = Next
hilal-media-play =
    .tooltiptext = Play
hilal-media-pause =
    .tooltiptext = Pause
hilal-media-mute =
    .tooltiptext = Mute
hilal-media-unmute =
    .tooltiptext = Unmute
hilal-media-dismiss =
    .tooltiptext = Hide
hilal-open-as-tab-button =
    .label = Open as Tab
    .tooltiptext = Open as Tab
hilal-peek =
    .aria-label = Peek
hilal-peek-context =
    .label = Open Link in Peek
    .accesskey = k
hilal-peek-close =
    .tooltiptext = Close
hilal-peek-expand =
    .tooltiptext = Open as tab
hilal-peek-split =
    .tooltiptext = Keep in split view
hilal-closed-tabs-title = Recently closed
hilal-closed-tabs-search =
    .placeholder = Search closed tabs
    .aria-label = Search closed tabs
hilal-closed-tabs-now = Just now
# Variables:
#   $minutes (Number) - minutes since the tab was closed
hilal-closed-tabs-minutes =
    { $minutes ->
        [one] 1 minute ago
       *[other] { $minutes } minutes ago
    }
# Variables:
#   $hours (Number) - hours since the tab was closed
hilal-closed-tabs-hours =
    { $hours ->
        [one] 1 hour ago
       *[other] { $hours } hours ago
    }
# Variables:
#   $days (Number) - days since the tab was closed
hilal-closed-tabs-days =
    { $days ->
        [one] Yesterday
       *[other] { $days } days ago
    }
# Variables:
#   $tabs (Number) - number of tabs in the closed window
hilal-closed-tabs-window =
    { $tabs ->
        [one] Window with 1 tab
       *[other] Window with { $tabs } tabs
    }
hilal-closed-tabs-empty = Tabs you close show up here
hilal-closed-tabs-no-match = No closed tab matches
hilal-glass-panel-title = Glass
hilal-glass-panel-off = Solid
hilal-glass-panel-glass = Glass
hilal-glass-panel-clear = Clear
hilal-glass-panel-opacity = Tint
hilal-glass-panel-gradient = Gradient
hilal-glass-gradient-none =
    .title = No gradient
    .aria-label = No gradient
hilal-glass-gradient-workspace =
    .title = Workspace color
    .aria-label = Workspace color
hilal-glass-gradient-aurora =
    .title = Aurora
    .aria-label = Aurora
hilal-glass-gradient-sunset =
    .title = Sunset
    .aria-label = Sunset
hilal-glass-gradient-ocean =
    .title = Ocean
    .aria-label = Ocean
hilal-auto-boost-title = Automatic boosts
hilal-auto-boost-off = Off
hilal-auto-boost-compatible = Compatible
hilal-auto-boost-all = All sites
hilal-auto-boost-darken-title = Darken light pages in dark mode
hilal-shell-results = Results
hilal-shell-open-tabs = Open tabs
hilal-shell-switch-to-tab = Switch to tab
hilal-shell-bang = Bang
hilal-shell-shortcut = Shortcut
# Variables:
#   $engine (String) - the search engine or bang keyword
hilal-shell-search-with = Search with { $engine }
hilal-shell-search = Search
hilal-shell-search-suggestion = Search suggestion
hilal-shell-visit-website = Visit website
hilal-shell-layout-vertical = Vertical tabs in the sidebar
hilal-shell-layout-dual = Folders in the sidebar, tabs on top
hilal-shell-layout-horizontal = Horizontal tabs

## Hilal workspace dialog

hilal-ws-dialog-new-title = New workspace
hilal-ws-dialog-edit-title = Edit workspace
hilal-ws-dialog-emoji = Emoji
hilal-ws-dialog-color = Color
hilal-ws-dialog-shape = Shape
# Variables:
#   $number (Number) - the shape's place in the list of shapes
hilal-ws-dialog-shape-choice =
    .aria-label = Shape { $number }
hilal-ws-dialog-name = Name
hilal-ws-dialog-name-input =
    .placeholder = Workspace name
hilal-ws-dialog-cancel = Cancel
hilal-ws-dialog-create = Create
hilal-ws-dialog-save = Save
hilal-ws-dialog-delete = Delete

## Hilal About dialog

hilal-about-community = { -brand-short-name } is a free and open source browser that volunteers build on <label data-l10n-name="hilal-about-firefox-link">Firefox</label>. <label data-l10n-name="hilal-about-contributors-link">See who works on it</label>.
hilal-about-helpus = Want to help? <label data-l10n-name="hilal-about-contribute-link">Contribute on GitHub</label> or <label data-l10n-name="hilal-about-issue-link">report a problem</label>.
hilal-about-source-link = Source code

## Toolbar customization

hilal-customize-open = Customize toolbar…
hilal-customize-title = Customize toolbar
hilal-customize-desc = Drag items onto the toolbar and back here to take them off. On the toolbar, Alt and the arrow keys move an item and Delete removes it.
hilal-customize-reset = Reset
hilal-customize-cancel = Cancel
hilal-customize-done = Done
hilal-customize-tab-items = Items
hilal-customize-tab-layouts = Layouts
hilal-customize-tab-extensions = Extensions
hilal-customize-tab-appearance = Appearance
hilal-customize-preset-default = Default
hilal-customize-preset-minimal = Minimal
hilal-customize-preset-classic = Classic
hilal-customize-preset-power = Everything at hand
hilal-customize-items-empty = Every item is on the toolbar.
hilal-customize-extensions-empty = No installed extension has a toolbar button.
hilal-customize-urlbar = Address bar
hilal-customize-urlbar-center = Centered
hilal-customize-urlbar-fill = Full width
hilal-customize-buttons = Buttons
hilal-customize-buttons-comfortable = Comfortable
hilal-customize-buttons-compact = Compact
hilal-customize-area-start =
    .aria-label = Before the address bar
hilal-customize-area-url =
    .aria-label = Inside the address bar
hilal-customize-area-end =
    .aria-label = After the address bar
# Variables:
#   $item (String) - the name of a toolbar item or extension
hilal-customize-remove =
    .title = Remove { $item }
    .aria-label = Remove { $item }
hilal-customize-pin =
    .aria-label = Pin { $item } to the toolbar
hilal-customize-added = { $item } added to the toolbar
hilal-customize-moved = { $item } moved
hilal-customize-removed = { $item } removed from the toolbar
hilal-customize-menu-locked = The menu stays on the toolbar so every command is within reach.
hilal-customize-preset-applied = Layout changed

hilal-tbitem-back = Back
hilal-tbitem-forward = Forward
hilal-tbitem-reload = Reload
hilal-tbitem-home = Home
hilal-tbitem-new-tab = New tab
hilal-tbitem-copy-url = Copy address
hilal-tbitem-palette = Colors
hilal-tbitem-boost = Boosts
hilal-tbitem-zoom-out = Zoom out
hilal-tbitem-zoom-in = Zoom in
hilal-tbitem-find = Find in page
hilal-tbitem-print = Print
hilal-tbitem-screenshot = Screenshot
hilal-tbitem-bookmarks = Bookmarks
hilal-tbitem-history = History
hilal-tbitem-downloads = Downloads
hilal-tbitem-passwords = Passwords
hilal-tbitem-settings = Settings
hilal-tbitem-new-window = New window
hilal-tbitem-private-window = New private window
hilal-tbitem-fullscreen = Full screen
hilal-tbitem-extensions = Extensions
hilal-tbitem-mode-switch = Tab layout
hilal-tbitem-sidebar-toggle = Sidebar
hilal-tbitem-menu = Menu
hilal-tbitem-spacer = Flexible space

## Hilal New Tab customization

hilal-newtab-customize-button =
    .title = Customize this page
    .aria-label = Customize this page
hilal-newtab-sheet-title = Customize
hilal-newtab-sheet-close =
    .title = Close
    .aria-label = Close
hilal-newtab-sheet-background = Background
hilal-newtab-bg-none =
    .title = Plain
    .aria-label = Plain
hilal-newtab-bg-tint =
    .title = Workspace color
    .aria-label = Workspace color
hilal-newtab-bg-sage =
    .title = Sage
    .aria-label = Sage
hilal-newtab-bg-sky =
    .title = Sky
    .aria-label = Sky
hilal-newtab-bg-lavender =
    .title = Lavender
    .aria-label = Lavender
hilal-newtab-bg-rose =
    .title = Rose
    .aria-label = Rose
hilal-newtab-bg-sand =
    .title = Sand
    .aria-label = Sand
hilal-newtab-bg-slate =
    .title = Slate
    .aria-label = Slate
hilal-newtab-bg-image =
    .title = Your image
    .aria-label = Your image
hilal-newtab-bg-choose-image = Choose an image…
hilal-newtab-sheet-clock = Clock
hilal-newtab-clock-shapes =
    .label = Shapes
hilal-newtab-clock-auto = Automatic
hilal-newtab-clock-12 = 12 hours
hilal-newtab-clock-24 = 24 hours
hilal-newtab-date =
    .label = Date
hilal-newtab-shortcuts =
    .label = Shortcuts
hilal-newtab-chips =
    .label = Bookmarks, history and more
hilal-newtab-sheet-reset = Reset
hilal-newtab-seeds-title = Workspace color from your image
hilal-newtab-seed =
    .title = Color { $number }
    .aria-label = Color { $number }

## Hilal colors and workspace menu

# Variables:
#   $name (String) - the color, or "custom" for one the user mixed
hilal-color-name =
    { $name ->
        [purple] Purple
        [blue] Blue
        [turquoise] Turquoise
        [green] Green
        [yellow] Yellow
        [orange] Orange
        [red] Red
        [pink] Pink
        [lavender] Lavender
        [indigo] Indigo
        [cyan] Cyan
        [teal] Teal
        [olive] Olive
        [brown] Brown
        [crimson] Crimson
        [slate] Slate
       *[custom] Custom color
    }
hilal-color-choice =
    .title = { hilal-color-name }
    .aria-label = { hilal-color-name }
hilal-color-custom =
    .title = Custom color
    .aria-label = Custom color
hilal-ws-dialog-emoji-input =
    .placeholder = Any other emoji
    .aria-label = Any other emoji
hilal-ws-dialog-shape-own =
    .aria-label = Your own shape
hilal-ws-dialog-draw = Draw your own
hilal-ws-dialog-draw-hint = Draw an outline in one stroke.
hilal-ws-dialog-draw-done = Your shape is in use. Draw again to change it.
hilal-ws-dialog-draw-retry = Draw a larger, closed outline.
hilal-ws-delete-title = Delete workspace
# Variables:
#   $name (String) - the workspace name
hilal-ws-delete-message = Delete “{ $name }” with its cookies and site data? Its tabs move to another workspace.
hilal-ws-menu-move-tab =
    .label = Move current tab here
hilal-ws-menu-copy-tab =
    .label = Copy current tab here
hilal-ws-menu-up =
    .label = Move up
hilal-ws-menu-down =
    .label = Move down
hilal-ws-menu-edit =
    .label = Edit…
hilal-ws-menu-delete =
    .label = Delete…
hilal-shell-kept-hint = Pinned tabs and folders stay here. Drag a tab here to pin it.

## The panel of the colors button

hilal-colors-button =
    .label = Colors
    .tooltiptext = { hilal-colors-button.label }
hilal-colors-accent = Accent color
hilal-colors-page-accent = This page is coloring the browser
hilal-colors-follow-site =
    .label = Use the site’s color
    .description = The browser takes the color of the page you are on
# Variables:
#   $host (String) - the site's host name
hilal-colors-this-site =
    .label = On this site
    .description = Automatic Boost for { $host }
hilal-colors-darken-pages =
    .label = Darken light pages in dark mode
