# Hilal Bug Reporter

Hilal Bug Reporter (`reporter/`) is a small desktop app, separate from the
browser, for people who want to report a Hilal bug. It works even when Hilal
itself does not start. It:

1. collects diagnostics: Hilal installs and versions, the system, profile
   health (which profile is used, Hilal's own prefs, add-ons, how the last
   session ended) and recent crash report details;
2. asks what happened, how to reproduce it, and takes screenshots or other
   files;
3. shows everything it will send, with a checkbox per section;
4. sends the report.

It never reads browsing history, bookmarks, cookies, passwords, form data or
open pages, and it replaces the home folder and user name in paths. The
website explains this to users at <https://hilal-browser.vercel.app/report>.

## Ways a report reaches the maintainer

| Option | What happens |
|--------|--------------|
| Send to the Hilal team | The report (a zip) is encrypted on the user's computer and uploaded to `/api/bug-report`. The user gets an ID such as `HBR-7K2M9QXA`. |
| Save as file | A `hilal-bug-report-*.zip` the user sends any way they like. |
| Email | Saves the file and opens a mail to the address in `reporter/contacts.json`, asking the user to attach it. |
| WhatsApp | Saves the file and opens WhatsApp with a summary. With no number in `contacts.json` the user picks the chat. |
| Discord, X, Reddit, GitHub | Copies a summary and opens the community page or a prefilled post or issue. |

Contacts, the upload URL and the public key live in `reporter/contacts.json`
and are built into the app. Changing them needs a new build, which the
workflow makes on the next push to main.

## Reading uploaded reports

Uploads are stored in the Vercel Blob store under `bug-reports/<date>/`.
They are encrypted to the maintainer's X25519 key: the endpoint and the store
only ever hold ciphertext. The private key is **not** in this repository; it
is kept offline with the other signing keys (see the maintainer's key backup,
next to the MAR signing keys). Only `reporter/contacts.json` holds the public
half.

```bash
cd www
vercel env pull                                     # writes BLOB_READ_WRITE_TOKEN to .env.local
export HILAL_BUG_REPORT_KEY=/path/to/bug-report-private.pem
npm run bug-reports -- list                         # IDs, dates, sizes
npm run bug-reports -- fetch all --out ~/bug-reports
npm run bug-reports -- fetch HBR-7K2M9QXA --delete  # download, open, then remove from the store
npm run bug-reports -- decrypt some-report.hbr      # a file received another way
```

Each report opens into a folder with `report.md` (read this first),
`report.json` and the attachments.

### Envelope format

`HBR1` (4 bytes) | ephemeral X25519 public key (32) | nonce (12) |
AES-256-GCM ciphertext and tag. The key is
HKDF-SHA256(X25519(ephemeral, recipient), salt = ephemeral public key ||
recipient public key, info = `hilal-bug-report v1`), and `HBR1` is the
associated data. `reporter/src/crypto.rs` seals, `www/scripts/bug-reports.mjs`
opens; both have round-trip tests.

### Changing the key

Generate a new pair, put the public key (base64 of the raw 32 bytes) in
`reporter/contacts.json`, and keep the old private key until every report
sealed to it has been read:

```bash
node -e 'const c=require("crypto");const k=c.generateKeyPairSync("x25519");
require("fs").writeFileSync("bug-report-private.pem",k.privateKey.export({type:"pkcs8",format:"pem"}),{mode:0o600});
console.log(k.publicKey.export({type:"spki",format:"der"}).subarray(-32).toString("base64"))'
```

## The upload endpoint

`www/api/bug-report.ts` accepts `POST` bodies up to 4 MB (Vercel's limit is
4.5 MB) that start with `HBR1`, stores them with a random suffix, and answers
`201 {"id": ...}`. It allows six uploads per address per ten minutes per
function instance. Tests: `npm run test:bug-report` in `www/`.

## Releases

`.github/workflows/bug-reporter.yml` builds the app on Linux (Ubuntu 22.04,
for older glibc), macOS (universal, ad-hoc signed) and Windows runners,
tests it, runs its diagnostics without a GUI (`--collect-json`,
`--make-report`), and on main publishes the rolling `bug-reporter`
pre-release. The file names never change, so links stay valid:

- `Hilal-Bug-Reporter-windows-x86_64.exe`
- `Hilal-Bug-Reporter-macos.zip`
- `Hilal-Bug-Reporter-linux-x86_64.AppImage` and `.tar.gz`

The browser's CI ignores `reporter/`, so changes to the app do not rebuild
Hilal. The website leaves the `bug-reporter` release out of browser downloads
and download counts (`isToolRelease` in `www/src/utils/github.ts`).
