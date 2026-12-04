"""Run the two packaged browsers on the same runner with disposable profiles."""
import argparse
import functools
import http.server
import importlib.util
import json
import math
import os
from pathlib import Path
import platform
import shutil
import statistics
import subprocess
import tempfile
import threading
import time

spec = importlib.util.spec_from_file_location("smoke", Path(__file__).with_name("ui-smoke.py"))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

PROCESS_INFO = """
const done = arguments[arguments.length - 1];
ChromeUtils.requestProcInfo().then(parent => {
  const procs = [parent, ...parent.children];
  done({memory: procs.reduce((sum, p) => sum + p.memory, 0),
        cpu: Object.fromEntries(procs.map(p => [p.pid, p.cpuTime]))});
}, e => done({error: String(e)}));
"""

INTERACTIONS = """
const done = arguments[arguments.length - 1];
const diagnoseFrames = arguments[0];
(async () => {
  const frame = () => new Promise(r => window.requestAnimationFrame(r));
  const tabs = [gBrowser.selectedTab];
  const opened = [], switched = [];
  try {
    for (let i = 0; i < 20; i++) {
      let t = performance.now();
      const tab = gBrowser.addTrustedTab("about:blank", {skipAnimation: true, userContextId: tabs[0].userContextId});
      tabs.push(tab);
      gBrowser.selectedTab = tab;
      await frame(); await frame();
      opened.push(performance.now() - t);
    }
    for (let i = 0; i < 40; i++) {
      const t = performance.now();
      gBrowser.selectedTab = tabs[(i * 5) % tabs.length];
      await frame(); await frame();
      switched.push(performance.now() - t);
    }
    const frameTimings = {};
    if (diagnoseFrames) {
      // Exclude the tab-strip enter animations and the about:blank loads
      // from the settled control and switch measurements.
      await new Promise(resolve => window.setTimeout(resolve, 600));
      for (const mode of ["idle", "switch"]) {
        const samples = [];
        for (let i = 0; i < 40; i++) {
          const start = performance.now();
          if (mode === "switch") {
            gBrowser.selectedTab = tabs[(i * 5) % tabs.length];
          }
          const selected = performance.now();
          await frame();
          const nextFrame = performance.now();
          await frame();
          const end = performance.now();
          samples.push({select_ms: selected - start, next_frame_ms: nextFrame - selected,
                        frame_interval_ms: end - nextFrame, elapsed_ms: end - start});
        }
        frameTimings[mode] = samples;
      }
    }
    return {opened, switched, frameTimings};
  } finally {
    gBrowser.selectedTab = tabs[0];
    for (const tab of tabs.slice(1)) gBrowser.removeTab(tab, {animate: false});
  }
})().then(done, e => done({error: String(e)}));
"""


def time_sidebar_membership(m):
    # Keep element creation outside the measured section. Both packages run
    # their shipped reconciliation method on the same unchanged row lists.
    return m.script("""
      const samples = {};
      for (const size of [50, 200, 500]) {
        const rows = Array.from({length: size}, () => document.createElement("button"));
        const existing = new Map(rows.map(row => [row, row]));
        const calls = 250;
        samples[size] = [];
        for (let batch = 0; batch < 8; batch++) {
          const start = performance.now();
          for (let i = 0; i < calls; i++) gHilalShell.retireTabElements(null, existing, rows);
          if (batch) samples[size].push((performance.now() - start) * 1000 / calls);
        }
        if (existing.size !== size) throw new Error("Unchanged sidebar rows were removed");
      }
      return samples;
    """)


def percentile(samples, p):
    return sorted(samples)[math.ceil(len(samples) * p) - 1]


def session(binary, profile, condition, site, log, filter_install=None, startup_profile=None):
    port = smoke.free_port()
    prefs = {**smoke.USER_PREFS, "marionette.port": port, "hilal.welcome-screen.seen": True,
             "browser.startup.page": 3, "browser.sessionstore.restore_on_demand": True}
    (profile / "user.js").write_text("".join(
        f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items()))
    environment = os.environ.copy()
    if startup_profile:
        environment.update(MOZ_PROFILER_STARTUP="1", MOZ_PROFILER_STARTUP_INTERVAL="1",
                           MOZ_PROFILER_STARTUP_FILTERS="GeckoMain,Compositor,Renderer")
    start = time.perf_counter()
    proc = subprocess.Popen([str(binary), "-no-remote", "-marionette", "-remote-allow-system-access",
                             "-profile", str(profile)], stdout=log, stderr=subprocess.STDOUT,
                            env=environment)
    m = None
    try:
        m = smoke.Marionette(port, poll_interval=0.05)
        connected = time.perf_counter()
        m.send("WebDriver:NewSession", {"capabilities": {"alwaysMatch": {}}})
        session_ready = time.perf_counter()
        m.send("WebDriver:SetTimeouts", {"script": 120000})
        m.context("chrome")
        if not smoke.wait_for(m, "return !!window.gBrowser?.selectedBrowser && !!document.getElementById('hilal-header-shell')", 60, 0.05):
            raise ValueError("Browser chrome did not become usable")
        tabs = m.script("return gBrowser.tabs.length")
        record = {"startup_ms": (time.perf_counter() - start) * 1000,
                  "marionette_connect_ms": (connected - start) * 1000,
                  "marionette_session_ms": (session_ready - start) * 1000,
                  "build": m.script("return Services.appinfo.appBuildID"), "tabs": tabs}
        if startup_profile:
            error = m.script("""
              const [path, done] = arguments;
              Services.profiler.dumpProfileToFileAsync(path, 0).then(
                () => done(null), error => done(String(error)));
            """, [str(startup_profile.resolve())], asynchronous=True)
            if error or not startup_profile.is_file():
                raise RuntimeError(f"Could not save startup profile: {error}")
            return record
        if condition == "restore" and not smoke.wait_for(m, "return gBrowser.tabs.length >= 100", 30, 0.05):
            raise ValueError(f"Failed to restore fixture ({tabs} tabs)")
        record["restore_ready_ms"] = (time.perf_counter() - start) * 1000
        if condition == "restore":
            if not smoke.wait_for(m, "return gBrowser.selectedBrowser.contentTitle === 'Hilal benchmark'", 30, 0.05):
                raise ValueError("Selected page did not recover in the restored session")
            record["restore_page_ms"] = (time.perf_counter() - start) * 1000
        record["startup_timeline"] = m.script("""
          const t = Services.startup.getStartupInfo();
          return Object.fromEntries(["main", "firstPaint", "firstPaint2", "sessionRestored"]
            .filter(key => t[key] && t.process).map(key => [key, t[key] - t.process]));
        """)
        if condition == "restore":
            record["sidebar_us"] = {key: statistics.median(times)
                                    for key, times in time_sidebar_membership(m).items()}
        if filter_install is not None:
            record["filter"] = smoke.check_extension_filter(m, site, install=filter_install)
        if condition == "fresh":
            # A normal shutdown creates the returning profile for the next launch.
            return record
        if condition == "warm":
            m.context("content")
            timings = []
            for index in range(12):
                t = time.perf_counter()
                m.send("WebDriver:Navigate", {"url": f"{site}page.html?sample={index}"})
                if m.script("return document.title") != "Hilal benchmark":
                    raise ValueError("Local page did not render")
                timings.append((time.perf_counter() - t) * 1000)
            record["page_ms"] = timings
            m.context("chrome")
            before = m.script(PROCESS_INFO, asynchronous=True)
            interactions = m.script(INTERACTIONS, [platform.system() == "Darwin"], asynchronous=True)
            record.update(open_ms=interactions["opened"], switch_ms=interactions["switched"])
            time.sleep(2)
            after = m.script(PROCESS_INFO, asynchronous=True)
            time.sleep(2)
            idle = m.script(PROCESS_INFO, asynchronous=True)
            common = after["cpu"].keys() & idle["cpu"].keys()
            cpu_ns = sum(idle["cpu"][pid] - after["cpu"][pid] for pid in common)
            record.update(memory_before_mib=before["memory"] / 2**20, memory_settled_mib=idle["memory"] / 2**20,
                          idle_cpu_ms=cpu_ns / 1e6)
            if interactions["frameTimings"]:
                record["frame_timings"] = interactions["frameTimings"]
            count = m.script("""
              while (gBrowser.tabs.length < 100) {
                gBrowser.addTrustedTab(arguments[0] + "page.html?restore=" + gBrowser.tabs.length,
                  {createLazyBrowser: true, inBackground: true, skipAnimation: true,
                   userContextId: gBrowser.selectedTab.userContextId});
              }
              return gBrowser.tabs.length;
            """, [site])
            if count != 100:
                raise ValueError(f"Invalid restore fixture ({count} tabs)")
        return record
    finally:
        try:
            if m:
                try:
                    m.send("Marionette:Quit", {"flags": ["eAttemptQuit"]})
                except (OSError, smoke.MarionetteError):
                    pass
            proc.wait(timeout=20)
        finally:
            if m:
                m.sock.close()
            if proc.poll() is None:
                proc.kill()
                proc.wait()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--alpha4", type=Path, required=True)
    parser.add_argument("--candidate", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=Path("comparison"))
    parser.add_argument("--pairs", type=int, default=5)
    parser.add_argument("--profile-startup", action="store_true")
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    records = []
    report = {"system": platform.platform(), "runner": os.environ.get("ImageVersion"), "samples": records}
    with tempfile.TemporaryDirectory() as scratch:
        root = Path(scratch)
        pages = root / "pages"
        pages.mkdir()
        (pages / "page.html").write_text("<title>Hilal benchmark</title><h1>Local page</h1>" + "<p>Content</p>" * 250)
        smoke.write_filter_fixture(pages)
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=pages)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_port}/"
        try:
            for pair in range(args.pairs):
                builds = ["alpha4", "candidate"] if pair % 2 == 0 else ["candidate", "alpha4"]
                for label in builds:
                    profile = root / f"{pair}-{label}"
                    profile.mkdir()
                    with (args.out / f"{pair}-{label}.log").open("ab") as log:
                        conditions = ["fresh", "warm", "restore"]
                        if pair == 0:
                            conditions.append("filter-restart")
                        for condition in conditions:
                            install = None
                            if pair == 0 and condition in ("restore", "filter-restart"):
                                install = condition == "restore"
                            sample = session(getattr(args, label).resolve(), profile, condition, site, log, install)
                            records.append(dict(pair=pair, version=label, condition=condition, **sample))
                            (args.out / "samples.json").write_text(json.dumps(report, indent=2))
                            print(pair, label, condition, round(sample["startup_ms"]), flush=True)
                            if args.profile_startup and pair == 0 and condition == "fresh":
                                shutil.copytree(profile, root / f"profile-{label}",
                                                ignore=shutil.ignore_patterns("lock", ".parentlock", "parent.lock"))
            if args.profile_startup:
                for label in ("alpha4", "candidate"):
                    with (args.out / f"profile-{label}.log").open("wb") as log:
                        session(getattr(args, label).resolve(), root / f"profile-{label}",
                                "warm", site, log, startup_profile=args.out / f"startup-{label}.json")
        finally:
            server.shutdown()
            server.server_close()
    metrics = [("fresh", "startup_ms"), ("warm", "startup_ms"),
               ("warm", "marionette_connect_ms"), ("warm", "marionette_session_ms"),
               ("restore", "restore_ready_ms"), ("restore", "restore_page_ms"),
               ("warm", "page_ms"), ("warm", "open_ms"), ("warm", "switch_ms"),
               ("warm", "memory_settled_mib"), ("warm", "idle_cpu_ms")]
    summary = ["| Workload | alpha.4 | Candidate | Change |", "|---|---:|---:|---:|"]
    for condition, field in metrics:
        medians = []
        for label in ["alpha4", "candidate"]:
            samples = [r[field] for r in records if r["condition"] == condition and r["version"] == label]
            medians.append(statistics.median(percentile(s, .95) if isinstance(s, list) else s for s in samples))
        a, b = medians
        delta = f"{100 * (b / a - 1):+.1f}%" if a else "n/a"
        summary.append(f"| {condition} {field} | {a:.2f} | {b:.2f} | {delta} |")
    for size in ("50", "200", "500"):
        medians = [statistics.median(r["sidebar_us"][size] for r in records
                                     if r["version"] == version and "sidebar_us" in r)
                   for version in ("alpha4", "candidate")]
        a, b = medians
        delta = f"{100 * (b / a - 1):+.1f}%" if a else "n/a"
        summary.append(f"| {size} unchanged rows (microseconds) | {a:.2f} | {b:.2f} | {delta} |")
    frame_samples = [r for r in records if "frame_timings" in r]
    if frame_samples:
        for mode in ("idle", "switch"):
            for field in ("elapsed_ms", "select_ms", "next_frame_ms", "frame_interval_ms"):
                medians = [statistics.median(percentile([s[field] for s in r["frame_timings"][mode]], .95)
                                             for r in frame_samples if r["version"] == label)
                           for label in ("alpha4", "candidate")]
                a, b = medians
                delta = f"{100 * (b / a - 1):+.1f}%" if a else "n/a"
                summary.append(f"| macOS settled {mode} {field} p95 | {a:.2f} | {b:.2f} | {delta} |")
    filters = [r for r in records if "filter" in r]
    for r in filters:
        summary.append(f"\n{r['version']} {r['condition']} filtering: {r['filter']}")
    (args.out / "summary.md").write_text("\n".join(summary) + "\n")
    if any(not r["filter"]["ok"] for r in filters):
        raise SystemExit("Filtering failed; see summary.md and samples.json")


if __name__ == "__main__":
    main()
