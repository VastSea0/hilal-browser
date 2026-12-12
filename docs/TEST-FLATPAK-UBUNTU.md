# Test the Hilal Flatpak on Ubuntu

This guide uses Hilal `0.4.0-alpha.5` on an x86-64 Ubuntu desktop. The bundle
and its Flathub runtime are public. `sudo` may ask for your Ubuntu password
if the installer needs to add Flatpak or curl.

## Install with one paste

Paste the entire block into Ubuntu Terminal. It downloads the test bundle,
verifies its SHA-256 checksum, and installs it for your Ubuntu user.

```bash
bash <<'HILAL_INSTALL'
set -eu
if [ "$(uname -m)" != x86_64 ]; then
  echo 'This Hilal Flatpak requires x86-64 Ubuntu.' >&2
  exit 1
fi
if ! command -v flatpak >/dev/null || ! command -v curl >/dev/null; then
  sudo apt-get update
  sudo apt-get install -y flatpak curl
fi
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cd -- "$tmp"
bundle=Hilal-linux-x86_64.flatpak
release=https://github.com/VastSea0/hilal-browser/releases/download/flatpak-preview-48978352525-1
sha256=01a3a116895c0c54c6b12f247c81c90db3a16f577e0a0395a2b81660ae565479
curl --fail --location --retry 3 --output "$bundle" "$release/$bundle"
printf '%s  %s\n' "$sha256" "$bundle" > SHA256SUMS
sha256sum -c SHA256SUMS
flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install --user --assumeyes --bundle "./$bundle"
HILAL_INSTALL
```

Open **Hilal Browser** from the Ubuntu app launcher. You can also start it
from Terminal.

```bash
flatpak run --user io.github.VastSea0.hilal-browser
```

[Public test release and CI evidence](https://github.com/VastSea0/hilal-browser/releases/tag/flatpak-preview-48978352525-1)

## What to test

| Test | Steps and expected result |
| --- | --- |
| Install and launch | Launch Hilal from the app menu. Check that its icon and window appear. Open Help → About Hilal Browser and check the version. |
| HTTPS browsing | Open [example.com](https://example.com/). Open a second tab, switch tabs, and try Back and Reload. Pages should load and navigation should work. |
| Video and audio | Play the [MDN sample video](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4) and the [MDN sample audio](https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3). Check that the video moves and you can hear the audio clip. |
| Downloads | Open the [W3C sample PDF](https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf). Use the PDF viewer's download button, save the file in Downloads, and open it from Hilal's Downloads panel. |
| Hilal features | Create a second workspace and switch between workspaces. Open two pages in Split View. Check that each pane displays its page and accepts input. |
| Restart | Leave a tab in the second workspace and set Hilal to restore the previous session in Settings. Quit and reopen Hilal. Check that the workspace, tab, and setting are still present. |

## What to screenshot

1. **Version and launch.** Show the About Hilal Browser window with the version visible.
2. **Browsing.** Show a loaded HTTPS page with Hilal's address bar and sidebar visible.
3. **Hilal's interface.** Show two loaded pages in Split View with the workspaces visible.
4. **Downloads.** Show the completed sample PDF in Hilal's Downloads panel.

Use sample content and keep personal tabs, bookmarks, and notifications out of
the captures. For store listing images, use Ubuntu's **Window** capture mode
on a non-maximized Hilal window. Use the default system appearance and save
the captures as they come from the screenshot tool. [Flathub screenshot guidelines](https://docs.flathub.org/docs/for-app-authors/appdata-guidelines/quality-guidelines/)

## Copyable test record

Run this command to collect the system and package details.

```bash
. /etc/os-release; printf 'Ubuntu: %s\nSession: %s\nArchitecture: %s\n' "$PRETTY_NAME" "${XDG_SESSION_TYPE:-unknown}" "$(uname -m)"; flatpak --version; flatpak info --user io.github.VastSea0.hilal-browser
```

Fill in the results after testing. Use **Pass**, **Fail**, or **Not tested**
for each item. For failures, record the steps and the error text.

```text
Hilal Ubuntu Flatpak test record
Date:
Ubuntu version:
Desktop and session (Wayland or X11):
Architecture:
Flatpak version:
Hilal version:
Test bundle: https://github.com/VastSea0/hilal-browser/releases/tag/flatpak-preview-48978352525-1
CI run: https://github.com/VastSea0/hilal-browser/actions/runs/48978352525

Installed and launched:
HTTPS and tab navigation:
Video:
Audio:
PDF download and open:
Workspaces and Split View:
Restart and session restore:

Screenshot filenames:
Issues and steps to reproduce:
```
