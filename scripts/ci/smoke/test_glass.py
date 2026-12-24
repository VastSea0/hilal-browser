"""The glass window material."""

import sys
import unittest

from .case import BrowserTest

# Linux has no glass of its own, so the frame stays opaque there.
SYSTEM_DRAWS_GLASS = sys.platform in ("darwin", "win32")


def difference(one, other):
    return sum(abs(a - b) for a, b in zip(one, other, strict=True))


class GlassTest(BrowserTest):
    def frame(self):
        """The color of the gap between the page and the edge of the window."""
        return self.browser.color_at(*self.browser.js("return [innerWidth - 3, innerHeight / 2]"))

    def page(self):
        """The color of the page next to that gap and its scrollbar."""
        return self.browser.color_at(
            *self.browser.js(
                "return [document.getElementById('tabbrowser-tabbox').getBoundingClientRect().right - 30, innerHeight / 2]"
            )
        )

    def wait_until(self, condition):
        """Waits for the window to be painted anew."""
        for _ in range(50):
            if condition():
                return
            self.browser.js("await new Promise(resolve => setTimeout(resolve, 100))")
        self.fail(f"The frame is {self.frame()}, the page is {self.page()}")

    def test_tint_covers_the_glass(self):
        solid = self.frame()
        self.assertEqual(solid[3], 255)
        self.set_prefs({"hilal.glass.mode": "glass", "hilal.glass.gradient": "sunset", "hilal.glass.opacity": 0})
        self.wait_until(lambda: difference(self.frame(), solid) > 9)
        untinted = self.frame()
        # The page has a shadow.
        self.assertAlmostEqual(untinted[3], 0 if SYSTEM_DRAWS_GLASS else 255, delta=20)
        self.set_prefs({"hilal.glass.opacity": 100})
        self.wait_until(lambda: difference(self.frame(), untinted) > 60)
        red, _, blue, alpha = self.frame()
        self.assertGreater(red, blue + 20)
        self.assertEqual(alpha, 255)

    def test_only_the_new_tab_page_lets_the_glass_through(self):
        self.browser.js("BrowserCommands.openTab()")
        self.browser.wait("return gBrowser.selectedBrowser.currentURI.spec == 'about:newtab'")
        plain = self.page()
        self.set_prefs({"hilal.glass.mode": "clear", "hilal.glass.gradient": "ocean", "hilal.glass.opacity": 80})

        def shows_glass():
            return difference(self.page(), plain) > 30 and difference(self.page(), self.frame()) < 6

        self.wait_until(shows_glass)
        self.browser.screenshot("glass-new-tab")

        self.open_tab("/long")
        self.wait_until(lambda: self.page() == [255, 255, 255, 255])
        self.browser.js("gBrowser.selectedTab = gBrowser.tabs[1]")
        self.wait_until(shows_glass)
        # The same tab goes to a website.
        self.browser.js("gBrowser.selectedBrowser.fixupAndLoadURIString(args[0], {"
                        " triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() })",
                        self.site.url("/two"))
        self.browser.wait("return gBrowser.selectedTab.label == 'Two'")
        self.wait_until(lambda: self.page() == [255, 255, 255, 255])

        self.browser.js("Services.prefs.clearUserPref('hilal.glass.mode'); BrowserCommands.openTab()")
        self.wait_until(lambda: self.page() == plain)

    @unittest.skipUnless(sys.platform == "win32", "only Windows draws Mica")
    def test_mica_is_behind_the_window(self):
        import ctypes  # noqa: PLC0415

        x, y = self.browser.js(
            "return [mozInnerScreenX + innerWidth - 3, mozInnerScreenY + innerHeight / 2].map(n => n * devicePixelRatio)"
        )

        def on_screen():
            user32, gdi32 = ctypes.windll.user32, ctypes.windll.gdi32
            user32.GetDC.restype = ctypes.c_void_p
            screen = ctypes.c_void_p(user32.GetDC(None))
            color = gdi32.GetPixel(screen, int(x), int(y))
            user32.ReleaseDC(None, screen)
            return [color & 255, color >> 8 & 255, color >> 16 & 255]

        solid = on_screen()
        self.set_prefs({"hilal.glass.mode": "glass", "hilal.glass.opacity": 0})
        self.browser.wait("return matchMedia('(-moz-windows-mica)').matches")
        self.wait_until(lambda: difference(on_screen(), solid) > 9)
        # Without Mica, a transparent window would be black.
        self.assertGreater(min(on_screen()), 95)
