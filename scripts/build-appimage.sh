#!/usr/bin/env bash
# Makes an AppImage from the Linux package.
#
#   scripts/build-appimage.sh <hilal.linux-x86_64.tar.xz> <output.AppImage>
#
# Needs appimagetool on PATH: https://github.com/AppImage/appimagetool

set -euo pipefail

package="${1:?usage: scripts/build-appimage.sh <package.tar.xz> <output.AppImage>}"
out="${2:?usage: scripts/build-appimage.sh <package.tar.xz> <output.AppImage>}"
repo="$(cd "$(dirname "$0")/.." && pwd)"
id=io.github.VastSea0.hilal-browser

dir="$(mktemp -d)"
trap 'rm -rf "$dir"' EXIT

mkdir "$dir/usr"
tar -xf "$package" -C "$dir/usr" --strip-components=1
cp "$repo/changes/browser/branding/hilal/default256.png" "$dir/$id.png"
sed 's/^Exec=hilal/Exec=AppRun/' "$repo/flatpak/$id.desktop" > "$dir/$id.desktop"

cat > "$dir/AppRun" <<EOF
#!/bin/sh
here="\$(dirname "\$(readlink -f "\$0")")"
# Every launch mounts the AppImage at a new path. Firefox ties a profile to the
# path it runs from, so without this each launch would start with an empty one.
export MOZ_LEGACY_PROFILES=1
# The command that Firefox registers as default browser and restarts with. Its
# own path is gone as soon as the AppImage is unmounted.
export MOZ_APP_LAUNCHER="\${APPIMAGE:-\$here/AppRun}"
exec "\$here/usr/firefox" --name $id "\$@"
EOF
chmod +x "$dir/AppRun"

# appimagetool is an AppImage itself; unpacking it works where FUSE is missing.
ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 appimagetool "$dir" "$out"
