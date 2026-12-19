import shutil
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
        if name == "defaults/preferences/firefox-branding.js":
            build_prefs = [line for line in original.read(item).splitlines()
                           if line.startswith(b'pref("hilal.build.')]
            assert len(build_prefs) == 2
            data += b"\n" + b"\n".join(build_prefs) + b"\n"
        output.writestr(item, data)
    for name in ("ublock-assets.json", "urlhaus-hosts.txt"):
        output.writestr("chrome/browser/content/branding/" + name,
                        (Path("changes/browser/branding/hilal/content") / name).read_bytes())
omni.with_suffix(".tmp").replace(omni)

xpi = Path("distribution/extensions/uBlock0@raymondhill.net.xpi")
shutil.copyfile(Path("changes/browser") / "app" / xpi, Path(sys.argv[1]) / xpi)
policies = Path("distribution/policies.json")
shutil.copyfile(Path("changes/browser/app") / policies, Path(sys.argv[1]) / policies)
