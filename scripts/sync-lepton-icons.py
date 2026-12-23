#!/usr/bin/env python3
"""Updates the menu and panel icons from Firefox-UI-Fix, also called Lepton.

    scripts/sync-lepton-icons.py [REF]

REF is a tag, a branch or a full commit id, and master if left out. Hilal uses
only Lepton's icon rules and the images they name.
"""

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

UPSTREAM = "https://github.com/black7375/Firefox-UI-Fix"
ROOT = Path(__file__).resolve().parent.parent
LEPTON = ROOT / "changes/browser/components/hilal/content/lepton"
ICONS = "chrome://browser/content/hilal/lepton/icons/"

HEADER = """\
/* The icon rules of Firefox-UI-Fix (Lepton) at {commit}.
 * {upstream}
 * Under the Mozilla Public License 2.0. Written by scripts/sync-lepton-icons.py;
 * the userChrome.icon.* preferences in firefox-branding.js turn parts of it on. */
@namespace xul url("http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul");
@namespace html url("http://www.w3.org/1999/xhtml");
"""


def sync(ref, checkout):
    def git(*args):
        command = ["git", "-C", checkout, *args]
        return subprocess.run(command, check=True, stdout=subprocess.PIPE, text=True).stdout

    git("init", "--quiet")
    git("fetch", "--quiet", "--depth", "1", UPSTREAM, ref)
    git("checkout", "--quiet", "FETCH_HEAD")
    commit = git("rev-parse", "HEAD").strip()

    css = (checkout / "css/leptonChrome.css").read_text(encoding="utf-8")
    start = css.index("/** Icons ***")
    rules = css[start : css.index("/*@ DEPRECATED", start)].rstrip() + "\n"
    rules = rules.replace("../icons/", ICONS)
    header = HEADER.format(commit=commit, upstream=UPSTREAM)
    (LEPTON / "icons.css").write_text(header + rules, encoding="utf-8")

    shutil.rmtree(LEPTON / "icons")
    (LEPTON / "icons").mkdir()
    for name in sorted(set(re.findall(re.escape(ICONS) + r'([^")]+)', rules))):
        if (checkout / "icons" / name).exists():
            shutil.copy(checkout / "icons" / name, LEPTON / "icons" / name)
        else:
            print(f"Lepton names icons/{name} but does not have it")
    print(f"Icons are at {commit}")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        sync(sys.argv[1] if len(sys.argv) > 1 else "master", Path(folder))
