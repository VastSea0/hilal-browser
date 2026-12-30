"""A packaged browser with its own profile, and real mouse and keyboard input."""

import base64
import contextlib
import json
import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from .marionette import Marionette, MarionetteError, connect
from .mouse import find_mouse

PREFS = {
    "app.update.disabledForTesting": True,
    # Not the first start, so there is no welcome.
    "browser.startup.homepage_override.mstone": "ignore",
    # The window counts as active, even if the system shows another one.
    "focusmanager.testmode": True,
}

ACCEL = "Meta" if sys.platform == "darwin" else "Control"

# https://www.w3.org/TR/webdriver2/#keyboard-actions
KEYS = {
    "Accel": {"Meta": "\ue03d", "Control": "\ue009"}[ACCEL],
    "Alt": "\ue00a",
    "Backspace": "\ue003",
    "Control": "\ue009",
    "Delete": "\ue017",
    "Down": "\ue015",
    "End": "\ue010",
    "Enter": "\ue007",
    "Escape": "\ue00c",
    "F11": "\ue03b",
    "Home": "\ue011",
    "Left": "\ue012",
    "PageDown": "\ue00f",
    "PageUp": "\ue00e",
    "Right": "\ue014",
    "Shift": "\ue008",
    "Space": " ",
    "Tab": "\ue004",
    "Up": "\ue013",
}

ELEMENT = "element-6066-11e4-a52e-4f735466cecf"


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def wait_for(attempt, complain, timeout=10):
    """Calls a function until it returns something true, and returns that."""
    deadline = time.monotonic() + timeout
    while not (result := attempt()):
        if time.monotonic() > deadline:
            raise AssertionError(complain(result))
        time.sleep(0.05)
    return result


class Browser:
    def __init__(self, binary, out, options):
        """The options are preferences."""
        self.binary = str(binary)
        self.out = Path(out)
        self.options = options
        self.folder = tempfile.TemporaryDirectory(prefix="hilal-smoke-", ignore_cleanup_errors=True)
        self.profile = Path(self.folder.name)
        self.prefs = {**PREFS, **options, "marionette.port": free_port()}
        self.command = [self.binary, "-no-remote", "-profile", str(self.profile)]
        self.environment = {**os.environ, "MOZ_CRASHREPORTER_DISABLE": "1", "MOZ_DISABLE_AUTO_SAFE_MODE": "1"}
        if self.binary.endswith(".AppImage"):
            # It unpacks itself there, and deletes that when it quits.
            self.environment["TMPDIR"] = self.folder.name
        self.mouse = find_mouse()
        self.process = None

    def is_running(self):
        return self.process is not None and self.process.poll() is None

    def start(self):
        (self.profile / "user.js").write_text(
            "".join(f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in self.prefs.items())
        )
        with open(self.out / "browser.log", "a") as log:
            self.process = subprocess.Popen(
                [*self.command, "-marionette", "-remote-allow-system-access", "-purgecaches"],
                stdout=log,
                stderr=subprocess.STDOUT,
                env=self.environment,
                start_new_session=True,
            )
        self.marionette = Marionette(self.prefs["marionette.port"])
        self.marionette.send("WebDriver:NewSession")
        self.marionette.send("Marionette:SetContext", value="chrome")
        self.wait("return window.gBrowserInit?.delayedStartupFinished", timeout=60)
        # With this mark, Firefox paints its address bar in stripes.
        self.js("document.documentElement.removeAttribute('remotecontrol')")
        return self

    def quit(self):
        """Quits the way a user does, so that the profile and session are saved."""
        self.js("window.setTimeout(() => Services.startup.quit(Services.startup.eAttemptQuit))")
        self.process.wait(60)
        self.marionette.close()

    def restart(self):
        self.quit()
        self.start()

    def kill(self):
        """Ends the browser like a crash does."""
        if self.is_running():
            # A launcher, an AppImage or a Flatpak runs the browser as another process.
            if sys.platform == "win32":
                subprocess.run(["taskkill", "/F", "/T", "/PID", str(self.process.pid)], check=True)
            else:
                os.killpg(self.process.pid, signal.SIGKILL)
            self.process.wait(30)
            # The browser can outlive what started it for a moment.
            while connection := connect(self.prefs["marionette.port"]):
                connection.close()
                time.sleep(0.1)

    def js(self, source, *args, sandbox="default"):
        """Runs the body of an async function in the browser window."""
        result = self.marionette.send(
            "WebDriver:ExecuteAsyncScript",
            script="const done = arguments[arguments.length - 1];"
            f"(async (...args) => {{ {source}\n }})(...[...arguments].slice(0, -1))"
            ".then(value => done({ value }), e => done({ error: `${e}\\n${e?.stack}` }));",
            args=args,
            sandbox=sandbox,
        )
        if "error" in result:
            raise MarionetteError(result["error"])
        return result.get("value")

    @contextlib.contextmanager
    def in_page(self):
        """Scripts and input go to the selected tab's page, not to the window."""
        page = self.js("""
          const { NavigableManager } = ChromeUtils.importESModule(
            "chrome://remote/content/shared/NavigableManager.sys.mjs"
          );
          return NavigableManager.getIdForBrowser(gBrowser.selectedBrowser);
        """)
        self.marionette.send("Marionette:SetContext", value="content")
        self.marionette.send("WebDriver:SwitchToWindow", handle=page, focus=False)
        try:
            yield
        finally:
            self.marionette.send("Marionette:SetContext", value="chrome")

    def wait(self, source, *args, timeout=10):
        """Waits until the script returns something true, and returns that."""
        return wait_for(
            lambda: self.js(source, *args),
            lambda result: f"Still {result!r} after {timeout} s: {source.strip()}",
            timeout,
        )

    def accept_question(self):
        """Waits for a question to the user, answers with OK, and returns its text."""

        def get_text():
            with contextlib.suppress(MarionetteError):
                return self.marionette.send("WebDriver:GetAlertText")

        text = wait_for(get_text, lambda _: "There is no question")
        self.marionette.send("WebDriver:AcceptAlert")
        return text

    def color_at(self, x, y):
        """What the window paints at a point, as [red, green, blue, alpha]."""
        return self.js(
            """
              const page = window.browsingContext.currentWindowGlobal;
              const picture = await page.drawSnapshot(new DOMRect(...args, 1, 1), 1, "transparent");
              const canvas = new OffscreenCanvas(1, 1).getContext("2d");
              canvas.drawImage(picture, 0, 0);
              return [...canvas.getImageData(0, 0, 1, 1).data];
            """,
            x,
            y,
        )

    def screenshot(self, name):
        data = self.marionette.send("WebDriver:TakeScreenshot", full=False, hash=False)
        (self.out / f"{name}.png").write_bytes(base64.b64decode(data))

    # Real input. Elements are given by a selector, or by a script that finds one.

    def _find(self, target):
        find = target if target.startswith("return ") else "return document.querySelector(arguments[0])"
        script = f"""
          const element = (function() {{ {find} }})(...arguments);
          element?.scrollIntoView({{ block: "nearest", inline: "nearest", behavior: "instant" }});
          return element;
        """
        found = wait_for(
            lambda: self.marionette.send("WebDriver:ExecuteScript", script=script, args=[target]),
            lambda _: f"There is no {target}",
        )
        return {ELEMENT: found[ELEMENT]}

    def pause(self):
        """Lets the window follow the input. No hand is as fast as a test."""
        self.js("for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve))")

    def _point(self, *actions, modifier=None):
        inputs = [{"type": "pointer", "id": "mouse", "parameters": {"pointerType": "mouse"}, "actions": actions}]
        if modifier:
            pauses = [{"type": "pause"}] * (len(actions) - 1)
            key = {"value": KEYS[modifier]}
            inputs.append({"type": "key", "id": "keys", "actions": [{"type": "keyDown", **key}, *pauses]})
            inputs[1]["actions"].append({"type": "keyUp", **key})
        self.marionette.send("WebDriver:PerformActions", actions=inputs)

    def release(self):
        """Lets go of the keys and buttons that a failed test still holds."""
        self.marionette.send("WebDriver:ReleaseActions")

    def hover(self, target, x=0, y=0):
        self._point({"type": "pointerMove", "origin": self._find(target), "x": x, "y": y})

    def click(self, target, button=0, x=0, y=0, modifier=None, count=1):
        press = [{"type": "pointerDown", "button": button}, {"type": "pointerUp", "button": button}]
        pause = {"type": "pause", "duration": 80}
        self._point(
            {"type": "pointerMove", "origin": self._find(target), "x": x, "y": y},
            *press,
            *[pause, *press] * (count - 1),
            modifier=modifier,
        )

    def flip(self, selector):
        """Clicks the button inside a moz-toggle."""
        self.click(f"return document.querySelector('{selector}').shadowRoot.querySelector('button')")

    def draw(self, target, *points):
        """Moves the mouse with its button held through points, in pixels from the middle of an element.

        An element that follows the mouse does not move the points."""
        left, top = self.js(
            "const { x, y, width, height } = args[0].getBoundingClientRect(); return [x + width / 2, y + height / 2]",
            self._find(target),
        )
        start, *moves = [
            {"type": "pointerMove", "x": round(left + x), "y": round(top + y), "duration": 20} for x, y in points
        ]
        self._point(start, {"type": "pointerDown", "button": 0}, *moves)
        self.pause()
        self._point({"type": "pointerUp", "button": 0})

    def drag(self, source, target, x=0, y=0):
        """Drops one element on another, x and y pixels from its middle."""
        self.js(
            """
              const [source, target, x, y] = args;
              const start = source.getBoundingClientRect();
              const end = target.getBoundingClientRect();
              const events = { window, parent: window, _EU_Ci: Ci, _EU_Cc: Cc };
              Services.scriptloader.loadSubScript("chrome://remote/content/external/EventUtils.js", events);
              await events.synthesizePlainDragAndDrop({
                srcElement: source,
                srcX: start.width / 2,
                srcY: start.height / 2,
                srcWindow: window,
                stepX: 5,
                stepY: 5,
                destElement: target,
                destWindow: window,
                dragEvent: {
                  clientX: end.left + end.width / 2 + x,
                  clientY: end.top + end.height / 2 + y,
                },
              });
            """,
            self._find(source),
            self._find(target),
            x,
            y,
        )

    def point_with_mouse(self, target, x=0, y=0):
        """Moves the mouse of the system to a place x and y pixels from the middle of an element."""
        self.mouse.move(
            *self.js(
                """
                  const [element, x, y] = args;
                  const { left, top, width, height } = element.getBoundingClientRect();
                  return [mozInnerScreenX + left + width / 2 + x, mozInnerScreenY + top + height / 2 + y]
                    .map(value => (value * devicePixelRatio) / desktopToDeviceScale);
                """,
                self._find(target),
                x,
                y,
            )
        )

    def drag_with_mouse(self, source, target, x=0, y=0):
        """Like drag(), with the mouse of the system."""
        self.point_with_mouse(source)
        self.mouse.press()
        self.point_with_mouse(target, x, y)
        self.mouse.linger()
        self.mouse.release()
        self.pause()
        self.point_with_mouse("#tabbrowser-tabbox")

    def _press(self, strokes):
        self.marionette.send("WebDriver:PerformActions", actions=[{"type": "key", "id": "keys", "actions": strokes}])

    def press(self, *shortcuts):
        """Presses keys such as "Accel+Alt+W" or "Enter"."""
        for shortcut in shortcuts:
            keys = [KEYS.get(key, key.lower() if len(key) == 1 else key) for key in shortcut.split("+")]
            self._press(
                [{"type": "keyDown", "value": key} for key in keys]
                + [{"type": "keyUp", "value": key} for key in reversed(keys)]
            )

    def type(self, text):
        self._press([{"type": kind, "value": char} for char in text for kind in ("keyDown", "keyUp")])
        self.pause()
