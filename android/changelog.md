# Changelog of Hilal for Android

Each version is one `android-v*` tag. The website shows this file, and the
section of a version is the text of its GitHub release.

## [2.4.0] - 2026-12-28

### Added

- A site without HTTPS shows a warning, and you can open it anyway. Until now such sites did not open at all.
- Fields for a date or a time on websites open a picker.
- Undo after closing all tabs, or after deleting a folder with its tabs.
- Keyboard shortcuts for the next and the previous workspace.
- Websites can ask to connect to devices on your network. Until now they were refused without a question.

### Changed

- Websites are shown by the engine of Firefox 162, with the security fixes of the last four months. It does not refuse cookie banners for you, because Firefox no longer has that function.
- Nearly all of the app is new, with about half as much code. The solid and the glass style now have the same menus, lists and buttons.
- Hilal asks before a website opens another app.
- Boosts recolor a site exactly as on the desktop, and their editor leaves the page in view.
- A shared Boost is always a short link, and opening one takes you to its site.
- Protection levels change at once, without a restart. Balanced also protects against fingerprinting, and Strict no longer breaks sign-ins that use another site. If you use Strict or Maximum, you have to sign in to websites once more after this update.
- The welcome is one page instead of a tour, and the history is sorted by day.
- On wide screens tabs are in a sidebar or in a strip along the top, no longer in both.
- While live updates are off, nothing is downloaded and nothing of them is used.

### Fixed

- Open tabs could get lost when the app was closed at the wrong moment.
- Add-ons run in a process of their own. A busy one made the whole app stop or close.
- uBlock Origin often blocked nothing for minutes after a start, because a list that it had downloaded had grown to 1.8 million addresses. The new uBlock Origin uses a shorter one.
- The app could crash when you swiped back while a dialog or a menu was closing.
- A page that crashed was loaded again and again. Now you decide when to try again.
- Closing all tabs loaded each of them once more.
- Downloads from a workspace with logins of its own were not signed in.
- Many downloads had a wrong name: “Report 2.1.pdf” became “Report 2.bin”.
- Saving a picture that is part of the page itself closed the app.
- Deleting a running download did not stop it.
- Pages in the history had the title of the page before them.
- Turning the color wheel of a Boost stopped after the first step.
- With buttons instead of gestures at the bottom of the phone, the end of a page was hidden.
- Site information did not show the permissions of workspaces with logins of their own.
- A keyboard shortcut of your own did nothing when another action had the same keys.
- The app stayed on its first screen when the engine could not start.
- The parts of an address could switch places on phones set to a language that is written from the right.

## [2.3.1] - 2026-12-08

### Fixed

- Version 2.3.0 closed right after it was opened.

## [2.3.0] - 2026-12-08

### Added

- Boosts work as on the desktop: several named Boosts per site, the color wheel, Smart Invert, fonts, text size and case, zapping, focus and custom CSS. Share them with a link, or let Automatic Boosts adapt sites to your colors.
- Each workspace can recolor the whole app. The color can also come from your wallpaper or from the site you are on.
- Pinned tabs, and tab folders with a color that can be shared between workspaces.
- Split View shows two tabs side by side or one above the other.
- Compact Mode, an address bar at the top or at the bottom, and a sidebar with vertical tabs for tablets and foldables.
- The address bar finds open tabs and workspaces and runs commands and bangs.
- A short tour at the first start, a language setting, bookmark folders, and shortcuts for hardware keyboards.

### Changed

- Hilal no longer sends usage statistics, and Mozilla's reports, studies and background connections are turned off.
- Search suggestions and live updates are off until you turn them on.
- The protection levels now also cover the engine, permissions and the history.

## [2.2.0] - 2026-11-28

### Added

- Desktop site per tab, and pull to refresh.
- Popups and badges of add-ons in the page menu.
- Site information behind the lock icon: certificate, blocked trackers, exceptions, permissions and cookies.
- The protection levels Balanced, Strict and Maximum, and a screen lock for private tabs.
- Clear only the browsing data you choose. Search and edit history and bookmarks, and import or export bookmarks as HTML.
- Custom search engines and bangs.
- The first Boosts: dark mode, text size, custom CSS and an element zapper per site.

### Changed

- Based on GeckoView 153.
- Liquid Glass takes much less work to draw.

## [2.1.0] - 2026-11-15

### Added

- A new tab page of your own: backgrounds or a wallpaper with dimming and blur, a logo, greeting or clock, shortcuts you can add and sort, and sections you can hide.

### Changed

- Liquid Glass bends and blurs the page behind it.

### Fixed

- Bottom sheets no longer fight with the page over a drag, and they scroll more smoothly.

## [2.0.0] - 2026-10-30

### Added

- A new app, rewritten from scratch in Material 3 Expressive.
- Gestures on the address bar: swipe sideways to switch tabs, swipe up for the tab overview, long press to paste, copy or share. The bar hides while you read.
- History, bookmarks and open tabs survive a restart.
- Downloads keep the site's login and land in the Downloads folder.
- Sites can ask for location, camera, microphone and notifications.
- Add-ons ask before they get new permissions. uBlock Origin is included.
- Website dialogs, sign-in prompts, dropdown menus and file uploads.
- Light, dark and wallpaper colors, and optional dark websites.

### Security

- Private tabs never ask for search suggestions.

## [1.0.0] - 2026-09-09

### Added

- The first Android version, built on GeckoView: private browsing, workspaces with emoji, bangs, history and bookmarks, in English and Turkish.
