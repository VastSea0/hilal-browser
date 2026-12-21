"""Memory of a browser with the same eight sites open, on Windows.

    python browse-memory.py NAME path/to/browser.exe [path/to/ublock.xpi]
"""
import json
import runpy
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import psutil

SITES = [
    "https://en.wikipedia.org/wiki/Istanbul",
    "https://github.com/mozilla-firefox/firefox",
    "https://www.bbc.com/news",
    "https://www.theguardian.com/international",
    "https://www.youtube.com/",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    "https://www.hurriyet.com.tr/",
    "https://www.ntv.com.tr/",
]
smoke = runpy.run_path(str(Path(__file__).with_name("ui-smoke.py")))
out = Path("measurements")
out.mkdir(exist_ok=True)
name, binary = sys.argv[1], Path(sys.argv[2]).resolve()
xpi = Path(sys.argv[3]).resolve() if len(sys.argv) > 3 else None
port = smoke["free_port"]()
profile = Path(tempfile.mkdtemp())
prefs = dict(smoke["USER_PREFS"], **{"marionette.port": port, "hilal.welcome-screen.seen": True})
(profile / "user.js").write_text("".join(
    f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items()))
proc = subprocess.Popen([str(binary), "-no-remote", "-profile", str(profile), "-marionette",
                         "-remote-allow-system-access"])
result = {"name": name, "ram": psutil.virtual_memory().total // 2**20, "stages": {}}


def sample():
    types = {p["pid"]: p["type"] for p in smoke["extension_snapshot"](m)["processes"]}
    rows = []
    for p in psutil.process_iter(["name"]):
        if (p.info["name"] or "").lower() == binary.name.lower():
            try:
                mem = p.memory_full_info()
                rows.append([types.get(p.pid, "?"), mem.uss / 2**20, mem.private / 2**20])
            except psutil.NoSuchProcess:
                pass
    return rows


def stage(label, count=6, gap=8):
    runs = []
    for _ in range(count):
        runs.append(sample())
        time.sleep(gap)
    uss = statistics.median(sum(r[1] for r in run) for run in runs)
    commit = statistics.median(sum(r[2] for r in run) for run in runs)
    by_type = {}
    for r in runs[-1]:
        by_type[r[0]] = by_type.get(r[0], 0) + r[1]
    result["stages"][label] = {"uss": round(uss), "commit": round(commit), "processes": len(runs[-1]),
                               "uss_by_type": {k: round(v) for k, v in sorted(by_type.items())}}
    print(f"RESULT {name} {label} USS {uss:.0f} commit {commit:.0f} MiB {json.dumps(result['stages'][label])}", flush=True)


try:
    m = smoke["Marionette"](port)
    m.send("WebDriver:NewSession", {"capabilities": {}})
    m.context("chrome")
    if xpi:
        m.send("Addon:Install", {"path": str(xpi), "temporary": False, "allowPrivateBrowsing": False})
    ready = """return WebExtensionPolicy.getByID("uBlock0@raymondhill.net")?.extension?.version"""
    assert smoke["wait_for"](m, ready, 60)
    result["ublock"] = m.script(ready)
    time.sleep(40)
    stage("idle", 3)
    for url in SITES:
        m.script("""
          gBrowser.selectedTab = gBrowser.addTab(arguments[0], {
            triggeringPrincipal: Services.scriptSecurityManager.createNullPrincipal({
              userContextId: gBrowser.selectedTab.userContextId }),
            userContextId: gBrowser.selectedTab.userContextId });
        """, [url])
        smoke["wait_for"](m, "return !gBrowser.selectedTab.hasAttribute('busy')", 25)
        time.sleep(5)
    result["tabs"] = m.script("return gBrowser.tabs.map(t => [t.linkedBrowser.currentURI.spec, t.label, t.hasAttribute('busy')])")
    print(json.dumps(result["tabs"]), flush=True)
    m.screenshot(out / f"{name}.png")
    time.sleep(30)
    stage("sites")
    # What putting the tabs nobody looks at to sleep would save.
    m.script("""
      const done = arguments[arguments.length - 1];
      (async () => {
        for (const t of gBrowser.tabs) if (!t.selected) { await gBrowser.prepareDiscardBrowser(t); gBrowser.discardBrowser(t, true); }
      })().then(() => done(true), e => done(String(e)));
    """, asynchronous=True)
    time.sleep(20)
    stage("asleep", 3)
    m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
    proc.wait(timeout=30)
finally:
    (out / f"{name}.json").write_text(json.dumps(result, indent=1))
    if proc.poll() is None:
        proc.kill()
