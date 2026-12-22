# Changelog

---

## [Unreleased]

### Added

- More ways to make a workspace yours: 16 colors plus any color you mix, 150 emojis plus any other you type, 32 shapes, and a pad to draw a shape of your own. The new colors are in the color panel and in Appearance too.

### Changed

- With tabs in the sidebar and on top, every tab shows in one place: pinned tabs and folders in the sidebar, open tabs on top. Drag a tab from one to the other to pin it, put it in a folder or take it out.
- The list under the address bar is now called Open tabs, which is what it shows.

### Fixed

- On Windows, workspace buttons and other buttons in the title bar open with one click, and a double click on them no longer resizes the window.
- The downloads button in the toolbar opens the downloads panel again.
- Turkish wording across the browser and Settings, and menus and prompts that were still in English.
- The workspace dialog keeps its round corners when it scrolls, also where scrollbars always show.
- Much lower memory use on the first start. uBlock Origin is updated to 1.78.0, which replaces a very large malicious-site list with a compact one, starter workspaces open their first tab only when you visit them, and the unused preloaded new tab page is off.

---

## [0.5.0] - 2026-12-14

### Security

- Based on Firefox ESR 153.9.0esr.

### Added

- Liquid Glass window material across browser surfaces with tint opacity, gradients, and macOS vibrancy.
- Redesigned Settings around a Control Center overview hub.
- Dynamic Material app icon variants with manual and automatic color modes.
- Peek: preview links in a card over the current page.
- Mini Window: open links from external apps in a compact window.
- Automatic archiving for unused tabs, sidebar media controls for background tabs, and tab previews on hover.
- Session continuity to pick up where you left off and reopen closed tabs from the sidebar.
- Widevine DRM defaults and notification bar support on desktop.
- Hilal Bug Reporter, a separate app for Windows, macOS and Linux that collects the details needed to fix a problem, takes your notes and screenshots, and sends the report encrypted or as a file you share yourself. Get it from the website's Report a bug page, which Help > Report a Problem now opens.
- Middle-click to close tabs in the Hilal sidebar and hide the toolbar in both Compact Mode layouts.

### Fixed

- Windows browser process is now branded as `hilal.exe`.
- The AppImage keeps one profile when Hilal is the default browser and a link opens it, instead of starting with a new, empty profile.
- Disabled Firefox's profile backup service via policy in the Flatpak package so `BackupService` no longer logs startup errors when `xdg-documents` is not mounted.

---

## [0.4.0-alpha.5] - 2026-12-05

### Added

- Customize the new-tab background, clock, shortcuts and quick links.
- Choose which Arc profile and data to import on macOS and Windows.
- Translation scaffolding and coverage reports for contributors.

### Fixed

- The address bar honors private search and suggestion settings.
- Workspace tabs require a valid container. A failed tab move preserves the original tab and its history.
- Late suggestions no longer reopen dismissed search results.
- A failed wallpaper import preserves the previous image.
- The sidebar does less work when opening or updating many tabs.
- Download progress and browser toolbar warnings stay visible.
- Tab groups, menus, and dialogs animate when closing and respect reduced motion.

---

## [0.4.0-alpha.4] - 2026-11-29

### Security
- Based on Firefox ESR 153.8.0, which carries Mozilla's security fixes of 2026-11-24.
- Private windows no longer share or record workspaces, so the sites they visit are not remembered.
- Shared Boosts can no longer load resources on the site they style, and Boosts only accept messages about the sender's own site.
- The new tab page has a Content Security Policy.
- Add-on signing can no longer be turned off through policies.json.

### Added
- Import from Arc on macOS and Windows: each Space becomes a workspace with its pinned tabs, Favorites become pinned tabs, and the whole sidebar is also saved as bookmarks with its folders. Bookmarks, history and passwords come over too.
- A Material toolbar editor: Customize toolbar now opens Hilal's own editor under the top bar.
- The tab lists work with the keyboard (arrow keys, Home, End, Enter, Delete), and tabs show page loading.
- Install and update Hilal with Scoop on Windows and Homebrew on macOS. Hilal's own updater is turned off when a package manager updates it.
- Package manifests for the AUR and winget, made for every release and install-tested on their own OS.
- The welcome screen's logo flips when you hover over it (thanks to @AtaberkCelil).

### Changed
- Balanced protection keeps everyday sites working again: copy and paste events, saved passwords, the disk cache and soft-fail certificate checks are back on.
- Unknown !words in the address bar are searched as typed instead of being dropped.
- Both tab lists show mute buttons and the pinned state.
- Toolbar controls stay reachable in narrow windows.
- The main menu fits its labels and can be used with the keyboard.
- The Flathub listing describes Hilal's current features.

### Fixed
- Find in page (Ctrl+F / Cmd+F) is full width again instead of collapsing.
- The extensions button opens the extensions panel again.
- Page popups no longer get the Hilal shell.
- Restored tabs stay in the workspace they were saved in.
- The clock and shortcut shapes on the new tab page are drawn again, and AM/PM stays with the clock.
- No more errors when a tab closes while its boost is being looked up.

---

## [0.4.0-alpha.3] - 2026-11-11

### Security
- Based on Firefox ESR 153.7.0, which carries Mozilla's latest security fixes.
- Google Safe Browsing protection against phishing and malware is on in every package.
- Extreme privacy turns on Firefox's fingerprinting resistance.
- Every new ESR point release is detected within a day and built and tested automatically.
- Every build is tested to update from the previous release through Hilal's own updater.

### Added
- Hilal's own Material 3 Expressive menu replaces Firefox's app menu.
- Sidebar and tab settings: tab layout, density and which sidebar buttons show.
- The bookmarks and history panels are back in the rebuilt sidebar.
- Automatic Boosts and browser colors that follow the website you are on.
- The downloads button opens the downloads panel.

### Changed
- Material 3 Expressive design across the browser: the top bar, sidebar, new tab page, settings, About dialog, Firefox's own panels and dialogs, site information and downloads panels, the Library window, Add-ons, passwords, and error and info pages.
- The new tab page and the active workspace use Material 3 Expressive shapes.

### Fixed
- Hilal's Turkish strings are restored and every new string is translated.
- The Hilal shell keeps starting when one of its startup steps fails.
- The logo stays readable in light mode.
- The bookmark panel's fields no longer touch its edges.

---

## [0.4.0-alpha.2] - 2026-11-06

### Added
- Updates are signed with Hilal's own keys and checked before they install, on Linux, macOS and Windows.
- Safe Browsing protection is built in when a Google Safe Browsing key is configured for the build.

### Changed
- Turkish is built into the browser instead of shipping as a separate language pack, so it works out of the box.
- The Linux and Flatpak app ID is now io.github.VastSea0.Hilal.
- RLBox library sandboxing is turned back on.
- The policies and uBlock Origin ship in every package.
- Every release is built and UI-tested on Linux (X11 and Wayland), macOS and Windows before it is published.

### Fixed
- The window buttons show on Windows and Linux.
- The website download dialog lists only installable files.
- The Windows release files are named after Hilal.

---

## [0.4.0-alpha.1] - 2026-11-01

### Added
- Boosts are back, rebuilt from Zen Browser's Boosts (MPL 2.0). Per site, you can recolor a page without touching its images, invert it, change its contrast, brightness and saturation, set its font, text size and case, hide elements with Zap, keep only what matters with Focus, and add your own CSS. Open them with the bolt button in the address bar.
- Boosts can be shared as a link, and opening a shared link in Hilal offers to add the Boost. Boosts can also be exported and imported as files.
- Night-only Boosts apply only while Hilal is in dark mode.

### Changed
- The desktop browser is now based on Firefox ESR 153.5.1 instead of Nightly snapshots, so it receives a year of security and stability fixes through small ESR updates.
- New Material 3 Expressive shell with its own top bar, address bar, and vertical or horizontal tabs. The address bar follows Firefox's loading and privacy rules, site information and permission prompts open from it, and the downloads button and main menu are in the toolbar.
- The welcome screen is now a short setup flow.
- Shell labels and tooltips are localized.
- Lepton (Firefox-UI-Fix) is reduced to its icon rules.
- Compact mode is rebuilt for the Material shell.

### Fixed
- The shell hides during fullscreen video.
- Private windows are marked in the shell and keep an empty address bar.
- The tab context menu opens at the pointer.
- Tab and reload shortcuts use Firefox's own commands.

### Removed
- The Tahoe theme and transparent macOS chrome.

---

## [0.3.0-alpha.6] - 2026-06-21

### Added
- Integrated zoom-aware scroll reflection and automatic background synchronization updates for Tahoe mode.

---

## [0.3.0-alpha.5] - 2026-06-16

### Fixed
- Fixed release workflow build and packaging configurations for Linux (AppImage dependency resolution) and Windows (MozillaBuild Python execution pathway).

---

## [0.3.0-alpha.4] - 2026-06-16

### Added
- **Tahoe Safari-Inspired Shell**: Introduced Safari-style vertical and horizontal sidebar layout options, custom page-bleed parameters, and synchronized underlap offsets.
- **Dynamic Scroll Reflection**: Added content scroll reflection backgrounds for Tahoe mode using WindowActor signaling and canvas snapshotting.
- **Hilal Boosts (Site Customizer & Element Zapper)**: Integrated interactive tools for custom website style customizers and dynamic element removal.
- **Workspace Reordering**: Added drag-and-drop workspace sorting, tab-to-workspace drop support, and workspace context-menus.
- **Custom Keyboard Shortcuts Table**: Replaced static JSON override files with preference-based shortcut storage and built a settings UI panel.
- **Onboarding Personalization**: Rewrote onboarding welcome stages, persistent container configuration, and welcome layout presets.

### Changed
- **V2 Classic Slide-Up Toolbar**: Switched compact toolbar hide behaviors to slide-up layout animations with centered browser chrome controls.
- **macOS Window Integration**: Constrained native traffic lights layout positioning in compact sidebar/toolbar modes to prevent control overlaps.

### Fixed
- **Compact Layout Transitions**: Fixed URL bar ghosting, layout heights, and icon flickering during transitions.
- **Onboarding Duplicate Pins**: Prevented duplicate pinned site creation when finalizing the onboarding flow.

---

## [0.2.0-alpha.5] - 2026-05-29

### Added
- **Compact Mode with Auto-Hide Sidebar**: Added a hover-triggered compact sidebar, floating overlay mode, auto-hide controls, and workspace preference bindings.
- **Firefox-UI-Fix Integration**: Added Firefox-UI-Fix CSS, sync scripts, Hilal overrides, and preference toggles.
- **Sidebar Layout Redesign**: Changed tab sizing, pinned-tab grid layout, sidebar theme rules, and slotted tabstrip integration.
- **Language Selection Support**: Added `0020-hilal-language-selection.patch` for browser language preferences and Turkish language pack integration.
- **Update Signature Checks**: Added update signature verification and channel handling for unsigned MARs in development builds.
- **Custom About Dialog Links**: Updated the About dialog with Hilal project resource links and custom Help/Feedback dialog link integration.
- **Sidebar Footer & Custom Shortcuts**: Added sidebar footer and custom shortcut preferences with favicon support from Firefox's page-icon cache.
- **Production Signing Scripts**: Added macOS code signing, notarization scripts with NSS setup, key rotation, and CI secret integration.
- **Flatpak Build Support**: Added Flatpak build scripts, manifest, and desktop integration files.

### Changed
- **Compact Mode Workspace Handling**: Changed initial page handling, sidebar item state, and session state logic for compact mode.
- **Privacy & Workspace Handling**: Added container site-data cleanup on deletion, workspace tab group collapsing, and state synchronization changes.
- **Patch System Refinements**: Refactored workspace context isolation, bang customization, and localization patches.

### Fixed
- **Compact Mode Toolbar Transitions**: Enforced CSS visibility and transform properties for compact mode toolbar transitions.
- **Sidebar Button Behavior**: Resolved compact mode button opening history panel instead of sidebar toggle.
- **First-run Crashes & Layout**: Fixed startup sessionstore crashes and incorrect welcome screen rendering.

---

## [0.2.0-alpha.4] - 2026-05-26

### Added
- **Workspace-Specific Bookmark Folders**: Each workspace now has a dedicated bookmark folder for context-isolated bookmarking, with URL filtering tied to the active workspace.
- **Bang Customization UI**: Added a Bangs settings panel in Hilal Preferences for default bangs and custom trigger, search URL, and home URL entries.
- **Bang Fallback**: Routed unknown bangs to DuckDuckGo's bang handler (`https://duckduckgo.com/?q=!bang+query`).
- **Dynamic Sidebar Shortcut Favicons**: Custom sidebar shortcuts now display favicons fetched from Firefox's `page-icon:` cache instead of performing a live web request, preserving privacy.
- **Full Localization of Preferences and Welcome Screen**: All hardcoded label strings in the preferences panel and welcome screen have been replaced with Fluent `data-l10n-id` bindings and new FTL definitions.

### Changed
- **Firefox Upstream Sync**: Updated the Firefox base to version `153.0a1` (upstream commit `f596fa5fe90d`).
- **Patch Apply Checksum Validation**: `scripts/apply.sh` now computes a content hash of the entire patch series and skips re-applying patches if nothing has changed, speeding up incremental builds.
- **Hilal Preferences UI Reorganization**: Sidebar, workspace, privacy, and UI fix preference modules have been refactored into separate, focused blocks within `hilal.inc.xhtml`.

### Fixed
- **Workspace Tab Operations in Customization Mode**: Prevented workspace tab move/retarget operations from running while the browser is in sidebar customization mode, which could corrupt tab state.
- **Patch Apply Conflicts**: Fixed a line-offset conflict in `0016-hilal-bang-customization.patch` caused by duplicate Fluent string definitions already introduced by `0005-hilal-l10n.patch`.
- **Website TypeScript Compilation**: Fixed a `Cannot find namespace 'React'` TypeScript compiler error in `www/src/App.tsx` by adding the React namespace import.
- **macOS Window Margins**: Adjusted macOS window margins and eliminated stacked paddings that were causing visual misalignment.

---

## [0.2.0-alpha.3] - 2026-05-24

### Added
- **Dynamic Firefox-UI-Fix Preferences Integration**: Integrated the Firefox-UI-Fix suite with dynamic options in the Settings UI (preferences page).
- **Desktop Application Update Plumbing**: Enabled Firefox's desktop updater for Hilal builds, bundled a Hilal `AppUpdateURL` policy, and added a helper for creating complete MAR updates.
- **Website Release Surface**: Added platform-aware latest release cards, visible changelog notes, release metadata JSON, and a Firefox updater XML route.
- **Onboarding Welcome Screen**: Added a first-run welcome overlay.
- **Bangs Search Fallback Control**: Prevented unknown bangs from redirecting to DuckDuckGo.
- **uBlock Origin Pinning & Verification**: Hardened uBlock Origin default installation by pinning to `1.57.2` with SHA-256 checksum verification during environment setup.
- **Container Site-Data Deletion**: Purged container site data when a workspace is deleted.
- **Browser Test Profile & Audit Report**: Added a developer test profile, preference test tooling, and a workspace audit report.

### Changed
- **Website/www Security Update**: Upgraded the website to Next.js `16.2.6`, next-intl `4.12.0`, React `19.2.6`, and TypeScript `6.0.3`; migrated middleware to `proxy.ts` and fixed React hydration warnings.
- **Refactored Workspace Patches**: Modularized the workspaces codebase and refactored core workspace preference structures.

### Fixed
- **Privileged Scheme Protection**: Fixed container retargeting issues by preventing navigation to privileged browser schemes (e.g. `about:config`, `chrome://...`).
- **uBlock Startup Load**: Fixed an issue where the pre-installed uBlock Origin extension would not load or scan immediately upon browser startup.
- **CSS Preference Discarding**: Resolved a styling discard bug in UI fixes by switching to native media query preference syntax.
- **Workspace Tab Group Collapsing**: Collapsed empty tab groups in workspace view.
- **First-run Crashes & Assets**: Fixed startup sessionstore crashes and incorrect welcome screen layout rendering, SVG icon paths, and branding logo display.

---

## [0.2.0-alpha.2] - 2026-05-19

### Added
- **Browser-wide Bangs! Support**: Direct search redirection (e.g., `!g` for Google, `!yt` for YouTube, `!w` for Wikipedia, `!gh` for GitHub) typed directly in the address bar, with automatic fallback to DuckDuckGo for any unknown bangs.
- **Default uBlock Origin Bundling**: Pre-installed the uBlock Origin adblocker extension by default on all profiles. The extension XPI is fetched automatically during the environment apply phase.
- **Preferences for Pinned Tabs & Tab Groups**: Settings in the Preferences page to configure whether pinned tabs and tab groups are visible across all workspaces (public) or specific to the active workspace.

### Changed
- **Sidebar Labels**: Hid workspace names in the sidebar and kept square workspace buttons.
- **Display Version Update**: Set the user-facing browser version identifier to `0.2.0-alpha.2` in `version_display.txt`.

---

## [0.2.0-alpha.1] - 2026-05-19

### Added
- **Next.js Project Integration**: Initialized website project structure with Next.js, Tailwind CSS, and internationalization (i18n) support.
- **Unified Logo Component**: Extracted the browser logo into a reusable website component.

### Changed
- **Workspace UI Refinement**: Restricted the workspace selection bar to a single horizontal row with a fading scrollable layout to prevent line wrapping.
- **Emoji Picker Support**: Switched to an emoji picker for workspace configuration and hid labels for inactive workspaces.
- **Badge Removal**: Removed the tab count badge indicator from the active workspace.

### Fixed
- **Container Retargeting issue**: Fixed an issue where new blank tabs redirected to `about:blank` instead of `about:newtab` during container retargeting.
- **Workspace Core Refactoring**: Added structured schema validation and changed container integration code paths.

---

## [0.1.0] - 2026-05-12

### Added
- **Transparent macOS Chrome**: Implemented native macOS glass vibrancy and transparent chrome surfaces (`VibrancyManager` integration).
- **Hilal Workspace System**: Initial implementation of containerized workspaces with emoji representation.
- **Sidebar & Vertical Tabs**: Turned on vertical tabs and the compact sidebar by default.
- **Privacy Hardening**: Changed default privacy preferences and telemetry blocks.
- **Windows Build Support**: Added Windows PowerShell build scripts (`build-windows.ps1`), cross-platform CI/CD mozconfigs, and detailed Windows build documentation.
- **Rebranding**: Complete branding overhaul of the browser to Hilal/Hüma Browser.

---
