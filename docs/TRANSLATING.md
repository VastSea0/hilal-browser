# Translate Hilal

Mozilla translates Firefox. This repository holds only the strings that Hilal
adds, so a translation is a few hundred short texts. You do not have to build
the browser.

Before you start, look for your language in the
[translation issues](https://github.com/VastSea0/hilal-browser/issues?q=is%3Aissue+label%3Atranslation)
and open one if there is none. For a few corrections, edit the file on GitHub and
open a pull request.

Use the language code that
[Mozilla uses](https://github.com/mozilla-l10n/firefox-l10n), such as `de`,
`es-ES` or `pt-BR`. The examples below are for German.

## Desktop

Copy the folder `changes/browser/locales/en-US` to `changes/browser/locales/de`
and translate the text in its files. They are written in
[Fluent](https://projectfluent.org/fluent/guide/):

```ftl
# Variables:
#   $current (Number) - the step being shown
#   $total (Number) - the number of steps
hilal-welcome-step = Step { $current } of { $total }
hilal-newtab-search-submit =
    .title = Search
    .aria-label = Search
```

Translate what comes after `=`. Keep the names in front of it, everything in
braces, and the four spaces before a line that starts with a dot.

## Android

Copy `android/app/src/main/res/values/strings.xml` to `values-de/strings.xml`
(`values-pt-rBR` for `pt-BR`) and delete the lines with `translatable="false"`.
Keep placeholders such as `%1$s`, and write an apostrophe as `\'`.

Then add the language to `res/xml/locales_config.xml` and to the list in
`SettingsScreen.kt`.

## Website

Copy `www/src/i18n/en.ts` to `www/src/i18n/de.ts`, translate the texts in quotes
and add the language to `LANGUAGES` in `www/src/i18n/index.tsx`.

## Check it

```bash
python3 scripts/l10n.py check
```

This finds missing strings and placeholders in the desktop and Android files. The
website reports its own with `npx tsc --noEmit` in `www/`. CI runs the first check
on every pull request.

A language is part of the next build as soon as its folder is merged. To try it
in a build of your own, see [WORKFLOW.md](WORKFLOW.md).
