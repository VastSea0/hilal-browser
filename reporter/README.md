# Hilal Bug Reporter

A small program for people who want to report a problem with Hilal. It is not
part of the browser, so it works even when Hilal does not start.
[docs/BUG-REPORTER.md](../docs/BUG-REPORTER.md) says what it collects, where
reports go and how to read them.

## Build

```bash
cargo build --release
cargo test
```

It is written in Rust with egui. Linux needs only the X11 or Wayland libraries;
the file chooser comes from the desktop portal and TLS from rustls.

## Try it

These environment variables help with tests and screenshots:

- `HILAL_REPORTER_LANG=en|tr` chooses the language.
- `HILAL_REPORTER_DEMO=attach|review` opens that step with a sample report.
- `HILAL_REPORT_UPLOAD_URL` sends reports to another address.

It also works without a window, which CI uses:

```bash
hilal-bug-reporter --collect-json
hilal-bug-reporter --make-report out.zip --title "Title" --note "What happened"
```

On Windows these print only into a terminal that is already open, or into a file.
