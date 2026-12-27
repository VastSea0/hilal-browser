# Building and changing Hilal

Hilal is a set of changes on top of Firefox ESR. This repository holds only
those changes, in `changes/`. The Firefox source goes into `engine/`, which has
its own Git history and is ignored here.

## Build it

You need Git, Python 3 and about 60 GB of free disk space. On macOS install
Xcode, on Windows [MozillaBuild](https://wiki.mozilla.org/MozillaBuild) and use
its shell for the commands below. Some paths in Firefox are longer than Windows
allows by default, so run this once in PowerShell as administrator:

```powershell
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
git config --global core.longpaths true
```

Then:

```bash
git clone https://github.com/VastSea0/hilal-browser.git
cd hilal-browser
bin/hil setup          # downloads the Firefox commit named in upstream.lock
bin/hil apply          # puts changes/ on top of it
cd engine
./mach bootstrap       # once per machine; choose "Firefox for Desktop"
./mach build
./mach run
```

The first build takes between half an hour and a few hours.
`HILAL_DEV_BUILD=1 ./mach build` makes it shorter by optimizing less and leaving
out the updater. Never ship such a build.

`bin/hil setup` writes `engine/mozconfig`, which loads `mozconfigs/local`. Put
your own build options at the end of `engine/mozconfig`. If you have `sccache`
installed, the build uses it.

`./mach package` makes the package for your system in `engine/obj-*/dist/`.
To include Turkish, run this instead:

```bash
scripts/l10n.py setup
cd engine && ./mach package-multi-locale --locales en-US tr
```

For anything else that goes wrong while building, Mozilla's guides for
[Linux](https://firefox-source-docs.mozilla.org/setup/linux_build.html),
[macOS](https://firefox-source-docs.mozilla.org/setup/macos_build.html) and
[Windows](https://firefox-source-docs.mozilla.org/setup/windows_build.html)
apply to Hilal too.

## Change something

Edit files in `engine/`, then build only what you changed:

| Changed | Command in `engine/` |
| --- | --- |
| JavaScript, CSS, XHTML, FTL | `./mach build faster` |
| C++, Rust | `./mach build binaries` |
| Both, or you are not sure | `./mach build` |

When it works, write the edits back to this repository and commit them here:

```bash
bin/hil refresh
git add -A
git diff --cached
git commit
```

Then try the browser as a user would:

```bash
python3 scripts/ci/ui-smoke.py --binary engine/obj-*/dist/bin/firefox --out /tmp/hilal-test
```

This starts it with new profiles, uses it with real clicks and keys and saves
screenshots in the folder. `--only workspaces` runs one part. The tests are in
`scripts/ci/smoke/`. On macOS the program is inside the app in `dist/`.

Some tests take over your mouse for a few seconds. They are skipped in Wayland,
without `xdotool` on Linux, and on macOS while the terminal may not control the
computer (Settings, Privacy & Security, Accessibility).

`git diff` in `engine/` shows the edits that are not written back yet.
`bin/hil apply` stops while there are any, so it cannot throw your work away;
`bin/hil apply --force` does discard them.

## How changes are stored

A `.patch` file in `changes/` edits files that Firefox already has. Every other
file is copied to the same path in `engine/`. Whenever you can, put new code in
a file of its own: it never conflicts when Firefox changes.

Hilal's own code is in `changes/browser/components/hilal/`:

- one module for each feature, such as `HilalPeek.sys.mjs`, and folders for
  `boosts/` and `workspaces/`
- `Hilal.manifest`, which says when each of them starts
- `window/`, the markup that is added to Firefox's window
- `content/`, the style sheets, icons and pages

The name, the logo and the default preferences are in
`changes/browser/branding/hilal/`.

Each Firefox file belongs to one patch, and the text above the first `diff` line
says why the patch exists. When you edit a Firefox file that no patch holds yet,
`bin/hil refresh` tells you how to add it to one. To drop a change, delete its
patch or file and run `bin/hil apply`.

Translations are the exception. The files in `changes/browser/locales/` other
than `en-US` are not applied, because Firefox's source has no translations.
`scripts/l10n.py setup` fetches Mozilla's and adds Hilal's to them. See [TRANSLATING.md](TRANSLATING.md).

## Move to a new Firefox ESR release

ESR point releases carry Mozilla's security fixes, so Hilal should move to each
one as soon as it is out. Every day `.github/workflows/engine-watch.yml` looks
for one. When there is one, it pushes an `esr/<version>` branch, tests it and opens
an issue. By hand:

1. Set `firefox_version` and `commit` in `upstream.lock` to the new release tag.
2. Run `bin/hil setup`, then `bin/hil apply`.
3. If a patch conflicts, `apply` leaves conflict markers in the files. Resolve
   them in `engine/` and run `bin/hil refresh`.
4. Do a full build and check that Hilal still works before you commit.

Do not move to Firefox's Nightly or Release versions.
