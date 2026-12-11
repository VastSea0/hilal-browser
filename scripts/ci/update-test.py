#!/usr/bin/env python3
"""Update an installed Hilal release to a new build through its own updater.

    python3 scripts/ci/update-test.py --old-dir old/firefox --mar new.complete.mar \
        --new-ini new/firefox/application.ini --out update-test

Serves an update.xml offering the MAR from a local server, points the old
install's update policy at it, lets the old browser download, verify and stage
the update, restarts it and checks that the new build is the one running. This
is what users of the previous release go through, so a broken signing key,
channel or updater shows up here before a release ships.
"""

import argparse
import configparser
import hashlib
import http.server
import importlib.util
import json
import os
import struct
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

spec = importlib.util.spec_from_file_location("ui_smoke", Path(__file__).with_name("ui-smoke.py"))
ui_smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ui_smoke)
Marionette, MarionetteError, free_port = ui_smoke.Marionette, ui_smoke.MarionetteError, ui_smoke.free_port

CHECK_JS = """
const [resolve] = arguments;
const { AppUpdater } = ChromeUtils.importESModule("resource://gre/modules/AppUpdater.sys.mjs");
const S = AppUpdater.STATUS;
const names = Object.fromEntries(
  Object.entries(S).filter(([, v]) => typeof v == "number").map(([k, v]) => [v, k])
);
const seen = [];
const au = new AppUpdater();
au.addListener(status => {
  seen.push(names[status]);
  if (status == S.DOWNLOAD_AND_INSTALL) {
    au.allowUpdateDownload();
  } else if (S.isTerminalStatus(status)) {
    resolve({ status: names[status], seen });
  }
});
au.check();
"""

APP_JS = """
const { AppConstants } = ChromeUtils.importESModule("resource://gre/modules/AppConstants.sys.mjs");
return {
  buildID: Services.appinfo.appBuildID,
  version: Services.appinfo.version,
  display: AppConstants.MOZ_APP_VERSION_DISPLAY,
  executable: Services.dirsvc.get("XREExeF", Ci.nsIFile).leafName,
};
"""


def launch(binary, profile, log):
    env = dict(os.environ, MOZ_CRASHREPORTER_DISABLE="1", MOZ_DISABLE_AUTO_SAFE_MODE="1")
    cmd = [binary, "-no-remote", "-marionette", "-remote-allow-system-access", "-profile", str(profile)]
    print("Launching:", " ".join(cmd), flush=True)
    return subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, env=env)


def session(port, timeout=120):
    m = Marionette(port, timeout=timeout)
    m.send("WebDriver:NewSession", {"capabilities": {}})
    m.send("WebDriver:SetTimeouts", {"script": 600000})
    m.context("chrome")
    return m


def invalid_signature_copy(data):
    # The MAR header has a signature count at offset 16, followed by the
    # first algorithm ID, signature length and signature bytes.
    if data[:4] != b"MAR1" or len(data) < 29:
        raise ValueError("Invalid MAR header")
    count, _, size = struct.unpack_from(">III", data, 16)
    if count != 1 or not 0 < size <= len(data) - 28:
        raise ValueError("Expected a MAR with one signature")
    return data[:28] + bytes([data[28] ^ 1]) + data[29:]


def check_update(m, old_dir, out, report):
    result = m.script(CHECK_JS, asynchronous=True)
    print("Update check:", result, flush=True)
    staging_log = old_dir / "updates" / "last-update.log"
    if sys.platform.startswith("linux") and result["status"] == "DOWNLOAD_FAILED" and staging_log.is_file():
        detail = staging_log.read_text(errors="replace")
        if ("ensure_copy_recursive: path doesn't exist" in detail
                and "/active-update.xml.tmp, rv: -1, err: 2" in detail and "failed: 6" in detail):
            report.setdefault("staging_retries", []).append(result)
            with (out / "staging-retry.log").open("a") as retry_log:
                retry_log.write(detail)
            result = m.script(CHECK_JS, asynchronous=True)
            print("Update check after transient staging error:", result, flush=True)
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--old-dir", required=True, help="install directory of the previous release")
    parser.add_argument("--mar", required=True, help="complete MAR of the new build")
    parser.add_argument("--new-ini", required=True, help="application.ini of the new build")
    parser.add_argument("--binary-name", default="firefox")
    parser.add_argument("--expect-executable", help="expected browser executable basename after updating")
    parser.add_argument("--distribution-dir", default="distribution")
    parser.add_argument("--macos-entitlements", type=Path)
    parser.add_argument("--verify-signature-rejection", action="store_true")
    parser.add_argument("--out", default="update-test")
    args = parser.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    old_dir = Path(args.old_dir).resolve()
    binary = str(old_dir / args.binary_name)

    ini = configparser.ConfigParser()
    ini.read(args.new_ini)
    new_build = ini["App"]["BuildID"]
    new_version = ini["App"]["Version"]

    mar = Path(args.mar).resolve()
    data = mar.read_bytes()
    serve_dir = Path(tempfile.mkdtemp(prefix="hilal-updates-"))
    port = free_port()
    base = f"http://127.0.0.1:{port}"

    def offer_update(name, archive):
        (serve_dir / name).write_bytes(archive)
        (serve_dir / "update.xml").write_text(
            '<?xml version="1.0"?>\n<updates>\n'
            f'  <update type="minor" displayVersion="test" appVersion="{new_version}" '
            f'platformVersion="{new_version}" buildID="{new_build}" actions="showURL">\n'
            f'    <patch type="complete" URL="{base}/{name}" hashFunction="sha512" '
            f'hashValue="{hashlib.sha512(archive).hexdigest()}" size="{len(archive)}"/>\n'
            "  </update>\n</updates>\n"
        )

    if args.verify_signature_rejection:
        offer_update("invalid-signature.mar", invalid_signature_copy(data))
    else:
        offer_update("update.mar", data)

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(serve_dir), **kw)

        def translate_path(self, path):
            # Firefox asks for /update.xml?force=1 and the like.
            return str(serve_dir / Path(path.split("?")[0]).name)

        def log_message(self, fmt, *a):
            print("server:", fmt % a, flush=True)

    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()

    policies_path = old_dir / args.distribution_dir / "policies.json"
    policies = json.loads(policies_path.read_text())
    policies["policies"]["AppUpdateURL"] = f"{base}/update.xml"
    policies["policies"].pop("DisableAppUpdate", None)
    policies_path.write_text(json.dumps(policies, indent=2))
    if args.macos_entitlements:
        subprocess.run(["codesign", "--sign", "-", "--force", "--deep", "--entitlements",
                        str(args.macos_entitlements.resolve()), str(old_dir)], check=True)

    profile = Path(tempfile.mkdtemp(prefix="hilal-update-"))
    mport = free_port()
    prefs = {
        "marionette.port": mport,
        # Marionette's recommended prefs turn updates off for automation.
        "remote.prefs.recommended": False,
        "app.update.disabledForTesting": False,
        "app.update.auto": True,
        "app.update.staging.enabled": True,
        "app.update.log": True,
        "browser.shell.checkDefaultBrowser": False,
        "hilal.welcome-screen.seen": True,
    }
    (profile / "user.js").write_text(
        "".join(f"user_pref({json.dumps(k)}, {json.dumps(v)});\n" for k, v in prefs.items())
    )

    report = {"new_build": new_build, "new_version": new_version}
    ok = False
    proc = None
    m = None
    log = open(out / "browser.log", "w")
    try:
        proc = launch(binary, profile, log)
        m = session(mport)
        report["before"] = m.script(APP_JS)
        print("Running:", report["before"], flush=True)
        if report["before"]["buildID"] >= new_build:
            raise MarionetteError(f"old build {report['before']['buildID']} is not older than {new_build}")
        m.script("""
          Services.prefs.setStringPref("hilal.test.update-profile", "keep");
          Services.prefs.savePrefFile(null);
        """)

        if args.verify_signature_rejection:
            rejected = check_update(m, old_dir, out, report)
            report["invalid_signature"] = rejected
            detail = (old_dir / "updates" / "last-update.log").read_text(errors="replace")
            (out / "invalid-signature.log").write_text(detail)
            if rejected["status"] != "DOWNLOAD_FAILED" or "failed: 19" not in detail:
                raise MarionetteError("The updater did not report a certificate verification failure")
            print("PASS updater rejected the invalid MAR signature", flush=True)
            offer_update("update.mar", data)

        result = check_update(m, old_dir, out, report)
        report["check"] = result
        if result["status"] != "READY_FOR_RESTART":
            raise MarionetteError(f"update did not get ready: {result}")

        try:
            m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
        except MarionetteError:
            pass
        proc.wait(timeout=60)

        # The next start applies the staged update and relaunches the browser
        # with the same arguments, so Marionette comes back on the same port.
        proc = launch(binary, profile, log)
        m = session(mport, timeout=300)
        deadline = time.time() + 120
        after = m.script(APP_JS)
        while after["buildID"] != new_build and time.time() < deadline:
            time.sleep(2)
            try:
                m = session(mport, timeout=30)
                after = m.script(APP_JS)
            except MarionetteError:
                pass
        report["after"] = after
        print("After restart:", after, flush=True)
        report["profile_retained"] = m.script(
            'return Services.prefs.getStringPref("hilal.test.update-profile", "")') == "keep"
        ok = (after["buildID"] == new_build and report["profile_retained"]
              and (not args.expect_executable or after["executable"] == args.expect_executable))
        try:
            m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
        except MarionetteError:
            pass
    except Exception as e:  # noqa: BLE001 - report every failure the same way
        report["error"] = f"{type(e).__name__}: {e}"
        print("ERROR", report["error"], flush=True)
    finally:
        server.shutdown()
        if m:
            try:
                m.send("Marionette:Quit", {"flags": ["eForceQuit"]})
            except (OSError, MarionetteError):
                pass
            m.sock.close()
        if proc and proc.poll() is None:
            try:
                proc.wait(timeout=15)
            except subprocess.TimeoutExpired:
                if os.name == "nt":
                    subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], check=False)
                else:
                    proc.kill()
                proc.wait(timeout=15)
        log.close()
        server.server_close()
        for name in ("last-update.log", "updates/0/update.log", "updates/last-update.log"):
            for root in (old_dir, Path.home() / ".cache" / "mozilla"):
                for f in (root.rglob(Path(name).name) if root.is_dir() else []):
                    if f.is_file() and f.stat().st_size < 5_000_000:
                        (out / f"{f.parent.name}-{f.name}").write_bytes(f.read_bytes())
        report["ok"] = ok
        (out / "report.json").write_text(json.dumps(report, indent=2))
        print("PASS" if ok else "FAIL", "update from the previous release", flush=True)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
