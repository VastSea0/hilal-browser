#!/usr/bin/env python3
"""Hilal's translations.

    scripts/l10n.py check    compare the translations with the English strings
    scripts/l10n.py setup    put Firefox's and Hilal's translations into engine/

Hilal is built in every language that has a folder in changes/browser/locales/.
"""

import json
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DESKTOP = ROOT / "changes/browser/locales"
ANDROID = ROOT / "android/app/src/main/res"
ENGINE = ROOT / "engine/browser/locales"
FIREFOX_L10N = "https://github.com/mozilla-l10n/firefox-l10n.git"


def languages():
    return sorted(p.name for p in DESKTOP.iterdir() if p.is_dir() and p.name != "en-US")


def fluent_messages(path):
    """What a translation has to keep: {id: [attributes and variables]}."""
    messages, current = {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("#"):
            continue
        if message := re.match(r"([a-z][\w-]*)\s*=", line):
            current = messages[message[1]] = set()
        if current is not None:
            current.update(re.findall(r"^\s+\.[\w-]+(?=\s*=)|\$[\w-]+", line))
    return {id: sorted(part.strip() for part in parts) for id, parts in messages.items()}


def android_strings(path):
    """The same for Android: {name: [format specifiers]}."""
    return {
        string.get("name"): sorted(re.findall(r"%(?:\d+\$)?[a-z]", "".join(string.itertext())))
        for string in ET.parse(path).getroot().iter("string")
        if string.get("translatable") != "false"
    }


def compare(english, translation, read):
    name = translation.relative_to(ROOT)
    if not translation.exists():
        return [f"{name} is missing"]
    wanted, found = read(english), read(translation)
    return [
        *(f"{name}: {id} is missing" for id in wanted if id not in found),
        *(f"{name}: {id} does not exist in English" for id in found if id not in wanted),
        *(
            f"{name}: {id} has {found[id]}, English has {parts}"
            for id, parts in wanted.items()
            if id in found and found[id] != parts
        ),
    ]


def check():
    problems = []
    for language in languages():
        for english in sorted(DESKTOP.glob("en-US/**/*.ftl")):
            translation = DESKTOP / language / english.relative_to(DESKTOP / "en-US")
            problems += compare(english, translation, fluent_messages)
    for translation in sorted(ANDROID.glob("values-*/strings.xml")):
        problems += compare(ANDROID / "values/strings.xml", translation, android_strings)
    if problems:
        sys.exit("\n".join(problems))
    print(f"Translations are complete: {', '.join(languages())}")


def setup():
    changesets = json.loads((ENGINE / "l10n-changesets.json").read_text())
    revision = changesets[languages()[0]]["revision"]
    with tempfile.TemporaryDirectory() as checkout:

        def git(*args):
            subprocess.run(["git", "-C", checkout, *args], check=True)

        git("init", "-q")
        git("sparse-checkout", "set", "--no-cone", *languages())
        git("fetch", "-q", "--depth=1", "--filter=blob:none", FIREFOX_L10N, revision)
        git("-c", "advice.detachedHead=false", "checkout", "-q", "FETCH_HEAD")
        for language in languages():
            target = ENGINE / language
            shutil.rmtree(target, ignore_errors=True)
            shutil.copytree(Path(checkout) / language, target)
            shutil.copytree(
                DESKTOP / language / "browser", target / "browser/browser", dirs_exist_ok=True
            )
            print(f"{language}: Firefox's translation at {revision[:12]} and Hilal's strings")


if __name__ == "__main__":
    commands = {"check": check, "setup": setup}
    if len(sys.argv) != 2 or sys.argv[1] not in commands:
        sys.exit(__doc__)
    commands[sys.argv[1]]()
