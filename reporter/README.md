# Hilal Bug Reporter

A small standalone desktop app (Rust, egui) that people run to report a Hilal bug. It collects diagnostics about the Hilal installation and the system, lets the user write a note and attach screenshots or files, and then sends the report to the maintainers. It is separate from the browser and works even when Hilal does not start.

The window is available in English and Turkish (from the system locale, with a switch in the window) and has three steps: Describe, Attach, Review and send.

## Privacy

Diagnostics are collected best-effort and every section can be unticked before sending. Paths have the home directory replaced by `~` and the user name by `<user>`; the host name is never collected. Never collected: browsing history, bookmarks, cookies, passwords, form data, open pages, or any file the user did not attach. Preferences are limited to `hilal.*` and an allow-list. Text values are replaced by their length when the pref name points at personal data (names, sharing, workspaces, files, search and similar), when they hold JSON, an address, an `@` or a path, or when they are longer than 64 characters. Crash metadata drops URLs, emails and comments. A crash dump (.dmp) is only included when the user ticks it.

## Sending

- Send to the Hilal team: encrypted upload (see below), limited to bundles of 4 MB.
- Save as file: a `hilal-bug-report-YYYYMMDD-HHMMSS.zip` bundle, to send by hand.
- Email, WhatsApp, Discord, X, Reddit, GitHub issue: save the bundle, reveal it in the file manager and open a prefilled link. The user attaches the file where the platform allows.

Contact points live in `contacts.json` and are compiled in. For testing:

- `HILAL_REPORT_UPLOAD_URL` overrides the upload endpoint.
- `HILAL_REPORTER_LANG=en|tr` picks the language.
- `HILAL_REPORTER_DEMO=attach|review` opens that step with a sample report, for screenshots.

## Build

```
cargo build --release
cargo test --release
```

Linux needs only what eframe needs (X11 or Wayland libraries); file dialogs use the xdg-portal backend and TLS uses rustls, so there is no GTK or OpenSSL dependency. Output: `target/release/hilal-bug-reporter`.

## Command line (no GUI)

```
hilal-bug-reporter --version
hilal-bug-reporter --collect-json
hilal-bug-reporter --make-report out.zip --title "Title" --note "What happened"
```

The Windows release build has no console of its own; CLI output reaches a parent console or a redirect (`> out.json`).

## Bundle layout

`report.json` (schema_version 1), `report.md`, `README.txt`, `attachments/<files>` and optionally `crash/<dump>`.

## Encrypted upload

The bundle is sealed to the maintainer's X25519 public key (`public_key` in `contacts.json`) and POSTed to `upload_url` as `application/octet-stream` with an `X-Hilal-Reporter: <version>` header. The server answers `201` with `{"id": "HBR-XXXXXXXX"}`.

Envelope: `"HBR1" || ephemeral X25519 public key (32) || nonce (12) || AES-256-GCM(zip) ciphertext || tag (16)`.

- shared secret = X25519(ephemeral secret, recipient public key)
- key = HKDF-SHA256(ikm = shared, salt = ephemeral public || recipient public, info = `hilal-bug-report v1`, 32 bytes)
- AES-256-GCM with a random nonce and associated data `HBR1`

A fresh ephemeral key is used for every report, so only the holder of the private key can decrypt. Tests in `src/crypto.rs` pin this wiring with a fixed vector.
