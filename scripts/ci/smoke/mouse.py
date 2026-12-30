"""The mouse of the computer.

Marionette's mouse exists only in the browser. This one also meets the system: the
edges of windows, its own way to drag things, and what else is on the screen."""

import ctypes
import os
import shutil
import subprocess
import sys
import time


class Mouse:
    _place = (0, 0)

    def move(self, x, y):
        """Moves in steps, as a hand does."""
        (left, top), self._place = self._place, (x, y)
        for step in range(1, 21):
            self._jump(left + (x - left) * step / 20, top + (y - top) * step / 20)
            time.sleep(0.03)

    def linger(self):
        """Stays where it is but for a pixel. macOS and Windows report a drag all the time, Linux only when it moves."""
        x, y = self._place
        for step in range(10):
            self._jump(x + step % 2, y)
            time.sleep(0.03)


class X11Mouse(Mouse):
    def _do(self, *command):
        subprocess.run(["xdotool", *map(str, command)], check=True)

    def _jump(self, x, y):
        self._do("mousemove", x, y)

    def press(self):
        self._do("mousedown", 1)

    def release(self):
        self._do("mouseup", 1)


class WindowsMouse(Mouse):
    def __init__(self):
        self._user32 = ctypes.windll.user32
        # Windows would scale the positions otherwise.
        self._user32.SetProcessDPIAware()

    def _send(self, event, x=0, y=0):
        self._user32.mouse_event(event, x, y, 0, 0)

    def _jump(self, x, y):
        width, height = (self._user32.GetSystemMetrics(size) for size in (0, 1))
        self._send(0x8001, round(x * 65535 / (width - 1)), round(y * 65535 / (height - 1)))

    def press(self):
        self._send(0x0002)

    def release(self):
        self._send(0x0004)


class Point(ctypes.Structure):
    _fields_ = (("x", ctypes.c_double), ("y", ctypes.c_double))


class MacMouse(Mouse):
    PRESSED, RELEASED, MOVED, DRAGGED = 1, 2, 5, 6

    def __init__(self):
        self._services = ctypes.CDLL("/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices")
        self._services.CGEventCreateMouseEvent.restype = ctypes.c_void_p
        self._services.CGEventCreateMouseEvent.argtypes = (ctypes.c_void_p, ctypes.c_uint32, Point, ctypes.c_uint32)
        self._services.CGEventPost.argtypes = (ctypes.c_uint32, ctypes.c_void_p)
        self._services.CGPreflightPostEventAccess.restype = ctypes.c_bool
        self._is_pressed = False

    def is_allowed(self):
        return self._services.CGPreflightPostEventAccess()

    def _send(self, event):
        self._services.CGEventPost(0, self._services.CGEventCreateMouseEvent(None, event, Point(*self._place), 0))

    def _jump(self, x, y):
        self._place = (x, y)
        self._send(self.DRAGGED if self._is_pressed else self.MOVED)

    def press(self):
        self._is_pressed = True
        self._send(self.PRESSED)

    def release(self):
        self._is_pressed = False
        self._send(self.RELEASED)


def find_mouse():
    """None where a program cannot move the mouse, as in Wayland."""
    if sys.platform == "win32":
        return WindowsMouse()
    if sys.platform == "darwin":
        mouse = MacMouse()
        return mouse if mouse.is_allowed() else None
    return X11Mouse() if "DISPLAY" in os.environ and shutil.which("xdotool") else None
