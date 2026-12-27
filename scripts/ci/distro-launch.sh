#!/usr/bin/env bash
# Starts the tarball and the AppImage in /work/package and checks that each can
# draw a page. packaging-test.yml runs this on several Linux distributions.
set -eu

# Containers have no FUSE.
export APPIMAGE_EXTRACT_AND_RUN=1

status=0
for browser in /work/package/firefox/firefox /work/package/*.AppImage; do
  echo "Starting $browser"
  profile="$(mktemp -d)"
  if ! timeout -k 5 120 "$browser" --no-remote --profile "$profile" --screenshot "$profile/page.png" "data:,Hilal" ||
     [ ! -s "$profile/page.png" ]; then
    echo "::error::$browser did not draw a page"
    status=1
  fi
done
exit "$status"
