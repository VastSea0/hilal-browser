# Build Hilal for Flatpak

Hilal's Flatpak package is defined by `io.github.VastSea0.hilal-browser.yml` alongside
`flathub.json`. It repackages the CI-built Linux release tarball (following the
same model as Firefox and Zen on Flathub), installs the browser under
`/app/lib/hilal`, disables the built-in updater, and exports the `hilal`
command.

The Flatpak app id is:

```text
io.github.VastSea0.hilal-browser
```

## Install the public test bundle

For the tested Ubuntu build, see the [one-paste install command and test guide](TEST-FLATPAK-UBUNTU.md).

On an x86-64 Ubuntu desktop, download `Hilal-linux-x86_64.flatpak` and
`SHA256SUMS` from a Flatpak test prerelease on the
[GitHub Releases page](https://github.com/VastSea0/hilal-browser/releases).
GitHub serves the bundle and Flathub serves its runtime. Both downloads are
public.

In the directory containing the downloads, run:

```bash
sudo apt update
sudo apt install -y flatpak
sha256sum -c SHA256SUMS
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user -y --bundle ./Hilal-linux-x86_64.flatpak
flatpak run io.github.VastSea0.hilal-browser
```

For the Flathub application, record the Ubuntu version and whether you tested
under Wayland or X11. Open an HTTPS site, play audio or video, download a file,
and restart Hilal to check that the browser reopens and retains its settings.
Attach any relevant screenshots and link to the test prerelease, which includes
the CI smoke report and a screenshot from the installed bundle.

## Prerequisites

Install Flatpak, Flatpak Builder, and the Flathub remote on Linux:

```bash
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user -y flathub org.flatpak.Builder
```

`flatpak-builder --install-deps-from=flathub` pulls `org.freedesktop.Platform//25.08`,
`org.freedesktop.Sdk//25.08`, and `org.mozilla.firefox.BaseApp//25.08` automatically.

## Local Build & Lint

Build directly from the published release manifest and export an OSTree repo:

```bash
flatpak run --user --command=flathub-build org.flatpak.Builder --install io.github.VastSea0.hilal-browser.yml
```

Run Flathub's official linter against both the manifest and the exported repo:

```bash
flatpak run --user --command=flatpak-builder-lint org.flatpak.Builder manifest io.github.VastSea0.hilal-browser.yml
flatpak run --user --command=flatpak-builder-lint org.flatpak.Builder repo repo
```

Run the installed build:

```bash
flatpak run --user io.github.VastSea0.hilal-browser about:blank
```

## CI Verification

- `.github/workflows/ci.yml` (`test-flatpak`) builds the Flatpak from the newly
  built Linux tarball, runs `flatpak-builder-lint` on the manifest and exported
  repo, and executes `scripts/ci/ui-smoke.py` inside the sandbox.
- `.github/workflows/packaging-test.yml` (`flathub`) builds directly from the
  published `io.github.VastSea0.hilal-browser.yml`, runs `flatpak-builder-lint`, and
  verifies the installed sandboxed browser starts cleanly with updates disabled.
  The `codex/flatpak-preview` branch also runs the graphical smoke suite for
  the pinned browser release and publishes the tested bundle and evidence as
  a GitHub prerelease.

## Flathub Submission Checklist

Before opening the `flathub/flathub` PR on the `new-pr` branch:

- Copy `io.github.VastSea0.hilal-browser.yml` and `flathub.json` into the PR branch.
- Confirm both `flatpak-builder-lint manifest` and `flatpak-builder-lint repo`
  pass cleanly in CI (`packaging-test.yml` / `test-flatpak`).
- Confirm `x-checker-data` resolves the latest desktop `v*` release (ignoring
  `android-v*` and `nightly` releases).
- Verify ownership of `io.github.VastSea0.hilal-browser` on Flathub via GitHub sign-in
  once the PR is merged.

Do not automate the Flathub pull request from this repo. A maintainer should
open and review it.

## Update Policy

Flatpak builds disable Firefox's built-in application updater by setting
`DisableAppUpdate: true` and removing `AppUpdateURL` in
`/app/lib/hilal/distribution/policies.json`. Updates are delivered by Flathub.
