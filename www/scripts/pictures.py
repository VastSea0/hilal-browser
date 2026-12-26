#!/usr/bin/env python3
"""Takes the pictures of the browser that the website and the README show.

    python3 www/scripts/pictures.py path/to/firefox [sidebar boost ...]

Needs Linux with X11, a screen of 2560x1600 with a window manager and a
compositor (Xvfb, openbox and picom will do), ImageMagick, and a connection to
the internet, because the pictures show real websites.
"""

import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

WWW = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(WWW.parent / "scripts/ci"))
from smoke.browser import Browser

PREFS = {
    "browser.tabs.inTitlebar": 1,
    "layout.css.devPixelsPerPx": "2",
    "browser.contentblocking.introCount": 20,  # No hints about the shield
}
WORKSPACES = [
    ("Personal", "\N{HOUSE BUILDING}", "blue", "cookie9"),
    ("Work", "\N{BRIEFCASE}", "orange", "cookie12"),
    ("Study", "\N{BOOKS}", "purple", "soft-burst"),
    ("Art", "\N{ARTIST PALETTE}", "pink", "flower"),
]
WIKIPEDIA = "https://en.wikipedia.org/wiki/"
SITES = {
    "pinned": [
        "https://www.youtube.com/",
        "https://github.com/",
        "https://www.openstreetmap.org/",
        "https://archive.org/",
    ],
    "moon": [WIKIPEDIA + "Crescent", WIKIPEDIA + "Lunar_phase", "https://science.nasa.gov/moon/moon-phases/"],
    "trips": ["https://en.wikivoyage.org/wiki/Istanbul", "https://en.wikivoyage.org/wiki/Cappadocia"],
    "others": [
        "https://github.com/VastSea0/hilal-browser",
        "https://developer.mozilla.org/en-US/",
        "https://news.ycombinator.com/",
    ],
}
# Wikipedia points at new buttons with a dot, and shows a card about each link that
# the pointer is on.
PAGE_STYLE = ".mw-pulsating-dot, .mwe-popups { display: none !important }"


class Camera:
    def __init__(self, binary, out):
        self.out = out
        self.logs = tempfile.TemporaryDirectory()
        self.browser = Browser(binary, self.logs.name, PREFS)

    def __enter__(self):
        self.browser.start()
        self.browser.js(
            """
              const sheets = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
              sheets.loadAndRegisterSheet(Services.io.newURI("data:text/css," + encodeURIComponent(args[0])), sheets.USER_SHEET);
              // Wikipedia asks for donations at the end of the year.
              const refuseBanners = request => {
                if (request.QueryInterface(Ci.nsIChannel).URI.spec.includes("BannerLoader")) {
                  request.cancel(Cr.NS_BINDING_ABORTED);
                }
              };
              Services.obs.addObserver(refuseBanners, "http-on-modify-request");
              window.maximize();
            """,
            PAGE_STYLE,
        )
        # uBlock Origin has another icon until its lists are loaded.
        self.browser.wait(
            """
              const button = document.getElementById("ublock0_raymondhill_net-BAP");
              return button && !getComputedStyle(button).getPropertyValue("--webextension-toolbar-image").includes("loading");
            """,
            timeout=60,
        )
        return self

    def __exit__(self, *_):
        self.browser.kill()
        self.logs.cleanup()

    def shoot(self, name):
        time.sleep(1.5)
        with tempfile.NamedTemporaryFile(suffix=".png") as picture:
            subprocess.run(["import", "-window", "root", picture.name], check=True)
            for width in (1600, 800):
                file = self.out / f"desktop-{name}-{width}.webp"
                subprocess.run(["convert", picture.name, "-resize", str(width), "-quality", "86", file], check=True)
        print("desktop-" + name, flush=True)

    def set_pref(self, name, value):
        kind = {bool: "Bool", str: "String"}[type(value)]
        self.browser.js(f"Services.prefs.set{kind}Pref(args[0], args[1])", name, value)
        time.sleep(1)

    def fill(self):
        """Makes the workspaces and opens the tabs."""
        self.browser.js(
            """
              const { HilalWorkspaces } = ChromeUtils.importESModule(
                "moz-src:///browser/components/hilal/workspaces/HilalWorkspaces.sys.mjs"
              );
              const [workspaces, sites] = args;
              for (const [i, [name, emoji, color, shape]] of workspaces.entries()) {
                const look = { name, emoji, color, shape };
                i ? HilalWorkspaces.add(look) : HilalWorkspaces.change("default", look);
              }
              const open = url => gBrowser.addTrustedTab(url, { skipAnimation: true });
              const first = gBrowser.selectedTab;
              sites.pinned.forEach(url => gBrowser.pinTab(open(url)));
              gBrowser.addTabGroup(sites.moon.map(open), { label: "Moon notes", color: "blue" });
              sites.others.forEach(open);
              gBrowser.addTabGroup(sites.trips.map(open), { label: "Trips", color: "purple" }).collapsed = true;
              gBrowser.selectedTab = gBrowser.tabGroups[0].tabs[0];
              gBrowser.removeTab(first);
            """,
            WORKSPACES,
            SITES,
        )

    def go_to_article(self):
        self.browser.js("gBrowser.selectedTab = gBrowser.tabGroups[0].tabs[0]")
        self.rest_pointer()
        self.wait_for_pages()

    def rest_pointer(self):
        """Moves the pointer to the margin of the page, where nothing shows that it is there."""
        margin = self.browser.js("return Math.round(10 - gBrowser.tabpanels.clientWidth / 2)")
        self.browser.hover("#tabbrowser-tabpanels", x=margin)

    def wait_for_pages(self):
        self.browser.wait("return !gBrowser.tabs.some(tab => tab.hasAttribute('busy'))", timeout=60)

    def set_mode(self, mode):
        """Loads the pages again, because some sites have another icon in the dark."""
        self.browser.js(
            """
              const { HilalTheme } = ChromeUtils.importESModule("moz-src:///browser/components/hilal/HilalTheme.sys.mjs");
              HilalTheme.setMode(args[0]);
              gBrowser.reloadTabs(gBrowser.openTabs);
              await new Promise(resolve => setTimeout(resolve, 1000));
            """,
            mode,
        )
        self.wait_for_pages()

    def show(self, address):
        self.browser.js("gBrowser.selectedTab = gBrowser.addTrustedTab(args[0])", address)


def sidebar(camera):
    camera.shoot("sidebar")


def dark(camera):
    camera.set_mode("dark")
    camera.shoot("dark")
    camera.set_mode("light")


def search(camera):
    camera.set_pref("hilal.newtab.mode", "commandbar")
    camera.browser.press("Accel+T")
    camera.browser.type("wiki")
    camera.shoot("search")
    camera.browser.press("Escape", "Escape")


def peek(camera):
    with camera.browser.in_page():
        camera.browser.click("p a[href$='/wiki/Moon']", modifier="Alt")
    camera.browser.wait("return !!gBrowser.selectedTab.splitview")
    camera.rest_pointer()
    camera.wait_for_pages()
    camera.shoot("peek")
    camera.browser.press("Escape")


def colors(camera):
    camera.browser.click("#hilal-colors-button")
    camera.shoot("colors")
    camera.browser.press("Escape")


def new_tab(camera):
    camera.show("about:newtab")
    camera.shoot("new-tab")


def settings(camera):
    camera.show("about:preferences#appearance")
    camera.shoot("settings")


def top(camera):
    camera.set_pref("sidebar.verticalTabs", False)
    camera.shoot("top")
    camera.set_pref("sidebar.verticalTabs", True)


def boost(camera):
    camera.browser.click("#hilal-boosts-button")
    camera.browser.wait(
        "const card = document.querySelector('.hilal-boost-editor'); return card && !card.getAnimations().length"
    )
    camera.browser.draw(".hilal-boost-editor .wheel", (12, 12), (0, -10), (-14, -30))
    camera.browser.flip(".hilal-boost-editor [name=tintBrowser]")
    camera.shoot("boost")


def main(binary, *names):
    os.environ["XDG_CURRENT_DESKTOP"] = "GNOME"  # The browser draws its own window buttons.
    out = WWW / "public/screens"
    if not names or "welcome" in names:
        with Camera(binary, out) as camera:
            camera.show("about:welcome")
            camera.browser.js("gBrowser.removeTab(gBrowser.tabs[0])")
            camera.shoot("welcome")
    with Camera(binary, out) as camera:
        camera.fill()
        for scene in (sidebar, dark, search, peek, colors, top, new_tab, settings, boost):
            if not names or scene.__name__ in names:
                camera.go_to_article()
                scene(camera)


if __name__ == "__main__":
    main(*sys.argv[1:])
