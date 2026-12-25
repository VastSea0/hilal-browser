#!/usr/bin/env bash
# Moves the Android app to the newest GeckoView. Prints its version, or nothing
# when the app already has it.
set -euo pipefail

app="$(cd "$(dirname "$0")/../.." && pwd)/android/app/build.gradle.kts"
versions=https://maven.mozilla.org/maven2/org/mozilla/geckoview/geckoview-omni-arm64-v8a/maven-metadata.xml

latest="$(curl -fsSL --retry 3 "$versions" | sed -n 's:.*<release>\(.*\)</release>.*:\1:p')"
[ -n "$latest" ]

if ! grep -qF ":$latest\"" "$app"; then
  sed -i -E "s/(:geckoview-omni-[^:]*:)[^\"]*/\1$latest/" "$app"
  echo "$latest"
fi
