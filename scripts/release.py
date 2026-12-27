#!/usr/bin/env python3
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

"""The steps of a release that release.yml and android-release.yml run.

  release.py check [TAG]     Hilal's version is the same everywhere, and is TAG's
  release.py assemble TAG    collect the packages CI made from artifacts/ in dist/
  release.py notes TAG       print what the changelog says about a version
  release.py verify FILE     GitHub stores exactly what is in dist/; FILE is the
                             release as GitHub's API returns it
"""

import hashlib
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from shutil import copy

ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = ROOT / "artifacts"
DIST = ROOT / "dist"
VERSION_FILE = "changes/browser/config/version_display.txt"
METAINFO = "flatpak/io.github.VastSea0.hilal-browser.metainfo.xml"
RELEASES = "https://github.com/VastSea0/hilal-browser/releases/download"

# What a user can download. A release without one of these is not published.
PACKAGES = {
    "package-linux/*.linux-*.tar.xz": "Hilal-{version}-linux-x86_64.tar.xz",
    "package-appimage/*.AppImage": "Hilal-{version}-x86_64.AppImage",
    "package-macos-signed/*.dmg": "Hilal-Browser-v{version}-macOS.dmg",
    "package-windows/*.win64.zip": "Hilal-{version}-win64.zip",
    "package-windows/*.installer.exe": "Hilal-{version}-win64-setup.exe",
}
UPDATES = {
    "linux-x86_64": "package-linux/*.complete.mar",
    "macos-arm64": "package-macos-signed/*.complete.mar",
    "windows-x86_64": "package-windows/*.complete.mar",
}


def version_of(tag):
    match = re.fullmatch(r"v(\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?)", tag)
    if not match:
        sys.exit(f"A release tag looks like v0.5.0 or v0.6.0-beta.1, not {tag}")
    return match.group(1)


def artifact(pattern):
    found = sorted(ARTIFACTS.glob(pattern))
    if len(found) != 1:
        sys.exit(f"Expected one file for artifacts/{pattern}, found {len(found)}")
    return found[0]


def digest(path, algorithm):
    with path.open("rb") as file:
        return hashlib.file_digest(file, algorithm).hexdigest()


def check(tag=None):
    version = (ROOT / VERSION_FILE).read_text(encoding="utf-8").strip()
    newest = ET.parse(ROOT / METAINFO).find("releases/release")
    if tag and version_of(tag) != version:
        sys.exit(f"The tag is {tag}, but {VERSION_FILE} says {version}")
    if newest.get("version") != version:
        sys.exit(f"The newest release in {METAINFO} is not {version}")
    if (newest.get("type") == "development") != ("-" in version):
        sys.exit(f'type="development" in {METAINFO} is for pre-releases like 0.6.0-beta.1')
    changes("changelog.md", version)
    print(f"Hilal {version}")


def changes(changelog, version):
    text = (ROOT / changelog).read_text(encoding="utf-8")
    section = re.search(rf"^## \[{re.escape(version)}\].*?\n(.+?)(?=^## |\Z)", text, re.M | re.S)
    if not section:
        sys.exit(f"{changelog} has no section for {version}")
    return section.group(1).strip()


def notes(tag):
    changelog = "android/changelog.md" if tag.startswith("android-") else "changelog.md"
    print(changes(changelog, version_of(tag.removeprefix("android-"))))


def assemble(tag):
    version = version_of(tag)
    DIST.mkdir(exist_ok=True)

    # Every package must come from this commit and from the same CI run.
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    infos = {
        artifact(f"{Path(pattern).parent}/BUILD_INFO").read_text(encoding="utf-8")
        for pattern in PACKAGES
    }
    if len(infos) != 1:
        sys.exit("The packages are not from the same build:\n" + "\n".join(infos))
    build = dict(line.split("=", 1) for line in infos.pop().splitlines())
    if build["source"] != commit:
        sys.exit(f"The packages are built from {build['source']}, not from {commit}")
    copy(artifact("package-linux/BUILD_INFO"), DIST)

    for pattern, name in PACKAGES.items():
        copy(artifact(pattern), DIST / name.format(version=version))

    # www/api/update.ts reads this file from the release to answer update checks.
    updates = []
    for platform, pattern in UPDATES.items():
        mar = DIST / f"hilal-{tag}-{platform}.complete.mar"
        copy(artifact(pattern), mar)
        updates.append({
            "platform": platform,
            "url": f"{RELEASES}/{tag}/{mar.name}",
            "hashFunction": "sha512",
            "hashValue": digest(mar, "sha512"),
            "size": mar.stat().st_size,
        })
    manifest = {
        "version": version,
        "displayVersion": version,
        "appVersion": build["version"],
        "buildID": build["buildid"],
        "channel": "hilal-release",
        "detailsURL": f"https://hilal-browser.vercel.app/changelog#{tag}",
        "updates": updates,
    }
    (DIST / "hilal-update-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")


def verify(file):
    release = json.loads(Path(file).read_text(encoding="utf-8"))
    local = {path.name: f"sha256:{digest(path, 'sha256')}" for path in DIST.iterdir()}
    uploaded = {asset["name"]: asset["digest"] for asset in release["assets"]}
    if local != uploaded:
        wrong = sorted(name for name, _ in local.items() ^ uploaded.items())
        sys.exit("These files differ between dist/ and the release: " + ", ".join(set(wrong)))
    # The update server skips pre-releases, so nobody would get this one.
    if release["prerelease"]:
        sys.exit("The release is marked as a pre-release")


COMMANDS = {"check": check, "assemble": assemble, "notes": notes, "verify": verify}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        sys.exit(__doc__)
    COMMANDS[sys.argv[1]](*sys.argv[2:])
