# Changelog

What changed for the people who use Hilal, one line for each change. The website
shows this file, and the section of a version is the text of its GitHub release.
The Android app has its own file, `android/changelog.md`.

## [Unreleased]

### Added

- Import from Zen Browser: bookmarks, history and passwords.

## [0.7.0] - 2026-12-31

### Added

- Customize Toolbar is Hilal's own again. The toolbar and the sidebar stay in their places while you edit them. Drag buttons, click to add or remove them, or do it all with the keyboard. Choose a ready-made toolbar, one of the three layouts, what the sidebar shows and how big everything is. Cancel takes back all of it.
- The size of buttons, tabs and the address bar: Compact, Normal or Touch.
- Settings open with an overview: the layout, the theme, the color of the workspace you are in, the protection level, and the way to everything else that you set up first.
- The command bar for new tabs fades in and out again.
- The sidebar slides out of the window together with the page, folders open and close softly, and tabs make room for each other. All of it stands still if your system is set to reduce motion.

### Changed

- Hilal's website is now hilalbrowser.com. Updates and shared Boosts come from there, and links to the old address still work.
- The address bar is in the middle of the toolbar and no wider than an address needs. Customize Toolbar can make it fill the toolbar.
- Settings have one look on every page: connected rows with the name on one side and a switch, a menu or a few choices on the other.
- Workspaces, tabs, folders and buttons in the sidebar line up in every size. The dot of a tab with something new is in front of its icon.
- Downloads and site information look like the menu: rows with room around them. Menus on Linux are as roomy as on Windows.
- The menu of a workspace says Move left and Move right, as the workspaces are next to each other.
- Panels and menus have a thin edge, so that they stand out from dark pages.
- Themes from addons.mozilla.org color Hilal's new tab page too, and a dark theme makes Settings and other pages of Hilal dark. The picture of a theme fades out in the sidebar. The glass window is not offered while such a theme is on, as it cannot be seen.

### Fixed

- Restore defaults in Customize Toolbar no longer shows the bookmarks toolbar.
- The buttons in the sidebar no longer run away from the mouse when you drag one of them in Customize Toolbar.
- The accent color in Settings is that of your workspace, unless you chose one color for all. The page used to say nothing about it.
- The menu of a page no longer has two lines next to each other, and the add-ons page no longer touches the edge of a narrow window.
- The buttons at the bottom of a hidden sidebar no longer turn into a menu for a moment when it comes back.
- With a theme that you installed, the page no longer shines through the results below the address bar, and the buttons and the name of the workspace can be read on Firefox's Alpenglow.
- The gradients of the glass window can be told apart in dark mode.
- With a theme that you installed, links, the star of a bookmark and the frame of the active page in a split view have the accent color instead of Firefox's blue.
- The new tab page no longer shows an empty clock for a moment on a slow computer.

## [0.6.0] - 2026-12-27

### Added

- More ways to make a workspace yours: 16 colors plus any color you mix, 150 emojis plus any other you type, 32 shapes, and a pad to draw your own.
- Type `!` in the address bar to see all bangs.
- High contrast themes of the system are respected, and so is Increase contrast on macOS.

### Changed

- Hilal now uses Firefox's own window, arranged and colored as Hilal. It used to hide that window and draw a copy of it, which caused most of its problems.
- Three layouts: tabs in the sidebar, tabs and toolbar in the sidebar, or tabs along the top. The layout that showed tabs in two places is gone.
- Customize Toolbar is Firefox's own again, so every button can be moved, those of add-ons too.
- A hidden sidebar or toolbar slides in when you point at the edge of the window.
- Every window has a current workspace of its own. When you close the last tab of a workspace, a new one opens there.
- Hilal's options are in Firefox's Settings where you would look for them, and workspaces have a page of their own. Change keyboard shortcuts on Firefox's page for them. Shortcuts that you had changed are back to their defaults.
- New keys: Ctrl+Alt+Page Down and Page Up switch to the next and the previous workspace, and Ctrl+Alt+B hides the toolbars. On the Mac, it is Cmd+Option.
- Boosts are edited in a card on the page. It offers all your fonts, undoes each zap, and holding Shift zaps everything alike.
- Smart Invert, which makes a light site dark, keeps links and highlighted text readable.
- A shared Boost is offered right on the page of its link.
- Your own bangs are now search engines with a keyword.
- The welcome is a page in a tab, and it comes only at the first start.
- All of Firefox's pages and panels wear the colors of your workspace.
- Mozilla can no longer add parts to Hilal from afar, and Hilal no longer asks it for your country.

### Fixed

- Tabs no longer close and reopen by themselves, pages no longer load twice, and closed tab groups stay closed.
- The last tab of a workspace can be closed or moved to another window without closing the tabs of the other workspaces.
- A tab or split view that you move to another window keeps its page.
- Duplicating a new tab twice in a row no longer closes the browser.
- Opening a tab no longer stops the window for a moment.
- A right-click on a page that is just opening no longer shows a menu with every item there is.
- Much less memory at the first start, and an open new tab page no longer keeps the processor busy.
- Alt and F10 open the menu bar on Linux, and full screen hides all bars.
- On Windows, buttons in the title bar work with one click, and a double click on them no longer resizes the window.
- The downloads button opens the downloads panel again.
- The File menu can close the window in every layout.
- Report Broken Site no longer leaves the menu open over the page it opens.
- Ctrl+Alt+R, or Cmd+Option+R on the Mac, no longer ends and restarts the browser. It was a leftover for developers of Firefox.
- On the Mac, a Hilal that you start from the disk image or from Downloads offers to install itself. Such a copy could forget everything.
- The browser window no longer opens small after the small window for a link was closed last.
- Sites can ask to send notifications and to use your location again.
- Search on the new tab page works, and it keeps your shortcuts.
- Firefox's strict tracking protection is really on, with its exceptions for sites that would break. Settings of Hilal's own had switched it off.
- Hilal no longer says that an organization manages it.
- Settings no longer says that translating pages is blocked.
- Many texts that were still in English are translated into Turkish.

## [0.5.0] - 2026-12-14

### Security

- Based on Firefox ESR 153.9.0.

### Added

- Glass: a translucent window with an adjustable tint, with real glass on macOS.
- Hilal's settings are gathered on one page.
- App icons in several colors, which can follow your accent color.
- Peek opens a link in a card over the current page.
- Links from other apps can open in a small window.
- Tabs you have not used for a while are archived, and tabs that play something get controls in the sidebar.
- Tabs show a preview when you point at them, and the sidebar lists the tabs you closed.
- Protected video and music play once you allow the Widevine module.
- Hilal Bug Reporter, an app for Windows, macOS and Linux that collects what is needed to fix a problem. Find it on the website under Report a bug.
- A middle click closes tabs in the sidebar.

### Fixed

- On Windows, the program is called `hilal.exe`.
- The AppImage keeps its profile when Hilal is the default browser and a link opens it.
- The Flatpak starts without error messages about backups.

## [0.4.0-alpha.5] - 2026-12-05

### Added

- Choose the background, clock, shortcuts and links of the new tab page.
- Choose which Arc profile and data to import on macOS and Windows.

### Fixed

- The address bar follows your settings for private search and suggestions.
- Moving a tab to another workspace never loses the tab or its history.
- Search suggestions no longer come back after you closed them.
- A wallpaper that cannot be read leaves the old one in place.
- The sidebar does less work with many tabs.
- Download progress and warnings stay visible.
- Tab groups, menus and dialogs also animate when they close, and keep still if your system asks for less motion.

## [0.4.0-alpha.4] - 2026-11-29

### Security

- Based on Firefox ESR 153.8.0, with Mozilla's security fixes of November 24.
- Private windows no longer share workspaces, so the sites you visit there are not remembered.
- Shared Boosts can no longer load anything on the site they style.

### Added

- Import from Arc on macOS and Windows: Spaces become workspaces with their pinned tabs, Favorites become pinned tabs, and the whole sidebar is saved as bookmarks. Bookmarks, history and passwords come over too.
- An editor for the toolbar.
- The arrow keys, Home, End, Enter and Delete work in the tab lists, and tabs show that they are loading.
- Install Hilal with Scoop on Windows or Homebrew on macOS.
- The logo on the welcome screen flips when you point at it. Thanks to @AtaberkCelil!

### Changed

- The Balanced protection level lets everyday sites work again: pasting, saved passwords and the cache are back.
- Unknown bangs are searched as you typed them.
- Both tab lists show pinned tabs and a mute button.
- The buttons of the toolbar stay in reach in a narrow window.

### Fixed

- Find in page has its full width again.
- The extensions button opens the extensions panel again.
- Popup windows of websites look like popup windows.
- Restored tabs return to their workspace.
- The clock and the shortcuts on the new tab page have their shapes again.

## [0.4.0-alpha.3] - 2026-11-11

### Security

- Based on Firefox ESR 153.7.0.
- Google Safe Browsing warns of phishing and malware.
- The highest protection level turns on Firefox's resistance to fingerprinting.
- Every new Firefox ESR is noticed within a day, and every build is tested to update from the last release.

### Added

- Hilal's own main menu.
- Settings for the tab layout, the spacing and the buttons of the sidebar.
- Bookmarks and history in the sidebar.
- Automatic Boosts, and browser colors that follow the site you are on.

### Changed

- The Material 3 Expressive look now covers the whole browser, from the toolbar to the Library.

### Fixed

- Turkish texts that had been lost are back.
- The logo can be read in light mode.

## [0.4.0-alpha.2] - 2026-11-06

### Added

- Updates on Linux, macOS and Windows, signed with Hilal's own keys and checked before they are installed.

### Changed

- Turkish is part of the browser instead of a separate language pack.
- Firefox's sandbox for libraries is on again.
- Every package contains uBlock Origin.
- Every release is tested on Linux, macOS and Windows before it is published.

### Fixed

- The window buttons are visible on Windows and Linux.

## [0.4.0-alpha.1] - 2026-11-01

### Added

- Boosts are back, based on those of Zen Browser: recolor a site without touching its pictures, invert it, change its font and text size, hide what you do not need with Zap, keep only what you need with Focus, and add your own CSS.
- Share a Boost as a link or save it as a file.
- Boosts that work only in dark mode.

### Changed

- Hilal is based on Firefox ESR 153 instead of Firefox Nightly, so it gets a year of security fixes on a stable base.
- A new window in Material 3 Expressive with tabs in the sidebar or along the top.
- The welcome screen helps you to set up Hilal in a few steps.

### Fixed

- Full screen videos fill the screen.
- Private windows are marked as such.
- The menu of a tab opens at the pointer.

### Removed

- The Tahoe look and the transparent window on macOS.

## [0.3.0-alpha.6] - 2026-06-21

### Added

- In the Tahoe look, the window reflects the page also while you zoom.

## [0.3.0-alpha.5] - 2026-06-16

### Fixed

- The packages for Linux and Windows are complete again.

## [0.3.0-alpha.4] - 2026-06-16

### Added

- The Tahoe look, inspired by Safari. The window reflects the page as it scrolls.
- The first Boosts: change the look of a site and remove parts of it.
- Drag workspaces to sort them and drop tabs on them. A right click opens their menu.
- Change keyboard shortcuts in Settings.
- Choose a layout on the welcome screen.

### Changed

- In compact mode, the toolbar slides up and leaves room for the window buttons of macOS.

### Fixed

- The address bar no longer flickers when compact mode starts or ends.
- The welcome screen no longer pins sites twice.

## [0.2.0-alpha.5] - 2026-05-29

### Added

- Compact mode: the sidebar hides and comes back when you point at the edge.
- A new sidebar with pinned tabs in a grid and shortcuts of your own.
- Turkish, and a setting for the language.
- A package for Flatpak.
- Updates are checked for their signature.

### Changed

- Deleting a workspace also deletes the data that sites stored in it.

### Fixed

- The compact mode button no longer opens the history.
- Crashes at the first start.

## [0.2.0-alpha.4] - 2026-05-26

### Added

- Every workspace has its own folder for bookmarks.
- Change bangs in Settings and add your own. Unknown bangs go to DuckDuckGo.
- Settings and the welcome screen can be translated.

### Fixed

- Tabs stay in their workspace while you customize the sidebar.
- The margins of the window on macOS.

## [0.2.0-alpha.3] - 2026-05-24

### Added

- Hilal can update itself.
- A welcome screen at the first start.

### Fixed

- uBlock Origin works right after the first start.
- Firefox's own pages no longer open in a container.
- Crashes at the first start.

## [0.2.0-alpha.2] - 2026-05-19

### Added

- Bangs: start a search with `!g`, `!yt`, `!w` or `!gh` to search that site.
- uBlock Origin is included.
- Show pinned tabs and tab groups in every workspace or only in their own.

## [0.2.0-alpha.1] - 2026-05-19

### Changed

- The workspaces stay in one row, and an emoji picker helps to tell them apart.

### Fixed

- New tabs in a workspace show the new tab page.

## [0.1.0] - 2026-05-12

### Added

- The first version: workspaces with their own logins, tabs in the sidebar, stricter privacy settings and a transparent window on macOS.
