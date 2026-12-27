# Boosts

A Boost changes how a site looks for the user: its colors, font, text size and
case, which of its elements are hidden (Zap) or shown alone (Focus), and
anything else with a style sheet. A site can have several Boosts and uses one of
them at a time.

Boosts come from [Zen Browser](https://github.com/zen-browser/desktop), which is
under the MPL 2.0 like Hilal. Files with code from there say so at the top.

<p align="center">
  <img src="../www/public/screens/desktop-boost-1600.webp" alt="The Boosts editor beside a Wikipedia article in warm colors" width="720" />
</p>

## Where the code is

In `changes/browser/components/hilal/boosts/`:

| File | What it does |
| --- | --- |
| `HilalBoosts.sys.mjs` | Keeps the Boosts, in `hilal-boosts.jsonlz4` in the profile, and checks those that come from outside |
| `HilalBoostLook.sys.mjs` | Makes a style sheet for the page and a number for the engine out of a Boost |
| `HilalBoostPages.sys.mjs`, `actors/` | Give pages that look, before they show anything and after every change |
| `BoostColors.cpp` | Changes the colors of a page while it is painted |
| `HilalAutomaticBoosts.sys.mjs` | Makes Boosts for sites without one, if the user wants that |
| `HilalBoostEditor.sys.mjs`, `HilalElementPicker.sys.mjs` | The card in which the user changes a Boost, and pointing at elements of the page |
| `HilalBoostsButton.sys.mjs` | The button in the address bar and its panel |
| `HilalBoostFiles.sys.mjs`, `HilalBoostShare.sys.mjs` | Boosts as files and as links |

The card's markup is in `window/popups.inc.xhtml` and its style in
`content/window/boost-editor.css`, both in `changes/browser/components/hilal/`.

## Colors

Everything that Firefox paints in a color goes through `gfx::ToDeviceColor()`.
`changes/hilal-boosts-engine.patch` changes the color there while a page with a
Boost is painted. Text, backgrounds, borders, SVG images, form controls and
scrollbars take part. Pictures, videos and emoji do not, because they are not
painted in a color. The page's own scripts see the original colors.

Smart Invert gives every color the contrast to a dark gray that it had to white, so
links and small print stay as readable as they were.

`BoostColors.h` describes the number that tells the engine what to do. This is
the only part that needs `./mach build binaries`; for everything else
`./mach build faster` is enough.

## Fonts

A user can be recognized by the fonts on the computer. So with strict tracking
protection, Firefox lets pages use only those that come with the system. In a
Boost every font has to work: a page whose Boost sets one can use them all.

## Boosts from others

A file or a link can hold anything. `HilalBoosts.fromOutside()` keeps only known
values of the right kind and valid selectors, and takes everything out of the
style sheet that would load something. Otherwise a Boost could use that to tell
its maker what the user types or sees on the site.

## Sharing

A shared Boost is stored by `www/api/boosts.ts`, which answers with a link to
`https://hilal-browser.vercel.app/boost/<id>`. Hilal offers the Boost to whoever
opens the link; other browsers show `www/src/pages/BoostSharePage.tsx`. The pref
`hilal.share.base-url` names another website for testing.

The website keeps shared Boosts in Vercel Blob. For a website of your own,
create a Blob store in the Storage tab of the Vercel project and deploy again.
Without its `BLOB_READ_WRITE_TOKEN` the server answers 503 and Hilal says that
sharing failed.
