# Glass window material

Settings > Tabs > Layout > Window material switches the frame (sidebar, top
bar and the gap around the page) between Solid, Glass and Clear. The pref is
`hilal.glass.mode` (`off`, `glass`, `clear`). It is off by default.

The palette button in the address bar has a Glass card with the same
choice, a **Tint** slider (`hilal.glass.opacity`, 0 to 100, how much of the
workspace tint covers the glass; 0 is completely clear) and **Gradient**
swatches (`hilal.glass.gradient`: `none`, `workspace`, `aurora`, `sunset`,
`ocean`). `none` and `workspace` follow the active workspace or global accent
color (as well as site and Boost colors); picking an accent color while a fixed
preset (`aurora`, `sunset`, `ocean`) is active switches the gradient to
`workspace` so the new color shows immediately. Clear glass and dark mode scale
non-zero tint opacity up slightly so text stays readable.

## Where the glass goes

- The frame: sidebar, top bar and the gap around the page.
- The new tab page: its browser is made transparent (only for new tab
  pages; websites keep their own background), so the window's glass shows
  through the default background, while Tint and curated background colors
  apply a translucent color wash over the glass. Its search field, date,
  tiles and chips turn to glass. A photo background still wins.
- Firefox's anchored panels (downloads, extensions, site information): on
  macOS 26+ glass mode turns on `widget.macos.native-popovers`, so they are
  NSPopovers, which the system draws as Liquid Glass. Upstream marks that
  pref experimental, which is why only glass mode uses it.
- Context menus: native menus on macOS, already glass there; on Windows 11
  DWM's Acrylic shows through.
- Everything the shell opens over the page (menus, the color panel, the
  workspace dialog, the command bar, the toast) shares one glass material:
  translucent, frosted while open, with a lit rim.
- The selected tab's pill.

Websites and Settings pages stay opaque.

## How each platform draws it

| Platform | Backend (`hilal-glass-backend`) | Who draws the glass |
|----------|---------------------------------|---------------------|
| macOS 26 and later | `liquid` | `NSGlassEffectView`, the AppKit view behind SwiftUI's `glassEffect` |
| macOS 13 to 15 | `vibrant` | `NSVisualEffectView`, the sidebar material |
| Windows 11 22H2 and later | `mica` | DWM's Mica backdrop |
| Linux, Windows 10 | `css` | A tint, two soft highlights and light rims, painted once |

On macOS, `HilalGlass.js` adds `#hilal-glass-backdrop`, a window-sized
element with `-moz-default-appearance: -moz-sidebar`. Gecko reports it to the
widget as a sidebar vibrancy region, and `changes/widget/cocoa/liquid-glass.patch`
draws that region with `NSGlassEffectView` when the class exists. The class
is looked up at run time, so the build does not need the macOS 26 SDK. The
glass takes the window's corner radius. In glass mode the root background is
a translucent tint and the root drops the `-moz-mac-window` appearance that
`global.css` gives every macOS root (Gecko always reports that one as
opaque). Gecko then makes the window non-opaque. Liquid Glass needs that: in
an opaque window it renders as a flat gray slab. The old vibrant material
does not, which is why it hides the problem.

On Windows, the shell sets `widget.windows.mica`. Gecko and DWM handle the
rest, and `@media (-moz-windows-mica)` makes the root translucent.

SwiftUI is not used directly. The macOS build is cross-compiled on Linux,
where no Swift toolchain for macOS is available, and `NSGlassEffectView` is
the same material without a Swift runtime in the process.

## Cost

- The native backends are composited by the window server or DWM. Gecko adds
  no layer and no texture for them.
- `backdrop-filter` is used only on the shell's menus and on the compact
  sidebar and top bar, and only while they are shown.
- The selected tab's glass pill moves with `transform`, so nothing else is
  laid out. Its requestAnimationFrame loop runs only while the pill travels,
  about 300 ms per switch.

## The glass pill

The selected tab gets a glass pill that slides to the next selected tab.
The motion follows BitChord's GlassSelectionPill (Android, Compose): a
damped spring stepped with semi-implicit Euler at 240 Hz, so long frames
stay stable, and a stretch along the path that grows with speed. Only the
ideas were reused; Hilal's code is its own (BitChord's code is GPL-3.0).

## Testing

`scripts/ci/ui-smoke.py` turns the mode on and off. It checks the backend
for the OS and the backdrop on macOS, and that the pill lands on the newly
selected row. It also saves `02-glass.png` and, on CI, `02-glass-window.png`.
The second one is the only shot that shows the native glass, because
Marionette screenshots contain only what Gecko paints.
