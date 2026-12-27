# Hilal Bug Reporter

Hilal Bug Reporter (`reporter/`) is a small program, separate from the browser,
for people who want to report a problem. It works even when Hilal does not
start. It

1. looks at the Hilal installations and their versions, the system, the profiles
   (which one is used, Hilal's settings, add-ons, how the last session ended)
   and the last crash reports;
2. asks what happened and how to repeat it, and takes screenshots or other
   files;
3. shows everything it would send, with a checkbox for each part;
4. sends the report.

It never reads the history, bookmarks, cookies, passwords, form data or open
pages. The home folder and the user name are replaced in paths. Of the settings
it takes only `hilal.*` and a short list of Firefox's. Where a value could be
personal, such as a name, a path, an address or a long text, the report has only
its length. A crash dump is included only if the user ticks it, because it can
hold parts of open pages. The website explains all this at
<https://hilal-browser.vercel.app/report>.

## Ways a report reaches the maintainer

| Option | What happens |
|--------|--------------|
| Send to the Hilal team | The report, a zip file, is encrypted on the user's computer and uploaded to `/api/bug-report`. The user gets an ID such as `HBR-7K2M9QXA`. |
| Save as file | A `hilal-bug-report-*.zip` the user sends any way they like. |
| Email | Saves the file and opens a mail to the address in `reporter/contacts.json`, asking the user to attach it. |
| Discord, X, Reddit, GitHub | Copies a summary and opens the page, with a post or an issue already filled in where that is possible. |

The addresses and the public key are in `reporter/contacts.json` and built into
the program. The workflow makes a new build on the next push to main.

## Reading uploaded reports

Uploaded reports are in the Vercel Blob store under `bug-reports/<date>/`, and
only the maintainer's private key can open them. That key is **not** in this
repository; it is in the maintainer's backup, next to the keys that sign
updates.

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
associated data. Every report has a new ephemeral key. `reporter/src/crypto.rs`
closes the envelope and `www/scripts/bug-reports.mjs` opens it.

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

Changes in `reporter/` do not rebuild the browser, and the website does not list
the `bug-reporter` release among its downloads.
