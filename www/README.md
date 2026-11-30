# Hilal Browser Website

This Vite and React app is the public Hilal Browser website and hosts the
small serverless endpoints the browser uses.

## Local development

```bash
npm install
npm run dev
```

`npm run dev` and `npm run preview` forward `/api/releases`, `/api/changelog`
and `/api/boosts` to the live site, since the functions in `api/` only run on
Vercel.

## Design

The site is built from the browser's own design, so the two look the same:

- **Colors.** `src/index.css` builds every Material token from the accent's
  OKLCH hue and chroma with the tones of `MaterialYouTheme.applyTheme` in
  `changes/browser/base/content/hilal/HilalShell.js`. The accent colors are
  the workspace colors of `HilalWorkspaces.js` (`src/lib/theme.ts`). Change
  them together. In Hilal Browser the site takes the browser's accent from
  `data-hilal-accent`.
- **Shapes.** `scripts/gen-shapes.mjs` turns the browser's Material 3
  Expressive shapes (`changes/browser/base/content/hilal/shapes`) into
  `src/ui/shapeData.ts`; `src/ui/Shape.tsx` draws and morphs them.
- **Motion.** The easings in `src/index.css` are Material 3 Expressive
  springs, printed by `scripts/gen-springs.mjs`.
- **Icons.** `scripts/gen-icons.mjs` writes the Material Symbols the site
  uses to `src/ui/icons.ts`. Add a name there and run it again.
- **Fonts.** Google Sans Flex and Google Sans Code (SIL OFL 1.1), Latin
  subsets only, in `src/fonts`.

The window on the home page (`src/home/BrowserReplica.tsx`) is a working
model of Hilal's window at the browser's own sizes, and the Boosts and bangs
sections are small working versions of those features. Keep them in step
with the browser: the bang list mirrors `HilalBangs.sys.mjs`, and the privacy
levels mirror `docs/PRIVACY_LEVELS.md`.

## Languages

Strings live in `src/i18n/en.ts` and `src/i18n/tr.ts`. To add a language,
copy `en.ts`, translate it and list it in `src/i18n/index.tsx`. The visitor's
language comes from `?lang=`, their earlier choice, then the browser.

## Build

```bash
npm run build
npm run lint
```

## Release endpoints

- `/releases.json` proxies GitHub Releases and feeds the download page and
  the changelog.
- `/update/6/.../update.xml` is rewritten to `/api/update` and returns
  Firefox application update XML only when a valid MAR manifest exists for
  the requesting platform and channel.

The update endpoint intentionally returns an empty `<updates>` document when a
release has no complete MAR metadata. See `../docs/UPDATES.md` for the release
manifest and signing flow.
