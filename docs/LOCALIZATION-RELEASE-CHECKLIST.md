# Localization Release Checklist

Use this checklist before publishing a release with more built-in locales.

## Before Building

1. Confirm the release locale set in `changes/browser/locales/locales.json`
   under `"shipped"` (or override for a one-off build with
   `export HILAL_LOCALES="tr,de,fr"`).

2. Check Hilal custom translation coverage and placeholder parity:

   ```bash
   python3 scripts/check-locales.py --android
   python3 scripts/l10n-stats.py --check-docs
   ```

3. Fetch official Firefox locale files and merge Hilal custom strings (for local
   builds; CI runs this automatically in `scripts/ci/build.sh`):

   ```bash
   scripts/setup-locales.sh
   ```

4. Review the repo diff. Locale changes should normally include:

   ```text
   changes/browser/locales/locales.json
   changes/browser/locales/<locale>/
   android/app/src/main/res/values-<qualifier>/strings.xml
   docs/TRANSLATING.md
   README.md
   ```

## Smoke Checks

1. Build the browser package for the target platform.
2. Launch a clean profile.
3. Open Settings > Hilal Preferences > Language Selection.
4. Confirm bundled locales appear in the dropdown.
5. Select each release locale once and restart when prompted.
6. Confirm Hilal-specific screens do not show raw Fluent IDs.

## Packaging Notes

- Linux release artifacts should include the tar.gz package and AppImage.
- Windows release artifacts should include the installer and zip package.
- `scripts/setup-locales.sh` fetches the firefox-l10n revision pinned in
  `engine/browser/locales/l10n-changesets.json`, so translations match the
  Firefox version.
