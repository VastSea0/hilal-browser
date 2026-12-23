#!/usr/bin/env bash
# Packs an app into a complete update (MAR) and signs it.
#
#   MAR_KEY="$(cat primary.key.pem)" scripts/make-full-update.sh <app> <output.mar>
#
# <app> is the packaged application directory, or the .app bundle on macOS.
# MAR_KEY is the private key of the certificate in changes/toolkit/mozapps/
# update/updater/release_primary.der. See docs/RELEASING.md.

set -euo pipefail

app="${1:?usage: scripts/make-full-update.sh <app> <output.mar>}"
out="${2:?usage: scripts/make-full-update.sh <app> <output.mar>}"
repo="$(cd "$(dirname "$0")/.." && pwd)"

# Forks have no key. Everything but the update still works for them.
if [ -z "${MAR_KEY:-}" ]; then
  echo "::warning::HILAL_MAR_SIGNING_KEY is not set, so no signed update was made."
  exit 0
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
(umask 077; printf '%s\n' "$MAR_KEY" > "$work/key.pem")

# Mozilla's build-mar signs on every system; Firefox's own signmar needs NSS.
python3 -m venv "$work/venv"
"$work/venv/bin/pip" install --quiet mar==3.2.1

# Firefox's packaging scripts are plain shell and need no build.
packaging="$repo/engine/tools/update-packaging"
if [ ! -d "$packaging" ]; then
  packaging="$work/update-packaging"
  commit="$(sed -n 's/^commit *= *"\(.*\)"/\1/p' "$repo/upstream.lock")"
  for script in make_full_update.sh common.sh; do
    curl -fsSL --create-dirs -o "$packaging/$script" \
      "https://raw.githubusercontent.com/mozilla-firefox/firefox/$commit/tools/update-packaging/$script"
  done
  chmod +x "$packaging"/*.sh
fi

# make_full_update.sh calls `$MAR ... -C dir -c output.mar files`. build-mar has
# no -C, so change into the directory for it.
cat > "$work/mar" <<EOF
#!/usr/bin/env bash
args=()
while [ \$# -gt 0 ]; do
  if [ "\$1" = -C ]; then cd "\$2"; shift; else args+=("\$1"); fi
  shift
done
exec "$work/venv/bin/mar" -k "$work/key.pem" "\${args[@]}"
EOF
chmod +x "$work/mar"

# The updater refuses a MAR whose version is lower than the installed one, so
# this is the version of Firefox and not Hilal's.
ini="$app/application.ini"
[ -d "$app/Contents" ] && ini="$app/Contents/Resources/application.ini"
version="$(sed -n 's/^Version=//p' "$ini")"

mkdir -p "$(dirname "$out")"
MAR="$work/mar" MOZ_PRODUCT_VERSION="$version" MAR_CHANNEL_ID=hilal-release \
  "$packaging/make_full_update.sh" "$out" "$app"

# Check against the certificate that ships in the updater, so a key that does
# not match it fails here and not in users' browsers.
openssl x509 -inform der -pubkey -noout \
  -in "$repo/changes/toolkit/mozapps/update/updater/release_primary.der" > "$work/public.pem"
"$work/venv/bin/mar" -k "$work/public.pem" -v "$out"
