# About Hilal Browser

Hilal Browser is built by Egehan Kahraman, a self-taught developer from Kahramanmaraş, Türkiye.

The project started as Huma Browser and has been under active development since 2026. It is a personal project, not a startup or an organisation.

## How AI is used

Most of Hilal's code, including many of the `.patch` files under `changes/`, is written by AI coding agents (Claude and Codex) working in this repository. The maintainer decides what gets built, reviews the changes and approves every release.

Because no one can review everything by eye, every change is also checked by machines: each push is built for Linux, macOS and Windows on GitHub Actions, and the packages are used on their own OS by automated tests (`scripts/ci/smoke/`) that click and type like a person would. An older release has to update itself to the new build, and the patches have to apply to the pinned Firefox ESR.

## What is not AI-generated

- The branding assets in `changes/browser/branding/hilal/`
- The patch-plus-overlay model, the gitignored `engine/` checkout, and the upstream-first workflow, which the maintainer designed

The pinned Firefox ESR version is in `upstream.lock`.

## Contact

Open an issue or reach out via GitHub.
