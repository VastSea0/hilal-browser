# Localization Workflow

Hilal builds its translations into the browser (a multi-locale build), using
Firefox's official translations plus Hilal-specific UI strings. They are not
shipped as language pack add-ons, because release builds only load signed
langpacks. The browser follows the operating system language when a matching
built-in locale exists. Without a matching bundled locale, Firefox falls back to
`en-US`.

The default is controlled by:

```js
pref("intl.locale.requested", "");
```

Users can choose a language in Settings > Hilal Preferences > Language
Selection. Firefox applies the selection through its multilingual restart flow.

For contributor instructions (no Firefox build required), see
[docs/TRANSLATING.md](TRANSLATING.md).

## Source of Truth and Registry

- **English source strings (`en-US`)**:
  - Desktop: `changes/browser/locales/l10n.patch` and
    `changes/browser/locales/en-US/browser/hilal-boosts.ftl`
  - Android: `android/app/src/main/res/values/strings.xml`
  - Website: `www/src/i18n/en.ts`
- **Locale registry**: `changes/browser/locales/locales.json` lists language
  metadata and the `shipped` array of desktop locales packaged by default in CI
  (`scripts/ci/build.sh`).

## Quick Start

Set up one or more official Firefox locales in `engine/` and merge Hilal's
custom overlays:

```bash
scripts/setup-locales.sh tr de fr
```

Or use an environment variable when repeating the same set:

```bash
HILAL_LOCALES="tr,de,fr" scripts/setup-locales.sh
```

The setup script fetches official Firefox translations from
`mozilla-l10n/firefox-l10n` (pinned to the revision in
`engine/browser/locales/l10n-changesets.json`), copies them into
`engine/browser/locales/<locale>/`, and merges Hilal custom strings from
`changes/browser/locales/<locale>/`.

## Adding A Language

1. Scaffold the translation files from English (`en-US`):

   ```bash
   python3 scripts/init-locale.py de
   # Or include Android and Website:
   python3 scripts/init-locale.py --all de
   ```

2. Translate the generated files under `changes/browser/locales/de/browser/`
   (and Android/Website if included).

3. Validate coverage, Fluent variables, and Android XML format specifiers:

   ```bash
   python3 scripts/check-locales.py --android de
   ```

4. Refresh the translation counts and percentages in `docs/TRANSLATING.md` and
   `README.md`:

   ```bash
   python3 scripts/l10n-stats.py --update-docs
   ```

5. Fetch official Firefox locale files and merge Hilal custom strings into
   `engine/`:

   ```bash
   scripts/setup-locales.sh de
   ```

6. Test packaging locally after `./mach build`:

   ```bash
   (cd engine && ./mach package-multi-locale --locales en-US tr de)
   ```

7. Once the locale reaches 100% desktop coverage and passes review, add it to
   `"shipped"` (and `"locales"`) in `changes/browser/locales/locales.json`. CI
   (`scripts/ci/build.sh`) reads `"shipped"` automatically unless
   `HILAL_LOCALES` is overridden.

## Useful Commands

```bash
# Show translation percentages and string counts across Desktop, Android, and Website
python3 scripts/l10n-stats.py

# Output machine-readable JSON stats
python3 scripts/l10n-stats.py --json

# Verify docs tables are in sync (also run in CI)
python3 scripts/l10n-stats.py --check-docs

# Check all discovered desktop and Android locales
python3 scripts/check-locales.py --android

# Setup and merge all custom locale folders into engine/
scripts/setup-locales.sh
```

If `./bin/hil apply --force` warns that a target locale directory does not
exist, run `scripts/setup-locales.sh <locale>` first. The Firefox l10n files are
large and are intentionally not stored directly in this overlay repo.

## Notes

- The app name stays Hilal. Product branding lives under
  `changes/browser/branding/hilal/locales/en-US/`.
- Missing Hilal custom translations may fall back to English or produce Fluent
  missing-message logs, so run `scripts/check-locales.py --android` before
  release.
- `browser/app/distribution/moz.build` includes bundled language packs with a
  wildcard; new langpack XPI files do not need a manual `moz.build` edit.
