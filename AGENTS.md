# Hilal Browser — Agent Instructions

Hilal is a set of changes on top of Firefox ESR, not a fork. Stay as close to
upstream as possible.

## Project Structure

There are two trees:

1. **This repository** is the source of truth. `changes/` holds everything that
   makes Hilal different from Firefox.
2. **`engine/`** is the full Firefox checkout with `changes/` applied. It is
   gitignored here and has its own Git history.

```
hilal-browser/
├── changes/       # .patch files edit Firefox files; every other file is copied
│                  # to the same path in engine/. Hilal's own code is in
│                  # browser/components/hilal/
├── upstream.lock  # the Firefox ESR commit that changes/ belongs to
├── bin/hil        # moves changes between changes/ and engine/
├── mozconfigs/    # build options: local builds and one file per CI target
├── scripts/       # localization, packaging, release and CI scripts
├── android/       # the Android app
├── reporter/      # the bug reporter app
├── www/           # the website, update server and Boost sharing
└── engine/        # (gitignored) Firefox
```

## Editing Source Code

**Always edit inside `engine/`**, then bring changes back into this repo:

```bash
# 1. Edit files in engine/, then build and test there.
# 2. Write the edits back and review them:
bin/hil refresh
git diff
```

| Goal | Command |
|------|---------|
| Check out the pinned Firefox | `bin/hil setup` |
| Put `changes/` on top of it | `bin/hil apply` |
| The same, discarding edits in `engine/` | `bin/hil apply --force` |
| Write edits in `engine/` back to `changes/` | `bin/hil refresh` |

- Prefer a new file over a patch, and a small patch over a copy of an upstream
  file. A new file never conflicts when Firefox changes.
- Each Firefox file belongs to exactly one patch. The text above the first
  `diff` line of a patch says why it exists; `bin/hil refresh` keeps it.
- Every English string needs a translation in the other folders of
  `changes/browser/locales/`; `scripts/l10n.py check` finds missing ones.

[docs/WORKFLOW.md](docs/WORKFLOW.md) has the details, including how to resolve
conflicts after moving to a new Firefox release.

## Build & Test

Run these in `engine/`:

- Build: `./mach build`
- Front-end only (faster): `./mach build faster`
- C++/Rust only: `./mach build binaries`
- Run: `./mach run`
- Tests: `./mach test --auto`
- Format modified files: `./mach format`
- Check Hilal's code, as CI does: `./mach lint -l eslint browser/components/hilal`

CI builds one target with `scripts/ci/build.sh linux|macos|windows`.

## Zero-Cost Rule

Hilal is built, tested, signed and shipped without spending money. The
maintainer has no Apple Developer account, no paid certificates and no
servers. Every proposal must keep it that way:

- Builds and tests run on free GitHub-hosted runners (the repo is public).
  macOS and Windows are cross-compiled on Linux, as Mozilla and Zen do.
- Downloads are hosted on GitHub Releases; the update endpoint runs on the
  Vercel free tier (`www/api/update.ts`).
- Updates are signed with self-made keys (`docs/RELEASING.md`).
- macOS builds are ad-hoc signed. Windows signing may only come from a free
  program such as SignPath Foundation.
- Do not add a dependency on a paid service, a self-hosted server or a
  machine the maintainer has to keep running.

Priority is Linux first (the open source community), then macOS and Windows,
but a change is only done when it works on all three.

## Testing Without a Local Machine

The maintainer cannot build or test on their own machines, so CI is the test
lab. `.github/workflows/ci.yml` builds every push to main for all three
platforms and tests each package on its own OS (Linux under X11 and Wayland).
The tests are in `scripts/ci/smoke/`: they start the browser and use it with
real clicks and keys. `scripts/ci/ui-smoke.py` runs them, here too if there is
a built browser. When you change something users see:

- Add or extend a test for what you changed.
- Look at the screenshots of the CI run (`gh run download <id> -n ui-smoke-<os>`)
  before saying a change works on an OS.
- To rerun only the tests against an earlier build, dispatch ci.yml with
  `reuse_build_run=<run id>`.
- Packages that pass are published as the `nightly` pre-release for human
  testers. Releases (`v*` tags) go through the same pipeline.

## Code Style

- **No emoji** in code, commits, or documentation.
- Comment only non-obvious logic; do not narrate code.
- Follow upstream Mozilla conventions for the language you're working in.
- **Animation symmetry:** Anything that opens with an animation must close with a matching one. Use a CSS transition with `@starting-style` and `allow-discrete` (see `content/window/forms.css`), so that no script has to wait. If one has to, wait for `getAnimations()` to finish (see `HilalPeek.sys.mjs`), never for an `animationend` that may not come. Turn both animations off under `@media (prefers-reduced-motion: reduce)`.

## Commit Rules

- Commit in **this repo**, not in `engine/`. The `engine/` directory is gitignored.
- Commit one logical change per commit with a short, descriptive subject line.
- Never commit the `engine/` directory or build artifacts.
- Review regenerated patches with `git diff` before committing.
- Do **not** append "Generated with Devin" or automated "Co-Authored-By" trailers to commits.

## Searching the Firefox Tree

The `engine/` directory is a massive repository. Use `searchfox-cli` for efficient cross-reference searches instead of blind `rg` or `grep`:

```bash
searchfox-cli --define 'SomeClass::SomeMethod'
searchfox-cli --id SomeClass -l 100 --cpp
searchfox-cli --path browser -q 'some string'
```

Only use local `rg`/`grep` for searching files that have definitely changed locally.

## Important Notes

- Never submit patches to Phabricator or push to upstream without explicit user approval.
- Do not run slow commands like `./mach test` piped through `tail`/`grep`/`head`. Redirect to a temp file and read selectively.
