# Look and Feel Overhaul

Status: in progress, started 2026-12-01. Target: 0.5.

Arc stops working on 2026-12-22. People who leave it chose Arc because it
looked and felt better than every other browser: the page fills the window,
the frame around it takes the color of the Space you are in, the sidebar is
quiet, and every interaction answers with motion. Hilal already has the
features those people look for (vertical tabs, workspaces with colors,
Boosts, split view, Arc import). It does not yet look the part. This plan
gets it there without copying Arc: Hilal keeps its own Material 3 Expressive
voice (shapes that morph, springs, tonal color from one accent).

## What is wrong today

Seen on the CI screenshots of d9d2082 and on the CI build run locally:

1. **Three nested surfaces.** Window background, a sidebar card with its own
   background, then the page in a card with a grey 1px border. Arc and every
   polished browser use one frame and one floating page.
2. **The frame is almost white.** The workspace color only reaches the
   active tab and a few buttons, so switching workspaces barely shows.
3. **The page card has a grey outline** (`hilal-material3.css`, section 5)
   that `HilalShell.css` tries to remove and loses on specificity. In dark
   mode the outline is the brightest line on screen.
4. **Tab rows are heavy pills.** The active tab is a saturated tonal pill;
   the close button shows on every row; "Tabs" is a label that says nothing.
5. **Workspace chips are small emoji in circles** next to a lone `+`; the
   active one is hard to tell apart in dark mode.
6. **Six footer icons** (bookmarks, history, downloads, passwords, privacy,
   settings) compete with the tabs.
7. **Menus are stacks of filled rows.** The app menu draws a filled card
   behind every item, so a 20-item menu is 20 grey blocks.
8. **New tab opens a page**, where Arc users expect a command bar over the
   page they are on.
9. **Welcome is a plain form** and does not mention Arc, though Arc import
   already works.
10. **CSS fights itself.** `HilalShell.css`, `HilalSidebar.css`,
    `hilal-material3.css`, `hilal-m3-firefox.css` and Beer CSS restyle the
    same elements with `!important`; the winner depends on specificity, not
    on intent.

## Principles

- **The page is the hero.** Chrome recedes; the page floats on the frame.
- **One frame, your color.** Window, top bar and sidebar are one surface
  tinted by the workspace. No cards inside the frame.
- **Calm at rest, expressive in use.** Few things are visible until you
  hover or press; then shapes morph and move on springs.
- **One system.** One radius scale, one elevation scale, one type scale,
  one motion scale, defined once in `hilal-m3-tokens.css`. A rule that only
  exists to undo another rule gets deleted together with the rule it undoes.
- **Keyboard first.** Everything the mouse does has a key, and the command
  bar reaches all of it.

## Phases

Each phase is one pull request, built by CI on Linux, macOS and Windows and
checked on the UI smoke screenshots of all three before it is merged.

### 1. Frame and tabs

- [x] Frame: window, top bar and sidebar share one surface tinted by the
      workspace hue, in light and dark (`--hilal-frame*` tokens in
      `hilal-m3-tokens.css`, fed `--hilal-hue` and `--hilal-tint` by
      `MaterialYouTheme.applyTheme`). A gray site color leaves it untinted.
- [x] Page: each `.browserContainer` floats with a 10px radius and a soft
      shadow; no grey outline. Split view gets one card per page and marks
      the focused one with the accent.
- [x] Sidebar: no card. Tab rows 36px, quiet hover, the selected tab lifted
      off the frame, close button on hover only. Tab groups hang off one
      straight rail in their color.
- [x] Tabs along the top (horizontal and dual layouts) use the same rows.
- [x] Sidebar heading names the active workspace instead of "Tabs".
- [x] Footer: the buttons switched off in Settings (passwords, privacy) were
      shown anyway, because the first update ran before the sidebar was in
      the window. Fixed; four buttons by default.
- [x] Compact mode: the sidebar and top bar that slide over the page take
      the frame's surface.
- [ ] Remove the remaining dead rules in `HilalShell.css` that
      `HilalSidebar.css` and `HilalToolbar.css` replace.

### 2. Sidebar layout

- [x] A "Sidebar" layout (`hilal.toolbar.position` = `sidebar`, vertical
      tabs): Back, Forward, Reload and the address field move into the top
      of the sidebar and the page takes the full window height. The welcome
      preselects it for new profiles; existing profiles keep their layout,
      and Settings has a "Toolbar: Top / Sidebar" choice.
- [x] The address field shows only the site's host until it is focused.
- [x] The toolbar's end area (extensions, downloads, menu) joins the sidebar
      buttons in the bottom row; panels open above their button when there
      is no room below (`placePanel`).
- [x] Hiding the sidebar in this layout turns on compact mode, so it slides
      back in from the window edge.
- [x] Pinned tabs as a grid of favicon tiles at the top of the list (Arc's
      Favorites import into it), and favicon-only along the top.
- [x] Workspace switcher at the bottom of the sidebar in this layout.
- [ ] Switching workspaces slides the tab list sideways.
- [ ] Window controls checked in the sidebar layout on macOS, Windows and
      Linux (CI screenshots).

### 3. Command bar

- [x] Ctrl/Cmd+T (and the shell's new tab buttons) open a command bar over
      the page: the address field lifted into a panel, with its suggestions
      (search, open tabs, history, !bangs). What is chosen opens in a new
      tab; Escape or a click outside opens none.
- [x] `hilal.newtab.mode`: "commandbar" or "page", in Settings ("New tab").
      The welcome's sidebar layout turns the command bar on; other layouts
      and existing profiles keep the new tab page.
- [x] While the bar is empty it lists the workspace's most recently used
      tabs.
- [x] Browser actions found by name (the toolbar items' names), "New
      workspace" and the other workspaces; a match is chosen first.

### 4. Surfaces

- [x] App menu, color panel, Boosts menu, address suggestions and the small
      menus: one popup surface (`--hilal-popup*`), plain rows, hairline
      sections, no filled card per row.
- [x] Firefox's own panels (extensions, downloads, site information and
      the rest) on the same surface: plain rows, hairline separators.
- [x] The workspace dialog: a strip in the new workspace's own color
      previews its emoji and name as they are chosen.
- [x] The tab context menu on the same surface.
- [ ] Firefox's other context menus on Windows and Linux.

### 5. Welcome

- [x] "Coming from Arc?" as the first step when Arc is installed: one
      click imports everything through Firefox's automatic import; each
      Space becomes a workspace and the starter workspaces are left out.
- [x] The layout step offers the sidebar layout first.
- [x] The first screen: the crescent on a turning cookie over a glow that
      drifts through the workspace colors.
- [ ] Pick a color and a layout on a live preview of the window.

### 6. Motion and detail

- [x] Workspace switch: the frame color glides (registered `--hilal-hue`,
      shortest way round), the tab list slides in from the side, the new
      workspace's cookie turns. Off with reduced motion.
- [x] Opening and closing a tab grows and collapses its row, so the
      others slide (a registered `--hilal-row-h` the !important height
      reads).
- [x] The sidebar's edge drags to set its width (200 to 420px,
      `hilal.sidebar.width`); a double click resets it.
- [x] Sidebar collapse and the compact mode peek already run on the same
      springs (width and transform transitions).
- [ ] Focus rings, tooltips and hover states checked in both themes.

### 7. New tab page and website

- [x] New tab page sits just above the frame in dark mode (it was darker
      than the frame).
- [x] `www/src/home/BrowserReplica.tsx` redrawn from the new chrome, with
      folders and a tonal active tab (#71).
- [x] New stills of the new look, in light and dark, in the website's
      gallery, the README, `media/features` and the social card (#71).

### 8. Material 3 Expressive, folders and Settings

Feedback on the first phases: the Material 3 Expressive character had
gone missing. It comes back without giving up the frame (#73).

- [x] Rows, buttons and the address field are pills again; the selected
      tab is a tonal pill (`--hilal-tonal`). Menus and Firefox's panels use
      segmented rows: bright segments, 4px inner and 18px outer corners.
- [x] Tab groups show as folders: a folder icon in the group color, a
      count when closed, the tabs indented along a rail. A new folder
      button next to + opens a tab in a new group and its editor.
- [x] The Boosts menu is a card: the site, one row per Boost with a switch
      and an edit button, and a pill for a new one.
- [x] The welcome animates: steps slide, content rises, choices pop, and
      the choices are tonal tiles that turn rounder when picked.
- [x] Settings: every pane opens on a hero with its own turning shape, the
      navigation is tall pills, cards are tinted with bright segments and
      rise into place, Hilal's groups carry shaped badges.
- [x] The search bar no longer lists an open tab twice, and a pointer
      resting over its results no longer changes the chosen one.

## How changes are tried

The maintainers cannot build locally, so every change is tried on the CI
package: the chrome files are swapped into its `omni.ja`, the browser is
started under Marionette and screenshots are taken of a scripted session
(real sites, three workspaces, light and dark). CI then checks the same
change on all three systems.
