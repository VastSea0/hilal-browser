"""Record an X11 session of the installed release using the smoke-test driver."""
import json
import os
from pathlib import Path
import runpy
import signal
import subprocess
import tempfile
import time

smoke = runpy.run_path(str(Path(__file__).with_name("ui-smoke.py")))
wait_for = smoke["wait_for"]
app = "io.github.VastSea0.hilal-browser"
out = Path("capture")
profile_root = Path.home() / ".var/app" / app / "data"
profile_root.mkdir(parents=True, exist_ok=True)
profile = Path(tempfile.mkdtemp(dir=profile_root))
port = smoke["free_port"]()
prefs = {**smoke["USER_PREFS"], "marionette.port": port, "browser.tabs.inTitlebar": 1}
(profile / "user.js").write_text("".join(
    f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items()
))
subprocess.Popen(["openbox", "--sm-disable"])
time.sleep(1)
browser = subprocess.Popen([
    "flatpak", "run", "--user", "--runtime-version=" + os.environ["QA_RUNTIME"],
    app, "-no-remote", "-marionette",
    "-remote-allow-system-access", "-profile", str(profile)
])
driver = smoke["Marionette"](port)
driver.send("WebDriver:NewSession", {"capabilities": {}})
driver.context("chrome")
assert wait_for(driver, "return !!document.querySelector('#hilal-welcome-overlay .hw-primary')")
driver.script("window.maximize()")
time.sleep(2)
subprocess.run(["flatpak", "ps"], check=True)

def click(selector, index=0, content=False, delay=1.8):
    print("Click", selector, index, flush=True)
    locate = """
        const doc = arguments[2] ? gBrowser.selectedBrowser.contentDocument : document;
        const el = doc?.querySelectorAll(arguments[0])[arguments[1]];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const win = doc.defaultView;
        return [win.mozInnerScreenX + r.x + r.width / 2,
                win.mozInnerScreenY + r.y + r.height / 2];
    """
    args = [selector, index, content]
    x, y = driver.script(locate, args)
    subprocess.run(["xdotool", "mousemove", str(round(x)), str(round(y))], check=True)
    time.sleep(0.35)
    driver.script("""
        const doc = arguments[2] ? gBrowser.selectedBrowser.contentDocument : document;
        doc.querySelectorAll(arguments[0])[arguments[1]].click();
    """, args)
    time.sleep(delay)

recorder = subprocess.Popen([
    "ffmpeg", "-nostdin", "-loglevel", "error", "-f", "x11grab",
    "-video_size", "1440x900", "-framerate", "24", "-i", os.environ["DISPLAY"],
    "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out / "Hilal-0.5.0-Linux.mp4")
])
try:
    time.sleep(2)
    for _ in range(6):
        if not driver.script("return !!document.getElementById('hilal-welcome-overlay')"):
            break
        click("#hilal-welcome-overlay .hw-primary")
    assert wait_for(driver, "return !document.getElementById('hilal-welcome-overlay')", 5)
    time.sleep(1)
    driver.script("""
        gBrowser.selectedBrowser.loadURI(Services.io.newURI('https://hilal-browser.vercel.app/'),
            {triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal()});
    """)
    assert wait_for(driver, """
        const b = gBrowser.selectedBrowser;
        return b.currentURI.spec.startsWith('https://') && !b.webProgress.isLoadingDocument;
    """, 25)
    time.sleep(3)
    print(driver.script("return gBrowser.selectedTab.label"), flush=True)
    subprocess.run(["xdotool", "mousemove", "1050", "640", "click", "--repeat", "5",
                    "--delay", "140", "5"], check=True)
    time.sleep(2)
    chips = "#hilal-workspaces-bar .hilal-ws-chip[data-workspace-id]"
    click(chips, 1)
    click("#hilal-settings-btn")
    assert wait_for(driver, """
        return !!gBrowser.selectedBrowser.contentDocument?.querySelector('#hubAccentSwatches button');
    """, 12)
    click("#hubAccentSwatches button", 4, content=True)
    click('#hubThemePills .hilal-mini-pill[data-theme-override="0"]', content=True)
    click('.hilal-hub-cat-row[data-goto="paneHilal"]', content=True)
    click(chips, 0, delay=3)
    assert driver.script("return gBrowser.selectedBrowser.currentURI.spec.startsWith('https://')")
finally:
    recorder.send_signal(signal.SIGINT)
    recorder.wait(timeout=20)
    subprocess.run(["flatpak", "kill", app], check=False)
