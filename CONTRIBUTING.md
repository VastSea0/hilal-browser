# Contributing to Hilal Browser

Thanks for helping. Hilal is a small community project, so focused pull requests
and clear bug reports go a long way.

## Where things live

| Part | Directory | Docs |
| --- | --- | --- |
| Desktop browser (changes on top of Firefox ESR) | `changes/` | [docs/WORKFLOW.md](docs/WORKFLOW.md) |
| Android app (GeckoView, Jetpack Compose) | `android/` | [docs/MOBILE.md](docs/MOBILE.md) |
| Website | `www/` | [www/README.md](www/README.md) |
| Translations | `changes/browser/locales/`, `android/app/src/main/res/values-*`, `www/src/i18n/` | [docs/TRANSLATING.md](docs/TRANSLATING.md) |

## Desktop changes

[docs/WORKFLOW.md](docs/WORKFLOW.md) explains how to build Hilal and how to
change it: you edit and build in `engine/`, then `bin/hil refresh` writes your
edits to `changes/`. Check `git diff` before you commit, so that the commit
contains only your change.

Keep as close to upstream Firefox as possible. Prefer a small patch over copying
a whole upstream file, and do not add a feature that duplicates something
Firefox already does well.

## Android changes

[docs/MOBILE.md](docs/MOBILE.md) says how to build the app and where its parts
are. CI builds every pull request that touches `android/`, tries the app on an
emulator and keeps the APK with the workflow run.

## Translations

You do not have to build anything to translate Hilal or to correct a translation.
See [docs/TRANSLATING.md](docs/TRANSLATING.md).

## Pull requests

- One logical change per pull request and per commit, with a short subject line
  that says what the change does.
- Describe how you tested it. For UI changes, add a screenshot.
- If a change affects what data leaves the user's device, update the privacy
  policy (`www/src/privacy/`) in the same pull request.
- Follow the upstream Mozilla style for the language you are working in. Run
  `./mach format` and `./mach lint -l eslint browser/components/hilal` inside
  `engine/` for desktop code.
- No emoji in code, commit messages, or documentation.

If you use AI tools, you are responsible for every line you submit: read it,
test it, and make sure it matches the surrounding code.

## Reporting bugs and security issues

Open an issue with the bug report template. Report security vulnerabilities
privately as described in [SECURITY.md](SECURITY.md).

## License

By contributing you agree that your contributions are licensed under the
[Mozilla Public License 2.0](LICENSE).
