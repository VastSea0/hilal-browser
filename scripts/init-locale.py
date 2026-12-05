#!/usr/bin/env python3
# scripts/init-locale.py
# Scaffolds or updates Hilal translation files from English (en-US) source strings.

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import l10n_lib  # noqa: E402


def scaffold_desktop(root: Path, locale: str, *, update: bool, force: bool) -> list[str]:
    en_files = l10n_lib.extract_desktop_english_files(root)
    target_root = l10n_lib.desktop_locale_root(root) / locale
    actions: list[str] = []

    for rel_path, en_text in en_files.items():
        dest = target_root / rel_path
        if dest.exists() and not force:
            if not update:
                actions.append(f"skip (exists): {dest.relative_to(root)}")
                continue
            en_msgs = l10n_lib.parse_ftl_messages(en_text)
            existing_text = dest.read_text(encoding="utf-8")
            existing_msgs = l10n_lib.parse_ftl_messages(existing_text)
            missing_blocks = [
                info["block"]
                for msg_id, info in en_msgs.items()
                if msg_id not in existing_msgs
            ]
            if not missing_blocks:
                actions.append(f"up-to-date: {dest.relative_to(root)}")
                continue
            addition = "\n\n".join(missing_blocks)
            dest.write_text(
                existing_text.rstrip() + "\n\n# Added from en-US\n" + addition + "\n",
                encoding="utf-8",
            )
            actions.append(
                f"updated (+{len(missing_blocks)} messages): {dest.relative_to(root)}"
            )
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(en_text, encoding="utf-8")
            msg_count = len(l10n_lib.parse_ftl_messages(en_text))
            actions.append(f"created ({msg_count} messages): {dest.relative_to(root)}")

    return actions


def _strip_non_translatable_xml_lines(xml_text: str) -> str:
    return re.sub(
        r'^[ \t]*<string\b[^>]*\btranslatable="false"[^>]*>.*?</string>[ \t]*\n?',
        "",
        xml_text,
        flags=re.MULTILINE | re.DOTALL,
    )


def scaffold_android(root: Path, locale: str, *, update: bool, force: bool) -> list[str]:
    res_root = l10n_lib.android_res_root(root)
    en_path = res_root / "values/strings.xml"
    if not en_path.exists():
        return ["skip: android/app/src/main/res/values/strings.xml not found"]

    qual = l10n_lib.locale_to_android_qualifier(locale)
    dest = res_root / f"values-{qual}/strings.xml"
    en_text = _strip_non_translatable_xml_lines(en_path.read_text(encoding="utf-8"))

    if dest.exists() and not force:
        if not update:
            return [f"skip (exists): {dest.relative_to(root)}"]
        en_strings = l10n_lib.parse_android_strings(en_path, skip_non_translatable=True)
        loc_strings = l10n_lib.parse_android_strings(dest, skip_non_translatable=False)
        missing_names = [name for name in en_strings if name not in loc_strings and not name.startswith("plurals:")]
        if not missing_names:
            return [f"up-to-date: {dest.relative_to(root)}"]

        en_raw = en_path.read_text(encoding="utf-8")
        additions: list[str] = []
        for name in missing_names:
            m = re.search(
                rf'^[ \t]*<string\b[^>]*\bname="{re.escape(name)}"[^>]*>.*?</string>',
                en_raw,
                flags=re.MULTILINE | re.DOTALL,
            )
            if m:
                additions.append(m.group(0))

        existing_raw = dest.read_text(encoding="utf-8")
        closing = "</resources>"
        if closing not in existing_raw:
            return [f"error: missing </resources> in {dest.relative_to(root)}"]
        inserted = "\n    <!-- Added from English -->\n" + "\n".join(additions) + "\n"
        dest.write_text(existing_raw.replace(closing, inserted + closing, 1), encoding="utf-8")
        return [f"updated (+{len(additions)} strings): {dest.relative_to(root)}"]

    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(en_text, encoding="utf-8")
    count = len(l10n_lib.parse_android_strings(en_path, skip_non_translatable=True))
    return [f"created ({count} strings): {dest.relative_to(root)}"]


def scaffold_web(root: Path, locale: str, *, force: bool) -> list[str]:
    wroot = l10n_lib.web_i18n_root(root)
    en_path = wroot / "en.ts"
    if not en_path.exists():
        return ["skip: www/src/i18n/en.ts not found"]

    code = l10n_lib.locale_to_web_code(locale)
    ident = re.sub(r"[^A-Za-z0-9_]", "_", code)
    dest = wroot / f"{code}.ts"
    if dest.exists() and not force:
        return [f"skip (exists): {dest.relative_to(root)}"]

    src = en_path.read_text(encoding="utf-8")
    src = re.sub(
        r"^export const en = \{",
        f'import type {{ Messages }} from "./en";\n\nexport const {ident}: Messages = {{',
        src,
        count=1,
    )
    src = re.sub(r"\n*export type Messages = typeof en;\s*$", "\n", src)
    dest.write_text(src, encoding="utf-8")
    return [
        f"created: {dest.relative_to(root)} (register '{code}' in www/src/i18n/index.tsx)"
    ]


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description="Scaffold or update Hilal translation files directly from English (en-US)."
    )
    parser.add_argument(
        "locale",
        help="Target BCP-47 locale code (for example: de, fr, es-ES, pt-BR, ja, ar).",
    )
    parser.add_argument(
        "--desktop",
        action="store_true",
        help="Scaffold desktop Fluent (.ftl) files under changes/browser/locales/<locale>/.",
    )
    parser.add_argument(
        "--android",
        action="store_true",
        help="Scaffold Android strings.xml under android/app/src/main/res/values-<qual>/.",
    )
    parser.add_argument(
        "--web",
        action="store_true",
        help="Scaffold website messages under www/src/i18n/<lang>.ts.",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Scaffold desktop, Android, and website translation files.",
    )
    parser.add_argument(
        "--update",
        action="store_true",
        help="Append newly added English strings to existing files without overwriting translations.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing target files.",
    )
    args = parser.parse_args(argv)

    try:
        l10n_lib.validate_locale_code(args.locale)
    except ValueError as exc:
        print(f"[hilal] {exc}", file=sys.stderr)
        return 1

    if args.locale == "en-US":
        print("[hilal] en-US is the English source locale and cannot be scaffolded.", file=sys.stderr)
        return 1

    do_desktop = args.desktop or args.all or not (args.desktop or args.android or args.web)
    do_android = args.android or args.all
    do_web = args.web or args.all

    root = l10n_lib.repo_root()
    actions: list[str] = []
    if do_desktop:
        actions.extend(scaffold_desktop(root, args.locale, update=args.update, force=args.force))
    if do_android:
        actions.extend(scaffold_android(root, args.locale, update=args.update, force=args.force))
    if do_web:
        actions.extend(scaffold_web(root, args.locale, force=args.force))

    print(f"[hilal] Locale '{args.locale}':")
    for action in actions:
        print(f"  - {action}")

    print("\nNext steps:")
    print("  1. Translate the English values in the generated file(s).")
    print(f"  2. Check your work: python3 scripts/check-locales.py --android {args.locale}")
    print("  3. Refresh status tables: python3 scripts/l10n-stats.py --update-docs")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
