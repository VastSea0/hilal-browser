#!/usr/bin/env bash
# Packages a release build of Hilal Bug Reporter (reporter/) for one OS.
#
#   scripts/ci/package-reporter.sh linux <binary> <out-dir>
#   scripts/ci/package-reporter.sh macos <universal binary> <out-dir>
#   scripts/ci/package-reporter.sh windows <binary.exe> <out-dir>
#
# Linux gets an AppImage and a tarball, macOS an ad-hoc signed app in a zip
# and Windows the bare executable.

set -euo pipefail

os="$1"
binary="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
mkdir -p "$3"
out="$(cd "$3" && pwd)"
root="$(cd "$(dirname "$0")/../.." && pwd)"
branding="$root/changes/browser/branding/hilal"
version="$(sed -n 's/^version = "\(.*\)"/\1/p' "$root/reporter/Cargo.toml" | head -n1)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

desktop_entry() {
  cat <<'EOF'
[Desktop Entry]
Type=Application
Name=Hilal Bug Reporter
Name[tr]=Hilal Hata Bildirici
Comment=Report a problem with Hilal Browser
Comment[tr]=Hilal Browser ile ilgili bir sorunu bildirin
Exec=hilal-bug-reporter
Icon=hilal-bug-reporter
Terminal=false
Categories=Utility;
EOF
}

case "$os" in
  linux)
    dir="$work/Hilal-Bug-Reporter"
    mkdir -p "$dir"
    install -m 755 "$binary" "$dir/hilal-bug-reporter"
    desktop_entry > "$dir/hilal-bug-reporter.desktop"
    cp "$branding/default256.png" "$dir/hilal-bug-reporter.png"
    tar -C "$work" -czf "$out/Hilal-Bug-Reporter-linux-x86_64.tar.gz" Hilal-Bug-Reporter

    appdir="$work/AppDir"
    mkdir -p "$appdir/usr/bin"
    install -m 755 "$binary" "$appdir/usr/bin/hilal-bug-reporter"
    desktop_entry > "$appdir/hilal-bug-reporter.desktop"
    cp "$branding/default256.png" "$appdir/hilal-bug-reporter.png"
    cat > "$appdir/AppRun" <<'EOF'
#!/bin/sh
HERE="$(dirname "$(readlink -f "$0")")"
exec "$HERE/usr/bin/hilal-bug-reporter" "$@"
EOF
    chmod +x "$appdir/AppRun"
    tool="$work/appimagetool"
    curl -fsSL -o "$tool" \
      https://github.com/AppImage/appimagetool/releases/download/1.9.0/appimagetool-x86_64.AppImage
    chmod +x "$tool"
    ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 "$tool" "$appdir" "$out/Hilal-Bug-Reporter-linux-x86_64.AppImage"
    ;;

  macos)
    app="$work/Hilal Bug Reporter.app"
    mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
    install -m 755 "$binary" "$app/Contents/MacOS/hilal-bug-reporter"
    cp "$branding/firefox.icns" "$app/Contents/Resources/AppIcon.icns"
    cat > "$app/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Hilal Bug Reporter</string>
  <key>CFBundleDisplayName</key><string>Hilal Bug Reporter</string>
  <key>CFBundleIdentifier</key><string>io.github.VastSea0.Hilal.BugReporter</string>
  <key>CFBundleExecutable</key><string>hilal-bug-reporter</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
EOF
    # No Apple Developer account: sign ad hoc, like Hilal itself.
    codesign --force --deep -s - "$app"
    (cd "$work" && ditto -c -k --keepParent "Hilal Bug Reporter.app" "$out/Hilal-Bug-Reporter-macos.zip")
    ;;

  windows)
    cp "$binary" "$out/Hilal-Bug-Reporter-windows-x86_64.exe"
    ;;

  *)
    echo "unknown OS: $os" >&2
    exit 2
    ;;
esac

ls -la "$out"
