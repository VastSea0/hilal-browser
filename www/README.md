# Hilal Browser Website

[hilal-browser.vercel.app](https://hilal-browser.vercel.app), made with Vite,
React and Tailwind, and the small functions in `api/` that the browser uses.
Vercel publishes every push to `main`.

## Local development

```bash
npm install
npm run dev
```

The functions in `api/` only run on Vercel, so a local site asks the live one.
Before a commit, run `npm run lint` (type check) and `npm test`.

## Design

The site is built from the browser's own design, so the two look the same:

- **Colors.** `src/tokens.css` is a copy of the browser's
  `content/theme/tokens.css`, and the accent colors in `src/lib/theme.ts` are
  those of `HilalColors.sys.mjs`. Both are in
  `changes/browser/components/hilal`; change them together. In Hilal Browser
  the site takes the browser's accent from `data-hilal-accent`.
- **Shapes.** `scripts/gen-shapes.mjs` turns the browser's Material 3
  Expressive shapes (`changes/browser/components/hilal/content/shapes`) into
  `src/ui/shapeData.ts`; `src/ui/Shape.tsx` draws and morphs them.
- **Motion.** The easings in `src/index.css` are Material 3 Expressive
  springs, printed by `scripts/gen-springs.mjs`.
- **Icons.** `scripts/gen-icons.mjs` writes the Material Symbols the site
  uses to `src/ui/icons.ts`. Add a name there and run it again.
- **Fonts.** Google Sans Flex and Google Sans Code (SIL OFL 1.1), Latin
  subsets only, in `src/fonts`.

The window on the home page (`src/home/BrowserReplica.tsx`) is a working
model of Hilal's window at the browser's own sizes, and the Boosts and bangs
sections are small working versions of those features. Keep them in step with
the browser: `src/home/bangList.ts` has the bangs of `HilalBangs.sys.mjs`,
`src/home/boost.ts` the calculation of `BoostColors.cpp`, and the privacy
levels are those of `docs/PRIVACY_LEVELS.md`. `npm test` compares what it can.

The release notes page shows `changelog.md` and `android/changelog.md` of this
repository.

## Pictures

`scripts/pictures.py` opens real websites in the browser and takes the
`desktop-*` pictures in `public/screens`. The README, the docs and the software
centers on Linux show them, too. Run it again when the window has changed.

## Languages

Strings live in `src/i18n/en.ts` and `src/i18n/tr.ts`. To add a language,
copy `en.ts`, translate it and list it in `src/i18n/index.tsx`. The visitor's
language comes from `?lang=`, their earlier choice, then the browser.

## Endpoints

- `/api/releases` lists the GitHub releases for the download pages.
- `/android/latest.apk` leads to the newest Android app.
- `/update/6/.../update.xml` answers the update checks of installed browsers,
  see `../docs/RELEASING.md`.
- `/api/boosts` keeps shared Boosts.
- `/api/bug-report` takes the encrypted reports of the bug reporter, see
  `../docs/BUG-REPORTER.md`.
