# Roadmap

Hilal should be a stable, free browser that you can make your own. Trust comes
before features, so the order is: stay secure, reach people, then stand out.
What is already released is in the [changelog](../changelog.md).

## Next release: every detail in its place

- [x] Bring back Hilal's own way to customize the toolbar.
- [x] Line up the sidebar in every layout and size, and move it softly.
- [x] Give Settings an overview and one look on every page.
- [ ] Move to hilalbrowser.com.

## Released: a solid base

- [x] Show Firefox's own window, tabs, toolbars and menus in Hilal's look,
      instead of drawing a copy over them.
- [x] Rewrite workspaces, Boosts, the new tab page, the welcome page and
      Settings on top of it.
- [x] Rewrite the Android app and try it on an emulator in CI.
- [x] Test with real clicks and keys on Linux, Windows and macOS.
- [x] Release it for the desktop (0.6.0).
- [x] Release it for Android (2.4.0).

## Stay secure

- [x] Look for a new Firefox ESR and a new GeckoView every day, test them in CI
      and open an issue (`.github/workflows/engine-watch.yml`).
- [x] Test in CI that the latest release can update itself to each new build
      (`scripts/ci/update-test.py`).
- [x] Google Safe Browsing on the desktop, and three
      [levels of protection](PRIVACY_LEVELS.md).

## Reach people

- [x] Packages for Scoop, Homebrew, winget, the AUR and Flatpak, made for every
      release and install-tested in CI ([PACKAGING.md](PACKAGING.md)).
- [x] Bring Spaces, pinned tabs and Favorites over from Arc.
- [ ] Publish on Flathub, in the AUR and in winget.
- [ ] Sign Windows builds through SignPath Foundation.

## Stand out

- [x] Boosts that look the same on the desktop, on Android and on the website.
- [x] Split view and Peek.
- [ ] More languages ([TRANSLATING.md](TRANSLATING.md)).

## Known gaps

- [ ] A long download on Android can stop while Hilal is in the background.

## Always

- CI builds stay short. Expensive checks run beside the other tests or only for
  releases, never in front of the build.
- Nothing costs money (see the Zero-Cost Rule in `AGENTS.md`).
