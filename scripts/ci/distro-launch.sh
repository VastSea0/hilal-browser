#!/usr/bin/env bash
set -eu
work=$(mktemp -d)
export DISPLAY=:97
Xvfb "$DISPLAY" -screen 0 1280x800x24 >"$work/xvfb.log" 2>&1 &
display_pid=$!
trap 'kill "$display_pid" 2>/dev/null || true' EXIT
for i in {1..30}; do
  if xwininfo -root >/dev/null 2>&1; then break; fi
  sleep 1
done
status=0
for variant in alpha4 candidate; do
  for kind in tarball appimage; do
    name="$variant-$kind"
    profile=$(mktemp -d "$work/$name.XXXXXX")
    binary="/work/$variant/firefox/firefox"
    if [[ $kind == appimage ]]; then
      images=(/work/"$variant"/*.AppImage)
      binary=${images[0]}
      echo "$name checking image runtime"
      timeout 15 "$binary" --appimage-version || status=1
      export APPIMAGE_EXTRACT_AND_RUN=1
    fi
    echo "$name launching with existing profile $profile"
    start=$SECONDS
    timeout -k 5 120 "$binary" --no-remote --profile "$profile" --screenshot "$profile/render.png" \
      'data:text/html,<title>Hilal distro check</title><body style="background:royalblue">Hilal</body>' >"$profile/launch.log" 2>&1 &
    launcher=$!
    while kill -0 "$launcher" 2>/dev/null && [[ ! -s $profile/render.png ]]; do sleep 1; done
    if [[ -s $profile/render.png ]]; then echo "$name rendered after $((SECONDS-start)) seconds"; fi
    if wait "$launcher" && [[ -s $profile/render.png ]]; then
      echo "$name exited successfully"
    else
      cat "$profile/launch.log"
      echo "::error::$name failed to render and exit"
      status=1
    fi
    unset APPIMAGE_EXTRACT_AND_RUN
  done
done
exit "$status"
