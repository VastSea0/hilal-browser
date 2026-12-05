#!/usr/bin/env python3
# scripts/l10n-stats.py
# Computes translation counts and percentages across Desktop, Android, and Website,
# and keeps the status tables in docs/TRANSLATING.md and README.md in sync.

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import l10n_lib  # noqa: E402

STATUS_START = "<!-- L10N-STATUS:START -->"
STATUS_END = "<!-- L10N-STATUS:END -->"
BADGE_START = "<!-- L10N-BADGE:START -->"
BADGE_END = "<!-- L10N-BADGE:END -->"


def _canonical_locale(code: str, known_codes: set[str], registry: dict[str, Any]) -> str:
    if code == "en":
        return "en-US"
    if code in known_codes:
        return code
    # Match web stem (e.g. "tr" or "pt-br") against registry or known desktop/android codes.
    for loc, meta in registry.get("locales", {}).items():
        if meta.get("web") == code or meta.get("android") == code:
            return loc
    for candidate in known_codes:
        if candidate.lower() == code.lower():
            return candidate
    return code


def collect_stats(root: Path | None = None) -> dict[str, Any]:
    root = root or l10n_lib.repo_root()
    registry = l10n_lib.load_locale_registry(root)
    shipped = set(registry.get("shipped", []))

    desktop = l10n_lib.desktop_locale_stats(root)
    android = l10n_lib.android_locale_stats(root)
    web = l10n_lib.web_locale_stats(root)

    # Build unified set of canonical locales.
    canonical: set[str] = {"en-US"}
    canonical.update(desktop["locales"].keys())
    canonical.update(android["locales"].keys())
    for web_code in web["locales"].keys():
        canonical.add(_canonical_locale(web_code, canonical, registry))

    def sort_key(code: str) -> tuple[int, str]:
        if code == "en-US":
            return (0, code)
        if code in shipped:
            return (1, code)
        return (2, code)

    languages: list[dict[str, Any]] = []
    for code in sorted(canonical, key=sort_key):
        eng_name, native_name = l10n_lib.locale_display_names(code, registry)
        reg_meta = registry.get("locales", {}).get(code, {})
        web_key = reg_meta.get("web") if code != "en-US" else "en-US"
        if web_key not in web["locales"]:
            # Fallback to direct or lowercase match
            if code in web["locales"]:
                web_key = code
            elif code.lower() in web["locales"]:
                web_key = code.lower()
            else:
                web_key = None

        d_stat = desktop["locales"].get(
            code, {"translated": 0, "total": desktop["total"], "missing": desktop["total"], "percent": 0.0}
        )
        a_stat = android["locales"].get(
            code, {"translated": 0, "total": android["total"], "missing": android["total"], "percent": 0.0}
        )
        w_stat = web["locales"].get(
            web_key, {"translated": 0, "total": web["total"], "missing": web["total"], "percent": 0.0}
        ) if web_key else {"translated": 0, "total": web["total"], "missing": web["total"], "percent": 0.0}

        total_strings = desktop["total"] + android["total"] + web["total"]
        translated_strings = d_stat["translated"] + a_stat["translated"] + w_stat["translated"]
        overall_pct = round((translated_strings / total_strings) * 100, 1) if total_strings else 0.0

        if code == "en-US":
            status = "Source"
        elif code in shipped:
            status = "Shipped"
        elif d_stat["percent"] == 100.0:
            status = "Ready for review"
        else:
            status = "In progress"

        languages.append(
            {
                "code": code,
                "name": eng_name,
                "nativeName": native_name,
                "status": status,
                "desktop": {
                    "translated": d_stat["translated"],
                    "total": desktop["total"],
                    "missing": desktop["total"] - d_stat["translated"],
                    "percent": d_stat["percent"],
                },
                "android": {
                    "translated": a_stat["translated"],
                    "total": android["total"],
                    "missing": android["total"] - a_stat["translated"],
                    "percent": a_stat["percent"],
                },
                "web": {
                    "translated": w_stat["translated"],
                    "total": web["total"],
                    "missing": web["total"] - w_stat["translated"],
                    "percent": w_stat["percent"],
                },
                "overall": {
                    "translated": translated_strings,
                    "total": total_strings,
                    "missing": total_strings - translated_strings,
                    "percent": overall_pct,
                },
            }
        )

    translated_count = sum(1 for lang in languages if lang["code"] != "en-US")
    shipped_count = sum(1 for lang in languages if lang["status"] == "Shipped")

    return {
        "summary": {
            "totalLanguages": len(languages),
            "translatedLanguages": translated_count,
            "shippedDesktopLocales": shipped_count,
            "sourceStrings": {
                "desktop": desktop["total"],
                "android": android["total"],
                "web": web["total"],
                "total": desktop["total"] + android["total"] + web["total"],
            },
            "desktopFiles": desktop["files"],
        },
        "languages": languages,
    }


def _fmt_pct(pct: float) -> str:
    if pct == int(pct):
        return f"{int(pct)}%"
    return f"{pct:.1f}%"


def _fmt_cell(stat: dict[str, Any]) -> str:
    if stat["translated"] == 0:
        return f"0% (0/{stat['total']})"
    return f"{_fmt_pct(stat['percent'])} ({stat['translated']}/{stat['total']})"


def render_translating_markdown(stats: dict[str, Any]) -> str:
    s = stats["summary"]
    src = s["sourceStrings"]
    lines = [
        f"**Languages:** {s['totalLanguages']} total ({s['translatedLanguages']} translated + English source; {s['shippedDesktopLocales']} shipped in desktop builds)",
        "",
        f"**Translatable strings:** {src['total']} total — Desktop: {src['desktop']} custom Fluent strings, Android: {src['android']} strings, Website: {src['web']} strings.",
        "",
        "| Language | Code | Status | Desktop | Android | Website | Overall |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    for lang in stats["languages"]:
        label = (
            lang["name"]
            if lang["nativeName"] == lang["name"]
            else f"{lang['name']} ({lang['nativeName']})"
        )
        lines.append(
            f"| {label} | `{lang['code']}` | {lang['status']} "
            f"| {_fmt_cell(lang['desktop'])} "
            f"| {_fmt_cell(lang['android'])} "
            f"| {_fmt_cell(lang['web'])} "
            f"| {_fmt_cell(lang['overall'])} |"
        )
    lines.append("")
    lines.append(
        "_Generated by `python3 scripts/l10n-stats.py --update-docs`. "
        "Firefox's base browser strings (~10,000+) are pulled automatically from Mozilla's official `firefox-l10n` repository._"
    )
    return "\n".join(lines)


def render_readme_markdown(stats: dict[str, Any]) -> str:
    s = stats["summary"]
    src = s["sourceStrings"]
    lines = [
        f"Hilal currently tracks **{s['totalLanguages']} languages** ({s['translatedLanguages']} translation(s) plus the English source) across **{src['total']} custom strings** (Desktop: {src['desktop']}, Android: {src['android']}, Website: {src['web']}).",
        "",
        "| Language | Code | Status | Desktop | Android | Website | Overall |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    for lang in stats["languages"]:
        label = (
            lang["name"]
            if lang["nativeName"] == lang["name"]
            else f"{lang['name']} ({lang['nativeName']})"
        )
        lines.append(
            f"| {label} | `{lang['code']}` | {lang['status']} "
            f"| {_fmt_pct(lang['desktop']['percent'])} ({lang['desktop']['translated']}/{lang['desktop']['total']}) "
            f"| {_fmt_pct(lang['android']['percent'])} ({lang['android']['translated']}/{lang['android']['total']}) "
            f"| {_fmt_pct(lang['web']['percent'])} ({lang['web']['translated']}/{lang['web']['total']}) "
            f"| {_fmt_pct(lang['overall']['percent'])} |"
        )
    return "\n".join(lines)


def render_readme_badge(stats: dict[str, Any]) -> str:
    count = stats["summary"]["totalLanguages"]
    return (
        f'<a href="docs/TRANSLATING.md">'
        f'<img src="https://img.shields.io/badge/languages-{count}-2ea44f?style=flat-square" '
        f'alt="Supported languages: {count}" /></a>'
    )


def render_terminal(stats: dict[str, Any]) -> str:
    s = stats["summary"]
    src = s["sourceStrings"]
    lines = [
        f"Hilal Browser Localization Status",
        f"  Languages: {s['totalLanguages']} total ({s['translatedLanguages']} translated, {s['shippedDesktopLocales']} shipped on desktop)",
        f"  Strings:   {src['total']} total (Desktop: {src['desktop']}, Android: {src['android']}, Website: {src['web']})",
        "",
        f"{'Code':<8} {'Language':<26} {'Status':<16} {'Desktop':<16} {'Android':<16} {'Website':<16} {'Overall':<16}",
        "-" * 118,
    ]
    for lang in stats["languages"]:
        lines.append(
            f"{lang['code']:<8} {lang['name']:<26} {lang['status']:<16} "
            f"{_fmt_cell(lang['desktop']):<16} {_fmt_cell(lang['android']):<16} "
            f"{_fmt_cell(lang['web']):<16} {_fmt_cell(lang['overall']):<16}"
        )
    return "\n".join(lines)


def _replace_block(content: str, start_marker: str, end_marker: str, replacement: str) -> str:
    pattern = re.compile(
        rf"([ \t]*{re.escape(start_marker)}\n)(.*?)([ \t]*{re.escape(end_marker)})",
        re.S,
    )
    match = pattern.search(content)
    if not match:
        raise ValueError(f"Markers {start_marker} / {end_marker} not found.")
    indent_match = re.match(r"([ \t]*)", match.group(1))
    indent = indent_match.group(1) if indent_match else ""
    indented_body = "\n".join(
        f"{indent}{line}" if line else "" for line in replacement.splitlines()
    )
    return pattern.sub(rf"\g<1>{indented_body}\n\g<3>", content, count=1)


def sync_docs(root: Path, stats: dict[str, Any], *, check_only: bool) -> int:
    targets = [
        (
            root / "docs/TRANSLATING.md",
            [(STATUS_START, STATUS_END, render_translating_markdown(stats))],
        ),
        (
            root / "README.md",
            [
                (BADGE_START, BADGE_END, render_readme_badge(stats)),
                (STATUS_START, STATUS_END, render_readme_markdown(stats)),
            ],
        ),
    ]

    out_of_sync: list[str] = []
    updated: list[str] = []

    for path, blocks in targets:
        if not path.exists():
            continue
        original = path.read_text(encoding="utf-8")
        current = original
        for start, end, body in blocks:
            if start in current and end in current:
                current = _replace_block(current, start, end, body)
        if current != original:
            rel = str(path.relative_to(root))
            if check_only:
                out_of_sync.append(rel)
            else:
                path.write_text(current, encoding="utf-8")
                updated.append(rel)

    if check_only:
        if out_of_sync:
            print(
                "[hilal] Translation status tables are out of sync in: "
                + ", ".join(out_of_sync),
                file=sys.stderr,
            )
            print(
                "[hilal] Run: python3 scripts/l10n-stats.py --update-docs",
                file=sys.stderr,
            )
            return 1
        print("[hilal] Translation status tables are up to date.")
        return 0

    if updated:
        print("[hilal] Updated translation status in: " + ", ".join(updated))
    else:
        print("[hilal] Translation status tables are already up to date.")
    return 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description="Report Hilal translation counts and percentages across Desktop, Android, and Website."
    )
    parser.add_argument("--json", action="store_true", help="Output machine-readable JSON.")
    parser.add_argument(
        "--markdown", action="store_true", help="Output Markdown status table for docs/TRANSLATING.md."
    )
    parser.add_argument(
        "--update-docs",
        action="store_true",
        help="Update the auto-generated status blocks in docs/TRANSLATING.md and README.md.",
    )
    parser.add_argument(
        "--check-docs",
        action="store_true",
        help="Verify that docs/TRANSLATING.md and README.md match current translation stats.",
    )
    args = parser.parse_args(argv)

    root = l10n_lib.repo_root()
    stats = collect_stats(root)

    if args.update_docs:
        return sync_docs(root, stats, check_only=False)
    if args.check_docs:
        return sync_docs(root, stats, check_only=True)
    if args.json:
        print(json.dumps(stats, indent=2, ensure_ascii=False))
        return 0
    if args.markdown:
        print(render_translating_markdown(stats))
        return 0

    print(render_terminal(stats))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
