#!/usr/bin/env python3
# scripts/check-locales.py
# Validates Hilal custom locale overlays (Desktop Fluent and Android strings.xml)
# against the English (en-US) source strings.

from __future__ import annotations

import argparse
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import l10n_lib  # noqa: E402


def check_desktop_against_english(
    root: Path, locale: str, *, allow_incomplete: bool = False
) -> tuple[list[str], int, int]:
    en_files = l10n_lib.extract_desktop_english_files(root)
    locale_dir = l10n_lib.desktop_locale_root(root) / locale
    issues: list[str] = []
    matched = 0
    total = 0

    for rel_path, en_text in en_files.items():
        en_msgs = l10n_lib.parse_ftl_messages(en_text)
        total += len(en_msgs)
        candidate = locale_dir / rel_path
        if not candidate.exists():
            if not allow_incomplete:
                issues.append(f"desktop/{locale}: missing file {rel_path}")
            continue

        loc_msgs = l10n_lib.parse_ftl_messages(candidate.read_text(encoding="utf-8"))
        for msg_id, en_info in en_msgs.items():
            loc_info = loc_msgs.get(msg_id)
            if loc_info is None:
                if not allow_incomplete:
                    issues.append(f"desktop/{locale}: missing Fluent message {msg_id} in {rel_path}")
                continue
            matched += 1
            if en_info["vars"] != loc_info["vars"]:
                expected = ", ".join(sorted(en_info["vars"])) or "(none)"
                found = ", ".join(sorted(loc_info["vars"])) or "(none)"
                issues.append(
                    f"desktop/{locale}: variable mismatch in {msg_id} ({rel_path}): expected {expected}, found {found}"
                )

    return issues, matched, total


def check_desktop_against_reference(root: Path, reference: str, locale: str) -> list[str]:
    reference_dir = l10n_lib.desktop_locale_root(root) / reference
    locale_dir = l10n_lib.desktop_locale_root(root) / locale
    issues: list[str] = []

    for ref_file in sorted(reference_dir.rglob("*")):
        if not ref_file.is_file():
            continue
        rel_path = ref_file.relative_to(reference_dir)
        candidate = locale_dir / rel_path
        if not candidate.exists():
            issues.append(f"desktop/{locale}: missing file {rel_path}")
            continue
        if ref_file.suffix != ".ftl":
            continue
        ref_msgs = l10n_lib.parse_ftl_messages(ref_file.read_text(encoding="utf-8"))
        loc_msgs = l10n_lib.parse_ftl_messages(candidate.read_text(encoding="utf-8"))
        for msg_id in sorted(set(ref_msgs) - set(loc_msgs)):
            issues.append(f"desktop/{locale}: missing Fluent message {msg_id} in {rel_path}")

    return issues


def check_android_locales(
    root: Path, requested: list[str] | None = None, *, allow_incomplete: bool = False
) -> tuple[list[str], list[str]]:
    res = l10n_lib.android_res_root(root)
    en_path = res / "values/strings.xml"
    if not en_path.exists():
        return [], []

    en_strings = l10n_lib.parse_android_strings(en_path, skip_non_translatable=True)
    total = len(en_strings)
    discovered = l10n_lib.discover_android_locales(root)
    targets = [loc for loc in (requested or sorted(discovered.keys())) if loc in discovered]

    issues: list[str] = []
    summaries: list[str] = []
    for locale in targets:
        xml_path = discovered[locale]
        try:
            loc_strings = l10n_lib.parse_android_strings(xml_path, skip_non_translatable=False)
        except ET.ParseError as exc:
            issues.append(f"android/{locale}: invalid XML in {xml_path.relative_to(root)}: {exc}")
            continue

        matched = 0
        for name, en_info in en_strings.items():
            loc_info = loc_strings.get(name)
            if loc_info is None:
                if not allow_incomplete:
                    issues.append(f"android/{locale}: missing string '{name}' in {xml_path.relative_to(root)}")
                continue
            matched += 1
            if en_info["formats"] != loc_info["formats"]:
                issues.append(
                    f"android/{locale}: format specifier mismatch in '{name}': "
                    f"expected {en_info['formats']}, found {loc_info['formats']}"
                )

        pct = (matched / total) * 100 if total else 0.0
        summaries.append(f"android/{locale}: {matched}/{total} ({pct:.1f}%)")

    return issues, summaries


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description="Check Hilal custom locale overlays against English (en-US) or a reference locale."
    )
    parser.add_argument(
        "--reference",
        default="en-US",
        help="Reference locale to compare against. Defaults to en-US.",
    )
    parser.add_argument(
        "--android",
        action="store_true",
        help="Also validate Android values-*/strings.xml files.",
    )
    parser.add_argument(
        "--allow-incomplete",
        action="store_true",
        help="Allow missing messages (still checks Fluent variables and XML format specifiers).",
    )
    parser.add_argument(
        "locales",
        nargs="*",
        help="Locale codes to check. Defaults to all discovered locales.",
    )
    args = parser.parse_args(argv)

    root = l10n_lib.repo_root()
    registry = l10n_lib.load_locale_registry(root)
    shipped = set(registry.get("shipped", []))
    available = l10n_lib.discover_desktop_locales(root)

    all_issues: list[str] = []
    summaries: list[str] = []

    if args.reference != "en-US" and args.reference not in available:
        print(f"[hilal] Reference locale not found: {args.reference}", file=sys.stderr)
        print(f"[hilal] Available desktop locale overlays: {', '.join(available) or '(none)'}")
        return 1

    targets = args.locales or available
    missing_targets = [loc for loc in targets if loc not in available and not args.android]
    if missing_targets:
        print(
            f"[hilal] Missing desktop locale overlay folder(s): {', '.join(missing_targets)}",
            file=sys.stderr,
        )
        return 1

    for locale in targets:
        if locale not in available:
            continue
        # Shipped locales are always checked strictly unless --allow-incomplete is explicitly set.
        allow_inc = args.allow_incomplete or (not args.locales and locale not in shipped)
        issues, matched, total = check_desktop_against_english(
            root, locale, allow_incomplete=allow_inc
        )
        all_issues.extend(issues)
        if args.reference != "en-US" and locale != args.reference and not allow_inc:
            all_issues.extend(check_desktop_against_reference(root, args.reference, locale))
        pct = (matched / total) * 100 if total else 0.0
        summaries.append(f"desktop/{locale}: {matched}/{total} ({pct:.1f}%)")

    if args.android:
        android_issues, android_summaries = check_android_locales(
            root,
            requested=args.locales or None,
            allow_incomplete=args.allow_incomplete,
        )
        all_issues.extend(android_issues)
        summaries.extend(android_summaries)

    if all_issues:
        print("[hilal] Locale check failed:", file=sys.stderr)
        for issue in all_issues:
            print(f"  - {issue}", file=sys.stderr)
        return 1

    if summaries:
        print("[hilal] Locale check passed:")
        for line in summaries:
            print(f"  - {line}")
    else:
        print("[hilal] No custom locale overlays found to check.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
