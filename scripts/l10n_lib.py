#!/usr/bin/env python3
# scripts/l10n_lib.py
# Shared helpers for Hilal localization validation, scaffolding, and statistics.

from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

FTL_ID_RE = re.compile(r"^(-?[A-Za-z][A-Za-z0-9_-]*)\s*=")
FTL_ATTR_RE = re.compile(r"^\s+\.([A-Za-z][A-Za-z0-9_-]*)\s*=")
FTL_VAR_RE = re.compile(r"\{\s*(\$[A-Za-z][A-Za-z0-9_-]*)\s*\}")
FTL_TERM_RE = re.compile(r"\{\s*(-[A-Za-z][A-Za-z0-9_-]*)\s*\}")
ANDROID_FMT_RE = re.compile(r"(?<!\d)%(?:\d+\$)?[-+#0,(]*\d*(?:\.\d+)?[bBhHsScCdoxXeEgGaA]")

# Common BCP-47 / Firefox locale names used as fallback when a locale is not
# explicitly listed in changes/browser/locales/locales.json.
KNOWN_LOCALE_NAMES: dict[str, tuple[str, str]] = {
    "ar": ("Arabic", "العربية"),
    "az": ("Azerbaijani", "Azərbaycanca"),
    "bg": ("Bulgarian", "Български"),
    "bn": ("Bengali", "বাংলা"),
    "ca": ("Catalan", "Català"),
    "cs": ("Czech", "Čeština"),
    "da": ("Danish", "Dansk"),
    "de": ("German", "Deutsch"),
    "el": ("Greek", "Ελληνικά"),
    "en-GB": ("English (UK)", "English (UK)"),
    "en-US": ("English (US)", "English (US)"),
    "es-AR": ("Spanish (Argentina)", "Español (Argentina)"),
    "es-CL": ("Spanish (Chile)", "Español (Chile)"),
    "es-ES": ("Spanish (Spain)", "Español (España)"),
    "es-MX": ("Spanish (Mexico)", "Español (México)"),
    "fa": ("Persian", "فارسی"),
    "fi": ("Finnish", "Suomi"),
    "fr": ("French", "Français"),
    "he": ("Hebrew", "עברית"),
    "hi-IN": ("Hindi", "हिन्दी"),
    "hr": ("Croatian", "Hrvatski"),
    "hu": ("Hungarian", "Magyar"),
    "id": ("Indonesian", "Bahasa Indonesia"),
    "it": ("Italian", "Italiano"),
    "ja": ("Japanese", "日本語"),
    "ko": ("Korean", "한국어"),
    "lt": ("Lithuanian", "Lietuvių"),
    "nb-NO": ("Norwegian Bokmål", "Norsk bokmål"),
    "nl": ("Dutch", "Nederlands"),
    "pl": ("Polish", "Polski"),
    "pt-BR": ("Portuguese (Brazil)", "Português (Brasil)"),
    "pt-PT": ("Portuguese (Portugal)", "Português (Portugal)"),
    "ro": ("Romanian", "Română"),
    "ru": ("Russian", "Русский"),
    "sk": ("Slovak", "Slovenčina"),
    "sl": ("Slovenian", "Slovenščina"),
    "sr": ("Serbian", "Српски"),
    "sv-SE": ("Swedish", "Svenska"),
    "th": ("Thai", "ไทย"),
    "tr": ("Turkish", "Türkçe"),
    "uk": ("Ukrainian", "Українська"),
    "vi": ("Vietnamese", "Tiếng Việt"),
    "zh-CN": ("Chinese (Simplified)", "简体中文"),
    "zh-TW": ("Chinese (Traditional)", "繁體中文"),
}


def repo_root() -> Path:
    return Path(__file__).resolve().parents[1]


def desktop_locale_root(root: Path | None = None) -> Path:
    return (root or repo_root()) / "changes/browser/locales"


def android_res_root(root: Path | None = None) -> Path:
    return (root or repo_root()) / "android/app/src/main/res"


def web_i18n_root(root: Path | None = None) -> Path:
    return (root or repo_root()) / "www/src/i18n"


def load_locale_registry(root: Path | None = None) -> dict[str, Any]:
    path = desktop_locale_root(root) / "locales.json"
    if not path.exists():
        return {"source": "en-US", "shipped": ["tr"], "locales": {}}
    return json.loads(path.read_text(encoding="utf-8"))


def locale_display_names(locale: str, registry: dict[str, Any] | None = None) -> tuple[str, str]:
    reg_locales = (registry or {}).get("locales", {})
    if locale in reg_locales:
        entry = reg_locales[locale]
        return entry.get("name", locale), entry.get("nativeName", entry.get("name", locale))
    if locale in KNOWN_LOCALE_NAMES:
        return KNOWN_LOCALE_NAMES[locale]
    base = locale.split("-")[0]
    if base in KNOWN_LOCALE_NAMES:
        return KNOWN_LOCALE_NAMES[base]
    return locale, locale


def validate_locale_code(locale: str) -> None:
    if not locale or not re.fullmatch(r"[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*", locale):
        raise ValueError(
            f"Invalid locale code '{locale}'. Expected a BCP-47 tag like 'de', 'fr', 'es-ES', or 'pt-BR'."
        )


def locale_to_android_qualifier(locale: str) -> str:
    """Convert a BCP-47 tag like 'pt-BR' or 'tr' into an Android values-<qual> suffix."""
    if locale == "en-US":
        return ""
    parts = locale.split("-")
    if len(parts) == 1:
        return parts[0].lower()
    if len(parts) == 2 and len(parts[1]) == 2:
        return f"{parts[0].lower()}-r{parts[1].upper()}"
    return "b+" + "+".join(parts)


def android_qualifier_to_locale(qualifier: str) -> str:
    """Convert an Android values-<qual> suffix into a BCP-47 tag."""
    if qualifier.startswith("b+"):
        return "-".join(qualifier[2:].split("+"))
    match = re.fullmatch(r"([a-z]{2,3})-r([A-Z]{2})", qualifier)
    if match:
        return f"{match.group(1)}-{match.group(2)}"
    return qualifier


def locale_to_web_code(locale: str) -> str:
    """Map a BCP-47 locale tag to a website i18n file stem."""
    if locale == "en-US":
        return "en"
    return locale.lower()


# ---------------------------------------------------------------------------
# Desktop Fluent (.ftl) extraction and parsing
# ---------------------------------------------------------------------------


def extract_desktop_english_files(root: Path | None = None) -> dict[Path, str]:
    """Return Hilal's English Fluent source content keyed by relative path inside a locale folder."""
    lroot = desktop_locale_root(root)
    files: dict[Path, list[str]] = {}

    patch = lroot / "l10n.patch"
    if patch.exists():
        target: Path | None = None
        for line in patch.read_text(encoding="utf-8").splitlines():
            if line.startswith("+++ "):
                raw = line[4:].removeprefix("b/")
                prefix = "browser/locales/en-US/"
                target = Path(raw[len(prefix) :]) if raw.startswith(prefix) else None
                continue
            if line.startswith(("--- ", "diff --git ", "index ", "@@ ")):
                continue
            if target is not None and line.startswith("+"):
                files.setdefault(target, []).append(line[1:])

    result: dict[Path, str] = {}
    for rel_path, lines in files.items():
        text = "\n".join(lines).strip()
        if text:
            result[rel_path] = text + "\n"

    en_dir = lroot / "en-US"
    if en_dir.exists():
        for path in sorted(en_dir.rglob("*.ftl")):
            if path.is_file():
                rel = path.relative_to(en_dir)
                content = path.read_text(encoding="utf-8").strip() + "\n"
                if rel in result:
                    result[rel] = result[rel] + "\n" + content
                else:
                    result[rel] = content

    return dict(sorted(result.items()))


def parse_ftl_messages(text: str) -> dict[str, dict[str, Any]]:
    """Parse Fluent messages into an ordered dict of id -> {block, vars, terms, attrs}."""
    messages: dict[str, dict[str, Any]] = {}
    lines = text.splitlines()
    current_id: str | None = None
    current_lines: list[str] = []
    pending_comments: list[str] = []

    def flush() -> None:
        nonlocal current_id, current_lines
        if current_id is None:
            return
        block = "\n".join(current_lines).rstrip()
        attrs = set()
        for line in current_lines[1:]:
            am = FTL_ATTR_RE.match(line)
            if am:
                attrs.add(am.group(1))
        messages[current_id] = {
            "block": block,
            "vars": set(FTL_VAR_RE.findall(block)),
            "terms": set(FTL_TERM_RE.findall(block)),
            "attrs": attrs,
        }
        current_id = None
        current_lines = []

    for line in lines:
        if line.startswith("#"):
            if current_id is not None:
                flush()
            pending_comments.append(line)
            continue

        if not line.strip():
            if current_id is not None:
                flush()
            pending_comments = []
            continue

        if not line[0].isspace():
            match = FTL_ID_RE.match(line)
            if match:
                flush()
                current_id = match.group(1)
                current_lines = [*pending_comments, line]
                pending_comments = []
                continue

        if current_id is not None:
            current_lines.append(line)

    flush()
    return messages


def discover_desktop_locales(root: Path | None = None) -> list[str]:
    lroot = desktop_locale_root(root)
    if not lroot.exists():
        return []
    return sorted(
        path.name for path in lroot.iterdir() if path.is_dir() and path.name != "en-US"
    )


def desktop_locale_stats(root: Path | None = None) -> dict[str, Any]:
    """Compute desktop Fluent string counts per locale."""
    en_files = extract_desktop_english_files(root)
    en_parsed = {rel: parse_ftl_messages(text) for rel, text in en_files.items()}
    total = sum(len(msgs) for msgs in en_parsed.values())
    lroot = desktop_locale_root(root)

    per_locale: dict[str, dict[str, Any]] = {
        "en-US": {
            "translated": total,
            "total": total,
            "missing": 0,
            "percent": 100.0 if total else 0.0,
            "files": {str(rel): {"translated": len(m), "total": len(m)} for rel, m in en_parsed.items()},
        }
    }

    for locale in discover_desktop_locales(root):
        loc_dir = lroot / locale
        matched = 0
        file_stats: dict[str, dict[str, int]] = {}
        for rel, en_msgs in en_parsed.items():
            candidate = loc_dir / rel
            loc_msgs = parse_ftl_messages(candidate.read_text(encoding="utf-8")) if candidate.exists() else {}
            count = len(set(en_msgs) & set(loc_msgs))
            matched += count
            file_stats[str(rel)] = {"translated": count, "total": len(en_msgs)}
        per_locale[locale] = {
            "translated": matched,
            "total": total,
            "missing": total - matched,
            "percent": round((matched / total) * 100, 1) if total else 0.0,
            "files": file_stats,
        }

    return {"total": total, "files": {str(k): len(v) for k, v in en_parsed.items()}, "locales": per_locale}


# ---------------------------------------------------------------------------
# Android strings.xml parsing
# ---------------------------------------------------------------------------


def parse_android_strings(path: Path, *, skip_non_translatable: bool = False) -> dict[str, dict[str, Any]]:
    tree = ET.parse(path)
    root_el = tree.getroot()
    entries: dict[str, dict[str, Any]] = {}
    for el in root_el.findall("string"):
        if skip_non_translatable and el.attrib.get("translatable") == "false":
            continue
        name = el.attrib.get("name")
        if not name:
            continue
        text = "".join(el.itertext())
        formatted = el.attrib.get("formatted", "true") != "false"
        entries[name] = {
            "text": text,
            "formats": sorted(ANDROID_FMT_RE.findall(text)) if formatted else [],
        }
    for el in root_el.findall("plurals"):
        if skip_non_translatable and el.attrib.get("translatable") == "false":
            continue
        name = el.attrib.get("name")
        if not name:
            continue
        items = {item.attrib.get("quantity", ""): "".join(item.itertext()) for item in el.findall("item")}
        entries[f"plurals:{name}"] = {"items": items, "formats": []}
    return entries


def discover_android_locales(root: Path | None = None) -> dict[str, Path]:
    res = android_res_root(root)
    if not res.exists():
        return {}
    found: dict[str, Path] = {}
    for child in sorted(res.iterdir()):
        if not child.is_dir() or not child.name.startswith("values-"):
            continue
        xml_path = child / "strings.xml"
        if not xml_path.exists():
            continue
        qual = child.name[len("values-") :]
        # Skip non-locale resource qualifiers like values-night, values-v26, values-sw600dp.
        if qual in {"night", "notnight", "land", "port"} or re.match(r"^(v\d+|sw\d+|w\d+|h\d+)", qual):
            continue
        found[android_qualifier_to_locale(qual)] = xml_path
    return found


def android_locale_stats(root: Path | None = None) -> dict[str, Any]:
    res = android_res_root(root)
    en_path = res / "values/strings.xml"
    if not en_path.exists():
        return {"total": 0, "locales": {}}
    en_strings = parse_android_strings(en_path, skip_non_translatable=True)
    total = len(en_strings)
    per_locale: dict[str, dict[str, Any]] = {
        "en-US": {
            "translated": total,
            "total": total,
            "missing": 0,
            "percent": 100.0 if total else 0.0,
        }
    }
    for locale, xml_path in discover_android_locales(root).items():
        loc_strings = parse_android_strings(xml_path, skip_non_translatable=False)
        matched = len(set(en_strings) & set(loc_strings))
        per_locale[locale] = {
            "translated": matched,
            "total": total,
            "missing": total - matched,
            "percent": round((matched / total) * 100, 1) if total else 0.0,
        }
    return {"total": total, "locales": per_locale}


# ---------------------------------------------------------------------------
# Website TypeScript i18n parsing (www/src/i18n/*.ts)
# ---------------------------------------------------------------------------


def _strip_ts_comments(src: str) -> str:
    out: list[str] = []
    i = 0
    n = len(src)
    while i < n:
        ch = src[i]
        if ch in ('"', "'", "`"):
            quote = ch
            out.append(ch)
            i += 1
            while i < n:
                c = src[i]
                out.append(c)
                if c == "\\" and i + 1 < n:
                    i += 1
                    out.append(src[i])
                elif c == quote:
                    i += 1
                    break
                i += 1
            continue
        if ch == "/" and i + 1 < n and src[i + 1] == "/":
            i += 2
            while i < n and src[i] != "\n":
                i += 1
            continue
        if ch == "/" and i + 1 < n and src[i + 1] == "*":
            i += 2
            while i + 1 < n and not (src[i] == "*" and src[i + 1] == "/"):
                i += 1
            i += 2
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def _skip_ws(src: str, pos: int) -> int:
    n = len(src)
    while pos < n and src[pos].isspace():
        pos += 1
    return pos


def _skip_string(src: str, pos: int) -> int:
    quote = src[pos]
    pos += 1
    n = len(src)
    while pos < n:
        c = src[pos]
        if c == "\\":
            pos += 2
            continue
        if c == quote:
            return pos + 1
        pos += 1
    return n


def _skip_value(src: str, pos: int) -> int:
    """Skip a single TS expression value until the next top-level ',' or '}' or ']'."""
    n = len(src)
    depth_paren = 0
    depth_brace = 0
    depth_bracket = 0
    while pos < n:
        c = src[pos]
        if c in ('"', "'", "`"):
            pos = _skip_string(src, pos)
            continue
        if c == "(":
            depth_paren += 1
        elif c == ")":
            depth_paren -= 1
        elif c == "{":
            depth_brace += 1
        elif c == "}":
            if depth_paren == 0 and depth_brace == 0 and depth_bracket == 0:
                return pos
            depth_brace -= 1
        elif c == "[":
            depth_bracket += 1
        elif c == "]":
            if depth_paren == 0 and depth_brace == 0 and depth_bracket == 0:
                return pos
            depth_bracket -= 1
        elif c == "," and depth_paren == 0 and depth_brace == 0 and depth_bracket == 0:
            return pos
        pos += 1
    return pos


def _parse_ts_object(src: str, pos: int, prefix: str, keys: set[str]) -> int:
    """Parse a TS object literal starting at '{' and collect all leaf message keys."""
    assert src[pos] == "{"
    pos += 1
    n = len(src)
    while pos < n:
        pos = _skip_ws(src, pos)
        if pos >= n:
            break
        if src[pos] == "}":
            return pos + 1
        if src[pos] == ",":
            pos += 1
            continue

        # Parse property key (identifier or quoted string)
        if src[pos] in ('"', "'"):
            end = _skip_string(src, pos)
            key = src[pos + 1 : end - 1]
            pos = end
        else:
            m = re.match(r"[A-Za-z_$][A-Za-z0-9_$]*", src[pos:])
            if not m:
                pos += 1
                continue
            key = m.group(0)
            pos += len(key)

        pos = _skip_ws(src, pos)
        if pos >= n or src[pos] != ":":
            pos = _skip_value(src, pos)
            continue
        pos = _skip_ws(src, pos + 1)

        full_key = f"{prefix}.{key}" if prefix else key
        if pos < n and src[pos] == "{":
            pos = _parse_ts_object(src, pos, full_key, keys)
        elif pos < n and src[pos] == "[":
            pos = _parse_ts_array(src, pos, full_key, keys)
        else:
            keys.add(full_key)
            pos = _skip_value(src, pos)

        pos = _skip_ws(src, pos)
        if pos < n and src[pos] == ",":
            pos += 1
    return pos


def _parse_ts_array(src: str, pos: int, prefix: str, keys: set[str]) -> int:
    assert src[pos] == "["
    pos += 1
    n = len(src)
    index = 0
    while pos < n:
        pos = _skip_ws(src, pos)
        if pos >= n:
            break
        if src[pos] == "]":
            return pos + 1
        if src[pos] == ",":
            pos += 1
            continue
        item_key = f"{prefix}[{index}]"
        if src[pos] == "{":
            pos = _parse_ts_object(src, pos, item_key, keys)
        elif src[pos] == "[":
            pos = _parse_ts_array(src, pos, item_key, keys)
        else:
            keys.add(item_key)
            pos = _skip_value(src, pos)
        index += 1
        pos = _skip_ws(src, pos)
        if pos < n and src[pos] == ",":
            pos += 1
    return pos


def parse_web_i18n_keys(path: Path) -> set[str]:
    cleaned = _strip_ts_comments(path.read_text(encoding="utf-8"))
    match = re.search(r"export\s+const\s+[A-Za-z0-9_]+(?:\s*:\s*[^=]+)?\s*=\s*\{", cleaned)
    if not match:
        return set()
    brace_pos = match.end() - 1
    keys: set[str] = set()
    _parse_ts_object(cleaned, brace_pos, "", keys)
    return keys


def discover_web_locales(root: Path | None = None) -> dict[str, Path]:
    wroot = web_i18n_root(root)
    if not wroot.exists():
        return {}
    found: dict[str, Path] = {}
    for path in sorted(wroot.glob("*.ts")):
        stem = path.stem
        if stem in {"index", "en"}:
            continue
        found[stem] = path
    return found


def web_locale_stats(root: Path | None = None) -> dict[str, Any]:
    wroot = web_i18n_root(root)
    en_path = wroot / "en.ts"
    if not en_path.exists():
        return {"total": 0, "locales": {}}
    en_keys = parse_web_i18n_keys(en_path)
    total = len(en_keys)
    per_locale: dict[str, dict[str, Any]] = {
        "en-US": {
            "translated": total,
            "total": total,
            "missing": 0,
            "percent": 100.0 if total else 0.0,
        }
    }
    for stem, path in discover_web_locales(root).items():
        keys = parse_web_i18n_keys(path)
        matched = len(en_keys & keys)
        per_locale[stem] = {
            "translated": matched,
            "total": total,
            "missing": total - matched,
            "percent": round((matched / total) * 100, 1) if total else 0.0,
        }
    return {"total": total, "locales": per_locale}
