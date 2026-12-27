# Live updates for Android

Some changes to Hilal for Android need no new version of the app. They come in
a small signed file, which GitHub Actions builds and publishes on the
`android-ota` release. Only apps whose user has turned live updates on, under
Settings > Privacy, download it.

## What a live update can change

| In `android/ota/`             | Effect in the app                                |
|-------------------------------|--------------------------------------------------|
| `config.json` `flags`         | Turns off a feature that misbehaves              |
| `config.json` `notices`       | Shows cards on the start page                    |
| `config.json` `searchEngines` | Replaces or adds search engines by name          |
| `config.json` `bangs`         | Replaces or adds bangs by trigger                |
| `site-fixes/<id>/`            | Adds CSS and scripts to the sites that it names  |

The workflow also adds the newest release of the app, so that older apps can
tell that there is a new version.

Everything else needs a new version. The app never downloads app code: Google
Play forbids it, and whoever got hold of the key could take over every phone.
Site fixes run only inside web pages, like an extension.

## Publishing

1. Edit files under `android/ota/`.
2. Push to `main`.

`.github/workflows/android-ota.yml` checks the files, signs them and uploads
`ota.json` to the `android-ota` release within a minute or so. The apps ask for
it every six hours while they run. Pull requests are checked but not published.

To check a change before you push it:

```bash
python3 scripts/android-ota/build.py
```

### Flags

```json
"flags": {
  "workspaces": true,
  "someFeature": { "value": false, "minVersionCode": 20100 }
}
```

The app asks for a flag with `live.content.flags`. There is one so far:
`workspaces: false` hides the workspaces from people who have only one.

### Notices

```json
"notices": [
  {
    "id": "survey-2026-11",
    "title": { "en": "Tell us what you think", "tr": "Fikrinizi söyleyin" },
    "body": { "en": "Two minutes, no account.", "tr": "İki dakika, hesap gerekmez." },
    "url": "https://github.com/VastSea0/hilal-browser/discussions",
    "maxVersionCode": 20099
  }
]
```

Who has closed a notice does not see it again, so give a changed one a new `id`.

### Site fixes

A folder per fix, named by its id:

```
android/ota/site-fixes/example-com-banner/
  fix.json     {"matches": ["https://*.example.com/*"], "runAt": "document_idle"}
  style.css    optional
  script.js    optional
```

The app's own extension (`android/app/src/main/assets/extensions/hilal-live/`)
runs each fix as a content script. `<all_urls>` is refused on purpose: a fix
names the sites it fixes.

### Version ranges

Everything in the lists, and a flag in its long form, can have `minVersionCode`
and `maxVersionCode`. Version codes are `MAJOR * 10000 + MINOR * 100 + PATCH`.

## Security

The file is `{"payload": base64(json), "signature": base64(ECDSA P-256)}`. The
app uses it only if the signature fits the public key in `LiveUpdates.kt` and its
`serial`, the time it was built, is newer than that of the last one. So neither
GitHub nor anyone in between can change it or bring back an old one. Turning
live updates off also deletes what was downloaded.

### Keys

- The public key is in `android/ota/public-key.pem` and in
  `LiveUpdates.PUBLIC_KEY`. The build script stops if they differ.
- The private key is the repository secret `ANDROID_OTA_SIGNING_KEY`. The
  maintainer has a backup in `~/Development/hilal-keystore-backup/android-ota/`.

To set the secret:

```bash
gh secret set ANDROID_OTA_SIGNING_KEY < ~/Development/hilal-keystore-backup/android-ota/ota-signing-key.pem
```

If the private key is lost or leaks, make a new pair, put the new public key in
both places and release a new version of the app. Older versions then get no
more live updates.

```bash
openssl ecparam -name prime256v1 -genkey -noout -out ota-signing-key.pem
openssl ec -in ota-signing-key.pem -pubout -out android/ota/public-key.pem
openssl ec -in ota-signing-key.pem -pubout -outform DER | base64
```
