# Releases and updates

How a desktop release is made, and how installed browsers update to it. Package
managers are covered in [PACKAGING.md](PACKAGING.md), the Android app in
[MOBILE.md](MOBILE.md).

## Make a release

1. Put the new version into `changes/browser/config/version_display.txt`.
2. Add it to the top of `<releases>` in
   `flatpak/io.github.VastSea0.hilal-browser.metainfo.xml`. A pre-release such
   as 0.6.0-beta.1 needs `type="development"` there.
3. In `changelog.md`, turn `[Unreleased]` into the version and the date. That
   section becomes the text of the GitHub release, and the website shows it.
4. Run `python3 scripts/release.py check`, commit to main and wait until CI is
   green.
5. Push the tag:

   ```bash
   git tag -a v0.6.0 -m "Hilal 0.6.0"
   git push origin v0.6.0
   ```

`.github/workflows/release.yml` then builds and tests all three systems again and
publishes the release only if everything passed. Afterwards it commits the
package manager manifests for the new version to main. If something fails, fix it
and start the workflow again by hand with the tag selected; a tag that already
has a public release is refused.

Never mark a release as a pre-release on GitHub, not even a beta. The update
server skips those, which is how the nightly build stays out of updates.

## How a browser updates

Firefox's updater asks `https://www.hilalbrowser.com/update/...`, an address
that `browser/moz.configure` builds in. `www/api/update.ts` answers with
the update for that system if the newest release is newer than the browser that
asks. It finds the updates in `hilal-update-manifest.json`, which
`scripts/release.py assemble` adds to every release.

"Newer" is decided by Firefox's version, for example 153.9.0, and then by the
build ID. Hilal's own version is only shown to people. To see what a browser
would get:

```bash
curl "https://www.hilalbrowser.com/update/6/Hilal/153.7.0/20261129000000/Linux_x86_64-gcc3/tr/hilal-release/x/x/x/x/update.xml"
```

CI updates the previous release to every new build on Linux, macOS and Windows
with `scripts/ci/update-test.py`, and checks that the updater refuses an update
with a wrong signature.

Flatpak, Scoop and the AUR bring their own updates, so their packages switch
Firefox's updater off. Copies from Homebrew and winget update themselves.

Hilal 0.6.0 and older ask `hilal-browser.vercel.app`, the address of the website
until then. The website still answers there: `www/vercel.json` sends people on to
hilalbrowser.com, but not updates, shared Boosts and the Android app.

## Signing

An update is a MAR file, signed with an RSA key of our own.
`scripts/make-full-update.sh` makes and signs it. The updater accepts it if it is
signed by one of the two certificates that are compiled into it,
`release_primary.der` and `release_secondary.der` in
`changes/toolkit/mozapps/update/updater/`.

The primary key is the repository secret `HILAL_MAR_SIGNING_KEY`. The maintainer
keeps copies of both keys outside the repository. Without them, installed
browsers can only be updated by installing Hilal again.

To replace the primary key:

1. Make a new one:

   ```bash
   openssl genrsa -out new.key.pem 4096
   openssl req -new -x509 -key new.key.pem -sha384 -days 3650 \
     -subj "/CN=Hilal Update" -outform DER -out new.der
   ```

2. Copy `new.der` over `release_secondary.der` and make a release, still signed
   with the old key. From then on the updater accepts both keys.
3. Give the browsers time to update. Then store the new key in the secret, make
   `new.der` the primary certificate and the old one the secondary.

   ```bash
   gh secret set HILAL_MAR_SIGNING_KEY < new.key.pem
   ```
