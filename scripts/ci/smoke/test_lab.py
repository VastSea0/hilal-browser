"""Temporary: uses the browser at random on systems that the author does not have."""

import base64
import os
import re
import subprocess
import sys
import tempfile
import time
import traceback
import unittest
from pathlib import Path

from . import lab_monkey
from .browser import Browser
from .case import SmokeTest

IS_MAC = sys.platform == "darwin"
IS_WINDOWS = sys.platform == "win32"

COPY_SCREEN = """
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$area = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$picture = New-Object System.Drawing.Bitmap $area.Width, $area.Height
[System.Drawing.Graphics]::FromImage($picture).CopyFromScreen($area.Location, [System.Drawing.Point]::Empty, $area.Size)
$picture.Save('FILE', [System.Drawing.Imaging.ImageFormat]::Jpeg)
"""
EVENTS = """
Get-WinEvent -FilterHashtable @{LogName='Application'; ProviderName='Application Error'; StartTime=(Get-Date).AddMinutes(-40)} -ErrorAction SilentlyContinue |
  Select-Object -First 6 | ForEach-Object { $_.TimeCreated.ToString('HH:mm:ss') + ' ' + ($_.Message -replace '\\s+', ' ') }
"""


def shoot(name):
    """The whole screen, with everything that the system draws."""
    file = Path(tempfile.mkdtemp()) / "screen.jpg"
    if IS_MAC:
        subprocess.run(["screencapture", "-x", "-t", "jpg", str(file)], check=True)
        subprocess.run(["sips", "-Z", "1200", "-s", "formatOptions", "60", str(file)], check=True, capture_output=True)
    elif IS_WINDOWS:
        subprocess.run(["powershell", "-NoProfile", "-Command", COPY_SCREEN.replace("FILE", str(file))], check=True)
    else:
        subprocess.run(["import", "-window", "root", "-quality", "60", str(file)], check=True)
    data = base64.b64encode(file.read_bytes()).decode()
    for i in range(0, len(data), 8000):
        print(f"LAB-IMAGE {name} {data[i:i + 8000]}", flush=True)


@unittest.skipUnless(os.environ.get("LAB"), "Only for the lab")
class LabTest(SmokeTest):
    def play(self, name, game, seed, *args):
        out = Path(tempfile.mkdtemp())
        options = {**SmokeTest.browser.options, "remote.prefs.recommended": False, "browser.dom.window.dump.enabled": True}
        browser = Browser(SmokeTest.browser.binary, out, options)
        print(f"LAB == {name} {seed}", flush=True)
        try:
            browser.start()
            if IS_MAC:
                # The first browser would stay in front.
                browser.js(
                    "Cc['@mozilla.org/widget/macdocksupport;1'].getService(Ci.nsIMacDockSupport).activateApplication(true)"
                )
            game(browser, self.site.url("").rstrip("/"), seed, int(os.environ.get("LAB_SECONDS", "45")), *args, shoot)
        except Exception:
            print("LAB FAILED", ascii(traceback.format_exc())[-1500:], flush=True)
        log = (out / "browser.log").read_text(errors="replace")
        for line in re.findall(r"^(?:ABNORMAL|###!!!|.*(?:panicked|Assertion fail|MOZ_CRASH|Hit MOZ_)).*", log, re.M)[:12]:
            print("LAB LOG", ascii(line)[:400], flush=True)
        if not browser.is_running():
            for line in log.splitlines()[-30:]:
                print("LAB LAST", ascii(line)[:300], flush=True)
        browser.kill()

    def test_lab(self):
        SmokeTest.browser.js("window.minimize()")
        began = time.time()
        for seed in range(4):
            self.play("windows", lab_monkey.windows, 201 + seed, seed % 2 == 1)
            self.play("clicks", lab_monkey.clicks, 301 + seed)
        if IS_MAC:
            for report in Path.home().glob("Library/Logs/DiagnosticReports/*.ips"):
                if report.stat().st_mtime > began:
                    print("LAB REPORT", report.name, ascii(report.read_text(errors="replace"))[:6000], flush=True)
        if IS_WINDOWS:
            events = subprocess.run(["powershell", "-NoProfile", "-Command", EVENTS], capture_output=True, text=True)
            for line in events.stdout.splitlines():
                print("LAB EVENT", ascii(line)[:900], flush=True)
