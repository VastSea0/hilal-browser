# Toolbar Customization Plan

Status: first version in place (see "What is built" below). Target: 0.5
("stand out").

Customization is one of Hilal's three promises next to privacy and security,
so the browser chrome has to be as customizable as the pages are. Today the
Material shell cannot be customized at all. This plan replaces Firefox's
toolbar customization with one that is built for the shell.

## Where we are

- The shell's top bar is built by hand in `createHeaderShell()`
  (`changes/browser/components/hilal/content/HilalShell.js`). The order of Back,
  Forward, Reload, the address bar, its action buttons and the right-hand
  controls is fixed in code.
- `#navigator-toolbox` is hidden (`HilalShell.css`, section 1), so Firefox's
  toolbars, and every CustomizableUI area in them, are never shown.
- The shell borrows a few CustomizableUI nodes and moves them into its own
  slots: `#page-action-buttons`, `#unified-extensions-button`, pinned
  extension buttons from `nav-bar`, `#downloads-button` and
  `#PanelUI-menu-button` (`mountNativeToolbarElements()`, `syncExtensions()`).
- The only real customization is in Settings: tab layout, sidebar density and
  the sidebar footer switches (`hilal.sidebar.*` prefs).

Problems this leaves:

1. "Customize toolbar" in Hilal's main menu calls `gCustomizeMode.enter()`.
   Customize mode edits the hidden toolbox, so the user sees Firefox's palette
   and changes that never show up in the shell.
2. `syncExtensions()` calls `remove()` on nodes it does not want in its slot.
   Those can be CustomizableUI widget nodes; CustomizableUI still believes
   they are in `nav-bar` and does not rebuild them.
3. Only extensions pinned to `nav-bar` show up. Firefox widgets (Home, Print,
   Zoom, Bookmarks menu, Fullscreen, Screenshot and the rest) cannot be added
   anywhere.
4. Nothing in the top bar can be removed, moved or added.
5. `reset-toolbar-on-first-run.patch` clears `browser.uiCustomization.state`
   once; any new state we store must survive that and later upgrades.

## Decision: Hilal's own layout model, CustomizableUI as a widget source

Two ways were considered:

- **Make the shell a set of CustomizableUI areas.** CustomizableUI areas are
  XUL `<toolbar>` elements with a customization target, and its customize
  mode draws Firefox's Proton palette over the window. We would have to turn
  the HTML shell back into XUL toolbars and restyle customize mode for every
  ESR. That is a large, permanent upstream conflict surface.
- **Keep a Hilal layout model and edit it with a Material editor.** The shell
  stays HTML and renders from a declarative layout. CustomizableUI keeps
  owning widgets (extensions and Firefox's own buttons); the shell only
  places their nodes. No upstream file has to change beyond what we already
  patch.

We take the second. It fits the overlay rule (stay close to upstream), the
shell keeps one visual language, and ESR bumps do not touch it.

## Layout model

One pref, `hilal.toolbar.layout`, holds JSON:

```json
{
  "version": 1,
  "areas": {
    "topbar-start": ["back", "forward", "reload"],
    "topbar-end": ["private-indicator", "extensions", "mode-switch",
                   "sidebar-toggle", "downloads", "menu"],
    "url-start": ["identity"],
    "url-end": ["copy-url", "palette", "boost", "page-actions"],
    "htabs-end": ["new-tab"],
    "sidebar-footer": ["bookmarks", "history", "downloads-page",
                       "passwords", "privacy", "settings"]
  },
  "options": { "urlbar": "fill", "buttonSize": "small" }
}
```

- `version` allows migrations. A missing or unreadable pref means the default
  layout, which reproduces today's shell exactly.
- Areas are fixed slots in the shell. The address bar itself, the window
  buttons (traffic lights, caption buttons) and the tab lists are not items:
  they cannot be removed, so the window can always be moved, closed and
  navigated.
- Workspaces and traffic lights keep moving with the tab mode (vertical, dual,
  horizontal) as `applyTabMode()` does now.
- `menu` cannot be removed while the top bar has no other way to Settings;
  the editor says why instead of hiding the remove action.
- `sidebar-footer` replaces the six `hilal.sidebar.footer.*` booleans. They
  are read once to build the first layout, then left alone so a downgrade
  still works.
- Firefox Sync gets `services.sync.prefs.sync.hilal.toolbar.layout` so the
  layout follows the user like Firefox's own toolbar state does.
- Every window observes the pref and renders again, so a change shows in all
  open windows. Private windows use the same layout.

## Item registry

A new `HilalToolbarItems.js` (next to `HilalShell.js`) describes every item:

```js
{
  id: "reload",
  kind: "hilal",            // hilal | widget | special
  l10nId: "hilal-toolbar-reload",
  icon: "refresh",          // Material Symbols ligature
  areas: ["topbar-start", "topbar-end", "url-end"],
  removable: true,
  create(win) { ... },      // returns the button
}
```

- `hilal` items: everything the shell builds today (Back, Forward, Reload,
  Home, copy URL, palette, Boost, mode switch, sidebar toggle, new tab,
  workspaces, private indicator) plus new ones that are only a command away:
  Home, New window, New private window, Bookmark this page, Screenshot,
  Reader view, Print, Zoom controls, Fullscreen, Split view (when 0.5 lands).
- `widget` items: any CustomizableUI widget, by its widget id. The shell asks
  CustomizableUI for the window's node and mounts it, as it does for
  extensions now. Firefox's built-in widgets get a Material icon from a map;
  extension buttons keep their own icon. View widgets (panels) are opened
  against the shell node, the same way the identity and downloads panels are
  anchored today.
- `special` items: flexible space and fixed space.
- Unknown ids (an uninstalled extension, a widget removed upstream) are
  skipped when rendering and kept in the pref, so reinstalling an extension
  brings it back in place.

## Keeping CustomizableUI consistent

- Pinning or unpinning an extension in the editor calls
  `CustomizableUI.addWidgetToArea(id, "nav-bar")` or moves it to
  `unified-extensions-area`. "Pin to Toolbar" in Firefox's extensions panel
  goes the other way through the existing CustomizableUI listener, which adds
  the id to `topbar-end` before `extensions`.
- Nodes are never `remove()`d. A node the shell no longer shows goes back to
  its CustomizableUI area's customization target, so CustomizableUI's view of
  the DOM stays true.
- `gCustomizeMode.enter()` is replaced in the shell's menu, and
  `about:customizing` and `gCustomizeMode.enter` are routed to the Hilal
  editor, so no path opens Firefox's customize mode on the hidden toolbox.
- `reset-toolbar-on-first-run.patch` stays; it only touches Firefox's state.

## The editor

Opened from the main menu ("Customize toolbar"), from a right-click on the top
bar or sidebar footer ("Customize..."), and from a new Settings row.

- The shell goes into edit mode in place: the page dims, every area shows its
  outline, and each item gets a handle. Pages and tabs are not usable until
  the user leaves edit mode.
- A Material 3 Expressive bottom sheet lists the items that are not placed,
  grouped as Navigation, Page, Tools, Extensions and Spaces, with search.
- Items move by drag and drop between areas and the sheet. Areas an item may
  not go to do not accept it.
- Everything works without a pointer: Tab reaches each item, arrow keys move
  it within its area, a menu moves it to another area or removes it, and
  every move is announced through an ARIA live region.
- Presets at the top of the sheet: Default, Minimal (address bar and menu
  only), Classic (Firefox-like order with Home), and the user's current
  layout. Reset restores Default after a confirmation.
- Options in the sheet: address bar width (fill or centered), button size
  (small or medium), and show Hilal's URL action buttons on hover only.
- Done saves the pref; Escape or Cancel restores the layout from before the
  editor opened.

## Narrow windows

The top bar has no overflow today. With user-added items it needs one:
when the end area does not fit, the items that do not fit move into an
overflow button (Material icon `more_horiz`) that opens a Material menu.
Items keep their order; the address bar keeps a minimum width. This replaces
CustomizableUI's overflowable toolbar, which only works on the hidden nav-bar.

## What is built

- `HilalToolbarLayout.js` holds the item registry, the layout model in
  `hilal.toolbar.layout`, the renderer and the editor. `HilalCustomize.css`
  styles both.
- Areas: before the address bar (`start`), inside it (`url`) and after it
  (`end`). 26 items, flexible spaces, four presets (Default, Minimal,
  Classic, Everything at hand), address bar width and button size.
- The editor is a sheet docked under the top bar that pushes the page down
  (no scrim, nothing covered), with Items, Layouts, Extensions and Appearance
  tabs. It opens from the main menu, from `cmd_CustomizeToolbars` and any
  other `gCustomizeMode.enter()` caller, and from a right-click on the top
  bar. Drag and drop, click to add, Alt+arrow keys to move, Delete to remove,
  Done saves, Escape or Cancel restores. Extensions are pinned from the sheet.
- Still to do: the overflow menu for narrow windows, a Settings row, the
  sidebar footer as an area, and a check of drag and drop with a real mouse
  on each OS (CI drives the editor with the keyboard).

## Phases

Each phase ships on its own and keeps CI green on all three platforms.

1. **Fix what is broken now.** Stop `syncExtensions()` from removing widget
   nodes (return them to their area instead), route "Customize toolbar" to a
   placeholder that explains the feature is coming, and cover both in
   `ui-smoke.py`.
2. **Layout model and registry, no visible change.** Add
   `HilalToolbarItems.js`, render `createHeaderShell()` and the sidebar footer
   from the default layout, migrate the sidebar footer prefs. The UI smoke
   compares screenshots and DOM order with the previous build: they must not
   change.
3. **Firefox widgets and extensions.** Widget bridge, icon map, view widgets
   anchored to the shell, two-way pin sync, overflow menu.
4. **Editor.** Edit mode, bottom sheet, drag and drop, keyboard moves, presets,
   reset, options, Settings row. English strings in the l10n patch, Turkish
   strings appended to the Turkish overlays (never rewritten).
5. **Polish and docs.** Animations matching the shell, RTL, compact mode with
   a customized top bar, website feature page, changelog, `docs/ROADMAP.md`.

## Tests

- `scripts/ci/ui-smoke.py`, on Linux (X11 and Wayland), macOS and Windows:
  - the default layout renders the same buttons in the same order as before;
  - a layout written to the pref renders in every open window, unknown ids are
    skipped, a broken pref falls back to the default;
  - an extension pinned from the extensions panel appears in the top bar and
    unpinning it in the editor moves it to the extensions panel;
  - the editor opens, moves an item with the keyboard, saves, and the change
    survives a restart;
  - `gCustomizeMode.enter()` and `about:customizing` open the Hilal editor;
  - a narrow window puts the last items in the overflow menu;
  - private windows and page popups: popups still keep Firefox's minimal
    chrome.
  - screenshots of the default, Minimal and an edited layout, and of the
    editor, saved as artifacts and looked at before calling a phase done.
- A browser mochitest `browser_toolbar_layout.js` in
  `changes/browser/base/content/test/hilal/` for the model: migration, version
  upgrade, unknown ids, CustomizableUI sync.

## Risks

- **CustomizableUI rebuilding areas.** It may rebuild `nav-bar` (add-on
  install, area reset) and take nodes back. The shell listens for
  `onWidgetAfterDOMChange` and `onAreaReset` and mounts again; the smoke test
  installs and removes an extension to prove it.
- **Window buttons.** Traffic lights on macOS and caption buttons on Windows
  and Linux must stay draggable and clickable whatever the user places next
  to them. They are not items and their slot always keeps its size.
- **ESR bumps.** Widget ids rarely change, but the icon map and the allowlist
  of widgets that work outside a toolbar are checked on every bump
  (`docs/UPSTREAM-SYNC.md` gets a line for it).
- **Scope.** Customizing the sidebar beyond its footer (moving the workspace
  rail, tab list sections) and per-workspace layouts are left for later; the
  model leaves room for them (`version`, new area names).
