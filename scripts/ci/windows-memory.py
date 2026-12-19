import json
import runpy
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import psutil

smoke = runpy.run_path(str(Path(__file__).with_name("ui-smoke.py")))
out = Path("measurements")
out.mkdir()
binary = Path(sys.argv[1]).resolve()
print("RAM MiB", psutil.virtual_memory().total // 2**20)


def measure(name, prefs, automate=True):
    profile = Path(tempfile.mkdtemp())
    cmd = [str(binary), "-no-remote", "-profile", str(profile)]
    if automate:
        port = smoke["free_port"]()
        prefs = {**prefs, "marionette.port": port}
        cmd.extend(["-marionette", "-remote-allow-system-access"])
    (profile / "user.js").write_text("".join(
        f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items()))
    print(name, prefs)
    start = time.monotonic()
    proc = subprocess.Popen(cmd)
    m = None

    def sample(stage):
        types = {}
        if m:
            info = smoke["extension_snapshot"](m)
            types = {p["pid"]: p["type"] for p in info["processes"]}
        rows = []
        for p in psutil.process_iter(["name"]):
            if (p.info["name"] or "").lower() not in ("hilal.exe", "firefox.exe"):
                continue
            try:
                mem = p.memory_full_info()
                rows.append([p.pid, types.get(p.pid, "?"), mem.uss, mem.private, mem.rss])
            except psutil.NoSuchProcess:
                continue
        assert rows
        totals = [round(sum(p[i] for p in rows) / 2**20, 1) for i in (2, 3, 4)]
        print(name, stage, len(rows), "USS/private commit/sum RSS MiB", totals,
              [(p[1], round(p[2]/2**20)) for p in rows])
        (out / f"{name}-{stage}.json").write_text(json.dumps(rows))
    try:
        if automate:
            m = smoke["Marionette"](port)
            m.send("WebDriver:NewSession", {"capabilities": {}})
            m.context("chrome")
            assert smoke["wait_for"](m, "return !!document.getElementById('hilal-welcome-overlay')", 30)
        for second in [7]:
            time.sleep(max(0, start + second - time.monotonic()))
            sample(f"welcome-{second}")
        if m:
            print(m.script("""
              return [Services.prefs.getBoolPref('dom.ipc.processPrelaunch.enabled'),
                      Services.prefs.getIntPref('dom.ipc.processPrelaunch.fission.number'),
                      Services.prefs.getBoolPref('browser.newtab.preload'), !!gBrowser.preloadedBrowser,
                      gBrowser.tabs.map(t => t.linkedBrowser.currentURI.spec)];
            """))
            m.screenshot(out / f"{name}-welcome.png")
            for _ in range(6):
                if not m.script("return !!document.getElementById('hilal-welcome-overlay')"):
                    break
                m.script("document.querySelector('#hilal-welcome-overlay .hw-primary')?.click()")
                time.sleep(0.8)
            assert smoke["wait_for"](m, "return !document.getElementById('hilal-welcome-overlay')", 10)
            finished = time.monotonic()
            print(name, m.script('''
              return {version: WebExtensionPolicy.getByID("uBlock0@raymondhill.net")?.extension?.version,
                      tabs: gBrowser.tabs.map(t => [t.linkedBrowser.currentURI.spec, t.hidden, t.userContextId]),
                      workspaces: gHilalWorkspaces._workspaces.length, preload: !!gBrowser.preloadedBrowser};
            '''))
            for second in range(1, 47, 2):
                time.sleep(max(0, finished + second - time.monotonic()))
                sample(f"after-{second}")
            m.screenshot(out / f"{name}-after.png")
            m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
    finally:
        if m is None:
            subprocess.run(["taskkill", "/IM", "hilal.exe", "/T", "/F"])
        else:
            proc.wait(timeout=20)
        time.sleep(2)


xpi = binary.parent / "distribution/extensions/uBlock0@raymondhill.net.xpi"
stock = (binary.parent / "distribution/policies.json").read_bytes()
measure("released", {})
subprocess.run([sys.executable, "scripts/ci/stage-overlay.py", str(binary.parent)], check=True)
measure("patched", {})
policies = binary.parent / "distribution/policies.json"
custom = policies.read_bytes()
policies.write_bytes(stock)
measure("stable-default", {})
policies.write_bytes(custom)
measure("repeat", {})
measure("turkish", {"intl.locale.requested": "tr"})
