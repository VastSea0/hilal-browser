import shutil
import sys
import subprocess
import tempfile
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
    output.writestr("modules/HilalUBlock.sys.mjs",
                    Path("changes/browser/branding/hilal/HilalUBlock.sys.mjs").read_bytes())
    for name in ("urlhaus-hosts.txt",):
        output.writestr("chrome/browser/content/branding/" + name,
                        (Path("changes/browser/branding/hilal/content") / name).read_bytes())
omni.with_suffix(".tmp").replace(omni)

xpi = Path("distribution/extensions/uBlock0@raymondhill.net.xpi")
shutil.copyfile(Path("changes/browser") / "app" / xpi, Path(sys.argv[1]) / xpi)

omni = Path(sys.argv[1]) / "omni.ja"
target = "chrome/toolkit/content/extensions/parent/ext-storage.js"
patch = Path("changes/toolkit/components/extensions/ublock-startup.patch").resolve()
with zipfile.ZipFile(omni) as original, zipfile.ZipFile(omni.with_suffix(".tmp"), "w") as output:
    assert target in original.namelist()
    for item in original.infolist():
        data = original.read(item)
        if item.filename == target:
            with tempfile.TemporaryDirectory() as root:
                path = Path(root) / "toolkit/components/extensions/parent/ext-storage.js"
                path.parent.mkdir(parents=True)
                path.write_bytes(data)
                subprocess.run(["git", "apply", str(patch)], cwd=root, check=True)
                data = path.read_bytes()
                assert b"HilalUBlock" in data
        output.writestr(item, data)
omni.with_suffix(".tmp").replace(omni)
