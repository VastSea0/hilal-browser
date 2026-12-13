#!/usr/bin/env python3
"""Check that the AppImage keeps its profile from one launch to the next.

Every AppImage launch mounts the image at a new /tmp/.mount_* path, and
Firefox ties its default profile to the install path. This launches the
AppImage the way a user does (no -profile argument, a home of its own), goes
through the welcome screen, changes a setting, quits, and checks that the
next launch opens the same profile with the setting kept and no welcome.

Without FUSE (most CI runners), the image is extracted once and moved to a
new path before each launch, which is what the mount does to Firefox.

    xvfb-run python3 scripts/ci/appimage-profile.py Hilal-x86_64.AppImage
"""

import importlib.util
import json
import os
import shlex
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import uuid
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("ui_smoke", HERE / "ui-smoke.py")
ui_smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ui_smoke)
Marionette = ui_smoke.Marionette
MarionetteError = ui_smoke.MarionetteError

# Marionette's default port; without -profile there is no user.js to move it.
PORT = 2828

STATE_JS = r"""
return {
  launcher: Services.env.get("MOZ_APP_LAUNCHER"),
  profile: PathUtils.profileDir,
  gre: Services.dirsvc.get("GreD", Ci.nsIFile).path,
  legacyProfiles: Services.env.get("MOZ_LEGACY_PROFILES"),
  seen: Services.prefs.getBoolPref("hilal.welcome-screen.seen", false),
  marker: Services.prefs.getStringPref("hilal.ci.profile-marker", ""),
  welcome: !!document.getElementById("hilal-welcome-overlay"),
  tabs: gBrowser.tabs.length,
};
"""


def have_fuse():
    return os.path.exists("/dev/fuse") and bool(shutil.which("fusermount3") or shutil.which("fusermount"))


def port_closed():
    try:
        socket.create_connection(("127.0.0.1", PORT), timeout=2).close()
        return False
    except OSError:
        return True


def default_browser_command(home, url):
    """The command of the desktop entry Hilal registered for https links."""
    apps = home / ".local/share/applications"
    mimeapps = home / ".config/mimeapps.list"
    entry = None
    if mimeapps.exists():
        for line in mimeapps.read_text().splitlines():
            if line.startswith("x-scheme-handler/https="):
                entry = line.split("=", 1)[1].split(";")[0]
                break
    if not entry or not (apps / entry).exists():
        return None, entry
    for line in (apps / entry).read_text().splitlines():
        if line.startswith("Exec="):
            exec_line = line[len("Exec="):]
            return shlex.split(exec_line.replace("%u", url).replace("%U", url)), entry
    return None, entry


def main():
    appimage = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2] if len(sys.argv) > 2 else "appimage-profile")
    out.mkdir(parents=True, exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix="hilal-appimage-"))
    home = work / "home"
    home.mkdir()

    env = {k: v for k, v in os.environ.items()
           if k not in ("MOZ_LEGACY_PROFILES", "XRE_PROFILE_PATH", "XDG_CONFIG_HOME",
                        "XDG_DATA_HOME", "XDG_CACHE_HOME")}
    env.update(HOME=str(home), MOZ_CRASHREPORTER_DISABLE="1")

    fuse = have_fuse()
    extracted = None
    if not fuse:
        subprocess.run([str(appimage), "--appimage-extract"], cwd=work, check=True,
                       stdout=subprocess.DEVNULL)
        extracted = work / "squashfs-root"
    print(f"Launching through {'FUSE' if fuse else 'a moved extracted image'}", flush=True)

    marker = uuid.uuid4().hex
    states = []
    failures = []
    log = open(out / "browser.log", "ab")

    default_entry = None
    for launch in (1, 2, 3):
        if not fuse:
            moved = work / f".mount_Hilal{uuid.uuid4().hex[:6]}"
            extracted.rename(moved)
            extracted = moved
        # Without FUSE the next move would take the registered path away too.
        if launch == 3 and fuse:
            cmd, default_entry = default_browser_command(home, "about:blank")
            if not cmd:
                failures.append(f"Hilal did not register a usable default browser entry ({default_entry})")
                break
            if not Path(cmd[0]).exists():
                failures.append(f"the default browser entry runs {cmd[0]}, which is gone after Hilal quits")
                break
        else:
            cmd = [str(appimage) if fuse else str(extracted / "AppRun")]
        cmd += ["-marionette", "-remote-allow-system-access"]
        proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, env=env)
        try:
            m = Marionette(PORT, timeout=120)
            m.send("WebDriver:NewSession", {"capabilities": {}})
            m.send("WebDriver:SetTimeouts", {"script": 60000})
            m.context("chrome")
            ui_smoke.wait_for(m, "return typeof gBrowser != 'undefined' && !!gBrowser.selectedBrowser", 60)
            ui_smoke.wait_for(m, "return !!document.getElementById('hilal-header-shell')", 30)
            time.sleep(3)
            state = m.script(STATE_JS)
            states.append(state)
            print(f"Launch {launch}: {json.dumps(state)}", flush=True)
            m.screenshot(out / f"launch-{launch}.png")

            if launch == 1:
                # Finish the welcome screen as a user does and keep a setting.
                for _ in range(8):
                    if not m.script("return !!document.getElementById('hilal-welcome-overlay')"):
                        break
                    m.script("document.querySelector('#hilal-welcome-overlay .hw-primary')?.click()")
                    time.sleep(1)
                m.script(f"Services.prefs.setStringPref('hilal.ci.profile-marker', '{marker}')")
                # What the welcome screen's "Make Hilal the default" does.
                m.script("getShellService().setDefaultBrowser(false)")
                time.sleep(2)
            try:
                m.send("Marionette:Quit", {"flags": ["eAttemptQuit"]})
            except MarionetteError:
                pass
        except Exception as e:
            failures.append(f"launch {launch}: {e}")
            proc.kill()
        try:
            proc.wait(timeout=90)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
            failures.append(f"launch {launch}: the browser did not quit")
        deadline = time.time() + 60
        while time.time() < deadline and not port_closed():
            time.sleep(0.5)
        time.sleep(2)
        if failures:
            break

    first = states[0] if states else {}
    for i, state in enumerate(states[1:], start=2):
        if state["profile"] != first["profile"]:
            failures.append(f"launch {i} opened {state['profile']}, not {first['profile']}")
        if state["marker"] != marker:
            failures.append(f"launch {i} lost the setting changed in launch 1")
        if state["welcome"]:
            failures.append(f"launch {i} showed the welcome screen again")
    if len(states) > 1 and states[0]["gre"] == states[1]["gre"]:
        failures.append("the install path did not change between launches, so this tested nothing")

    roots = sorted(str(p.relative_to(home)) for p in home.rglob("profiles.ini"))
    for ini in home.rglob("profiles.ini"):
        (out / "profiles.ini").write_text(ini.read_text())
    report = {"fuse": fuse, "states": states, "profiles_ini": roots, "default_entry": default_entry,
              "failures": failures}
    (out / "report.json").write_text(json.dumps(report, indent=2))
    shutil.rmtree(work, ignore_errors=True)

    if failures:
        print("FAIL: " + "\n      ".join(failures))
        if (out / "profiles.ini").exists():
            print((out / "profiles.ini").read_text())
        return 1
    print(f"PASS: {len(states)} launches, the last through the default browser entry, kept "
          f"{first['profile']} and its settings")
    return 0


if __name__ == "__main__":
    sys.exit(main())
