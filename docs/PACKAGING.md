# Package managers

After a release is published, `release.yml` runs `scripts/generate-packaging.mjs`,
which writes the manifest of every package manager from the release's
`SHA256SUMS`, and commits them to main. Then `packaging-test.yml` installs the
release through each manifest on its own system and checks that it starts.

| Manager | Manifest | Where users get it |
| --- | --- | --- |
| Scoop | `bucket/hilal-browser.json` | this repository is the bucket |
| Homebrew | `Casks/hilal-browser.rb` | this repository is the tap |
| AUR | `packaging/aur/hilal-browser-bin/` | `aur.archlinux.org/hilal-browser-bin` |
| winget | `packaging/winget/manifests/` | `microsoft/winget-pkgs` |
| Flathub | `io.github.VastSea0.hilal-browser.yml` | `flathub/io.github.VastSea0.hilal-browser` |

Scoop and Homebrew work as soon as the manifests are on main. The other three
live in someone else's repository, where a maintainer has to submit them.

## AUR

Once: create an account at aur.archlinux.org and add an SSH key to it. For every
release:

```bash
git clone ssh://aur@aur.archlinux.org/hilal-browser-bin.git
cp packaging/aur/hilal-browser-bin/{PKGBUILD,.SRCINFO} hilal-browser-bin/
cd hilal-browser-bin && git commit -am "Update" && git push
```

## winget

For every release, copy `packaging/winget/manifests/v/VastSea0/Hilal/<version>`
to the same path in a fork of `microsoft/winget-pkgs` and open a pull request, or
run `wingetcreate submit` with that folder.

## Flathub

A maintainer submits the app once by hand, following
[Flathub's guide](https://docs.flathub.org/docs/for-app-authors/submission).
Flathub does not accept submissions that are written or opened by an AI agent.
After that, Flathub's own bot proposes an update for each release.

To build and run the Flatpak on your machine:

```bash
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user flathub org.flatpak.Builder
flatpak run --user --command=flathub-build org.flatpak.Builder --install io.github.VastSea0.hilal-browser.yml
flatpak run --user io.github.VastSea0.hilal-browser
```
