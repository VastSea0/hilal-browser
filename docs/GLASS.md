# Glass window material

The frame of the window (toolbar, sidebar and the gap around the page) can be
solid, glass or clear glass. Users choose it in the panel of the toolbar's
colors button and in Settings.

| Pref | Values |
|------|--------|
| `hilal.glass.mode` | `off` (the default), `glass`, `clear` |
| `hilal.glass.opacity` | 0 to 100: how much of the glass the tint covers |
| `hilal.glass.gradient` | `none`, `workspace`, `aurora`, `sunset`, `ocean` |

`none` and `workspace` tint the glass with the accent color, and the other
gradients have colors of their own.

## Who draws the glass

| System | Glass |
|--------|-------|
| macOS 26 and later | Liquid Glass (`NSGlassEffectView`) |
| macOS 13 to 15 | The sidebar material (`NSVisualEffectView`) |
| Windows 11 22H2 and later | Mica |
| Linux, Windows 10 | None. The tint covers a neutral color with a soft highlight. |

The system draws its glass behind the window, which costs Hilal nothing. What
Hilal does is to leave the window transparent there. Three files do that:

- `content/window/glass.css` paints the tint, and nothing below it where the
  system has glass.
- `HilalGlass.sys.mjs` asks Windows for Mica (`widget.windows.mica`), and
  macOS 26 for its own popovers around Firefox's panels
  (`widget.macos.native-popovers`, which Mozilla still calls experimental).
  Panels that have been open cannot turn into popovers, so that happens only
  when Hilal starts. It also makes the new tab page transparent. Websites stay
  opaque: one without a background of its own would let the window through.
- `changes/widget/cocoa/liquid-glass.patch` draws `NSGlassEffectView` where a
  style sheet asks for a sidebar (`-moz-default-appearance: -moz-sidebar`).
  It looks the class up at run time, so the build does not need the macOS 26
  SDK.

On macOS, Gecko always treats a window as opaque whose root element looks
like a window, which it does by default. `glass.css` therefore takes that
appearance away. In an opaque window, Liquid Glass is a flat gray slab.

The layer for macOS's glass, `body::before`, is always there and only looks
like a sidebar while glass is on. If it came and went, Gecko would build the
window anew, and panels that are open would vanish without an event.

`backdrop-filter` cannot blur a page from the window that shows it. Bars that
slide over the page are opaque for that reason.

## Testing

`scripts/ci/smoke/test_glass.py` checks where the window is transparent, and
on Windows that Mica shows there. GitHub's Windows runners have no graphics
card, so Mica is a plain gray on them. Whether the wallpaper shines through
can only be seen on a real computer.
