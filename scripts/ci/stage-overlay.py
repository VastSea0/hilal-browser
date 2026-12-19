import sys
import zipfile
from pathlib import Path

omni = Path(sys.argv[1]) / "browser/omni.ja"
updates = {
    "chrome/browser/content/browser/hilal/HilalWorkspaces.js":
        "changes/browser/base/content/hilal/HilalWorkspaces.js",
    "defaults/preferences/firefox-branding.js":
        "changes/browser/branding/hilal/pref/firefox-branding.js",
}
with zipfile.ZipFile(omni) as original, zipfile.ZipFile(omni.with_suffix(".tmp"), "w") as output:
    assert updates.keys() <= set(original.namelist())
    for item in original.infolist():
        name = item.filename
        data = Path(updates[name]).read_bytes() if name in updates else original.read(item)
        output.writestr(item, data)
omni.with_suffix(".tmp").replace(omni)

import shutil
xpi = Path("distribution/extensions/uBlock0@raymondhill.net.xpi")
shutil.copyfile(Path("changes/browser") / "app" / xpi, Path(sys.argv[1]) / xpi)
