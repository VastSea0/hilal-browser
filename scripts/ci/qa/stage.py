"""Puts this branch's front-end files into a released 0.5.0 app, to try them without a build."""
import re,sys,zipfile
from pathlib import Path
W=Path(".").resolve()
dst=Path(sys.argv[1])/"browser/omni.ja"
src=dst.with_suffix(".orig"); dst.replace(src)
Q=W/"scripts/ci/qa"
H=W/"changes/browser"
up={}
for f in (H/"base/content/hilal").rglob("*"):
    if f.is_file(): up["chrome/browser/content/browser/hilal/"+f.relative_to(H/"base/content/hilal").as_posix()]=f.read_bytes()
for f in (H/"themes/shared").rglob("*"):
    if f.is_file(): up["chrome/browser/skin/classic/browser/"+f.relative_to(H/"themes/shared").as_posix()]=f.read_bytes()
for f in (H/"modules").glob("*.sys.mjs"): up["modules/"+f.name]=f.read_bytes()
up["chrome/browser/content/browser/preferences/main.js"]=(Q/"main.js").read_bytes()
for f in ("browser","preferences/preferences"): up[f"localization/en-US/browser/{f}.ftl"]=(Q/f"{f.split('/')[-1]}.ftl").read_bytes()
z=zipfile.ZipFile(src); names=set(z.namelist())
n="defaults/preferences/firefox-branding.js"
up[n]=(H/"branding/hilal/pref/firefox-branding.js").read_bytes()+b"\n"+b"\n".join(l for l in z.read(n).splitlines() if l.startswith(b'pref("hilal.build.'))+b"\n"
def entries(t):
    out=[];
    for l in t.split("\n"):
        m=re.match(r"(-?[a-zA-Z][\w-]*) ?=",l)
        if m: out.append([m[1],[l]])
        elif out and (l.startswith((" ","}")) or not l.strip()): out[-1][1].append(l)
        else: out.append([None,[l]])
    return out
for f in ("browser","hilal-boosts","preferences/preferences"):
    n=f"localization/tr/browser/{f}.ftl"; new=(H/f"locales/tr/browser/{f}.ftl").read_text(encoding="utf-8")
    ids={i for i,_ in entries(new) if i}
    old=[e for e in entries(z.read(n).decode()) if e[0] not in ids]
    up[n]=("\n".join("\n".join(b) for _,b in old)+"\n"+new).encode()
n="chrome/browser/content/browser/preferences/preferences.xhtml"
x=z.read(n).decode(); inc=(H/"components/preferences/hilal.inc.xhtml")
old=(Q/"hilal.inc.old.xhtml").read_text(encoding="utf-8").strip()
assert old in x; up[n]=x.replace(old,inc.read_text(encoding="utf-8").strip()).encode()
allowed=("shapes/","HilalPalette")
extra=[k for k in up if k not in names]
print("not in the package:",[k for k in extra if not any(a in k for a in allowed)][:8])
tmp=dst.with_suffix(".tmp")
with zipfile.ZipFile(tmp,"w") as out:
    for i in z.infolist(): out.writestr(i,up.get(i.filename) if i.filename in up else z.read(i))
    for k in extra:
        if any(a in k for a in allowed): out.writestr(k,up[k])
tmp.replace(dst); z.close(); src.unlink(); print("synced",len(up))
