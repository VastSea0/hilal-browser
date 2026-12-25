//! Profile roots, profile health and the few preferences that matter.

use super::util::{
    ini_get, iso, iso_from_millis, modified, parse_ini, read_text, redact, redact_path,
};
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};

const MAX_PROFILES: usize = 10;

const FIREFOX_PREFS: &[&str] = &[
    "browser.tabs.inTitlebar",
    "widget.windows.mica",
    "widget.macos.native-popovers",
    "gfx.webrender.software",
    "gfx.webrender.all",
    "layers.acceleration.disabled",
    "browser.startup.page",
    "browser.sessionstore.resume_from_crash",
    "intl.locale.requested",
    "extensions.activeThemeID",
    "browser.theme.content-theme",
    "browser.theme.toolbar-theme",
    "app.update.channel",
    "toolkit.legacyUserProfileCustomizations.stylesheets",
    "browser.toolbars.bookmarks.visibility",
    "browser.uidensity",
    "sidebar.position_start",
    "sidebar.revamp",
    "sidebar.verticalTabs",
    "sidebar.visibility",
    "privacy.resistFingerprinting",
    "browser.privatebrowsing.autostart",
];

pub struct Profile {
    pub name: String,
    pub is_default: bool,
    pub raw_path: String,
    pub dir: PathBuf,
}

/// Directories that contain a `profiles.ini`.
pub fn profile_roots() -> Vec<PathBuf> {
    let Some(home) = dirs::home_dir() else {
        return Vec::new();
    };
    let mut candidates: Vec<PathBuf> = Vec::new();
    if cfg!(target_os = "macos") {
        candidates.push(home.join("Library/Application Support/Hilal"));
    } else if cfg!(windows) {
        if let Some(appdata) = std::env::var_os("APPDATA") {
            candidates.push(PathBuf::from(appdata).join("Hilal"));
        }
    } else {
        let flatpak = home.join(".var/app/io.github.VastSea0.Hilal");
        candidates.extend([
            home.join(".hilal"),
            home.join("hilal"),
            home.join(".config/hilal"),
        ]);
        if let Some(xdg) = std::env::var_os("XDG_CONFIG_HOME") {
            candidates.push(PathBuf::from(xdg).join("hilal"));
        }
        candidates.extend([
            home.join(".mozilla/Hilal"),
            flatpak.join(".hilal"),
            flatpak.join("config/hilal"),
            home.join(".var/app/io.github.VastSea0.hilal-browser/.hilal"),
        ]);
    }
    let mut roots: Vec<PathBuf> = Vec::new();
    for c in candidates {
        if !c.join("profiles.ini").is_file() {
            continue;
        }
        let canon = c.canonicalize().unwrap_or_else(|_| c.clone());
        if !roots
            .iter()
            .any(|r| r.canonicalize().ok().as_ref() == Some(&canon))
        {
            roots.push(c);
        }
    }
    roots
}

pub fn list_profiles(root: &Path) -> Vec<Profile> {
    let ini = read_text(&root.join("profiles.ini"))
        .map(|t| parse_ini(&t))
        .unwrap_or_default();
    let install_defaults: Vec<&str> = ini
        .iter()
        .filter(|(s, _)| s.starts_with("Install"))
        .filter_map(|(s, _)| ini_get(&ini, s, "Default"))
        .collect();
    ini.iter()
        .filter(|(s, _)| s.starts_with("Profile"))
        .filter_map(|(s, _)| {
            let raw_path = ini_get(&ini, s, "Path")?.to_string();
            let relative = ini_get(&ini, s, "IsRelative") != Some("0");
            let dir = if relative {
                root.join(&raw_path)
            } else {
                PathBuf::from(&raw_path)
            };
            let is_default = ini_get(&ini, s, "Default") == Some("1")
                || install_defaults.contains(&raw_path.as_str());
            Some(Profile {
                name: ini_get(&ini, s, "Name").unwrap_or("").to_string(),
                is_default,
                raw_path,
                dir,
            })
        })
        .collect()
}

pub fn collect() -> Value {
    let roots: Vec<Value> = profile_roots().iter().map(|r| root_info(r)).collect();
    json!({ "roots": roots })
}

fn root_info(root: &Path) -> Value {
    let read_redacted = |name: &str| read_text(&root.join(name)).map(|t| redact(&t));
    let profiles: Vec<Value> = list_profiles(root)
        .iter()
        .take(MAX_PROFILES)
        .map(profile_info)
        .collect();
    json!({
        "path": redact_path(root),
        "profiles_ini": read_redacted("profiles.ini"),
        "installs_ini": read_redacted("installs.ini"),
        "profiles": profiles,
    })
}

fn profile_info(p: &Profile) -> Value {
    let dir = &p.dir;
    let mut out = Map::new();
    out.insert("name".into(), json!(p.name));
    out.insert("default".into(), json!(p.is_default));
    out.insert("path".into(), json!(redact(&p.raw_path)));
    out.insert("exists".into(), json!(dir.is_dir()));
    if !dir.is_dir() {
        return Value::Object(out);
    }

    let locked = if cfg!(target_os = "linux") {
        dir.join("lock").symlink_metadata().is_ok()
    } else {
        dir.join(".parentlock").exists()
    };
    out.insert("locked".into(), json!(locked));

    if let Some(times) =
        read_text(&dir.join("times.json")).and_then(|t| serde_json::from_str::<Value>(&t).ok())
    {
        let date = |key: &str| {
            times
                .get(key)
                .and_then(Value::as_i64)
                .and_then(iso_from_millis)
        };
        out.insert("created".into(), json!(date("created")));
        out.insert("first_use".into(), json!(date("firstUse")));
    }

    if let Some(ini) = read_text(&dir.join("compatibility.ini")).map(|t| parse_ini(&t)) {
        let get = |k: &str| ini_get(&ini, "Compatibility", k).map(redact);
        out.insert(
            "compatibility".into(),
            json!({
                "last_version": get("LastVersion"),
                "last_osabi": get("LastOSABI"),
                "last_platform_dir": get("LastPlatformDir"),
            }),
        );
    }

    let prefs_path = dir.join("prefs.js");
    out.insert(
        "prefs_js".into(),
        json!({
            "size_bytes": std::fs::metadata(&prefs_path).map(|m| m.len()).ok(),
            "modified": modified(&prefs_path).map(iso),
        }),
    );

    if let Some(checkpoints) = read_text(&dir.join("sessionCheckpoints.json"))
        .and_then(|t| serde_json::from_str::<Value>(&t).ok())
    {
        out.insert("session_checkpoints".into(), checkpoints);
    }

    let user_js = read_text(&dir.join("user.js"));
    out.insert(
        "user_js".into(),
        json!({
            "present": user_js.is_some(),
            "lines": user_js.as_ref().map(|t| t.lines().count()),
        }),
    );
    out.insert(
        "user_chrome_css".into(),
        json!(dir.join("chrome/userChrome.css").is_file()),
    );
    out.insert("extensions".into(), extensions(dir));
    if let Some(text) = read_text(&prefs_path) {
        out.insert("prefs".into(), Value::Object(interesting_prefs(&text)));
    }
    Value::Object(out)
}

fn extensions(dir: &Path) -> Value {
    let Some(json) = read_text(&dir.join("extensions.json"))
        .and_then(|t| serde_json::from_str::<Value>(&t).ok())
    else {
        return Value::Null;
    };
    let addons = json
        .get("addons")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    Value::Array(
        addons
            .iter()
            .map(|a| {
                json!({
                    "id": a.get("id"),
                    "name": a.pointer("/defaultLocale/name"),
                    "version": a.get("version"),
                    "type": a.get("type"),
                    "active": a.get("active"),
                    "userDisabled": a.get("userDisabled"),
                    "appDisabled": a.get("appDisabled"),
                    "location": a.get("location"),
                })
            })
            .collect(),
    )
}

fn interesting_prefs(text: &str) -> Map<String, Value> {
    text.lines()
        .filter_map(parse_user_pref)
        .filter(|(name, _)| name.starts_with("hilal.") || FIREFOX_PREFS.contains(&name.as_str()))
        .map(|(name, value)| {
            let value = redact_pref(&name, value);
            (name, value)
        })
        .collect()
}

/// Settings whose text the user wrote or that point at their data.
const PERSONAL_PREF_WORDS: &[&str] = &[
    "name", "share", "email", "account", "token", "key", "search", "history", "url", "uri", "path",
    "file", "image", "folder", "dir", "data", "list", "layout", "sites", "domain", "excluded",
];

/// Shows a text only if it is one plain word, such as "vertical" or "#3366cc".
/// Lists of sites, addresses, paths, JSON and sentences become their length.
fn redact_pref(name: &str, value: Value) -> Value {
    let Value::String(text) = &value else {
        return value;
    };
    // Built-in themes and add-ons have IDs like default-theme@mozilla.org.
    if name == "extensions.activeThemeID" {
        return if text.ends_with("@mozilla.org") {
            value
        } else {
            json!("<add-on theme>")
        };
    }
    let lower = name.to_ascii_lowercase();
    let personal = PERSONAL_PREF_WORDS.iter().any(|word| lower.contains(word));
    let length = text.chars().count();
    let plain = length <= 64
        && text
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || "-_#".contains(c));
    if name == "intl.locale.requested" || plain && !personal {
        value
    } else {
        json!(format!("<redacted, {length} chars>"))
    }
}

/// Parses one `user_pref("name", value);` line.
pub fn parse_user_pref(line: &str) -> Option<(String, Value)> {
    let rest = line.trim().strip_prefix("user_pref(")?.strip_suffix(");")?;
    let rest = rest.strip_prefix('"')?;
    let (name, rest) = split_quoted(rest)?;
    let value = rest.trim_start().strip_prefix(',')?.trim();
    let parsed = if let Some(inner) = value.strip_prefix('"') {
        let (s, tail) = split_quoted(inner)?;
        if !tail.trim().is_empty() {
            return None;
        }
        Value::String(s)
    } else if value == "true" || value == "false" {
        json!(value == "true")
    } else if let Ok(n) = value.parse::<i64>() {
        json!(n)
    } else if let Ok(f) = value.parse::<f64>() {
        json!(f)
    } else {
        return None;
    };
    Some((name, parsed))
}

/// Reads an escaped string up to its closing quote; returns it and the remainder.
fn split_quoted(s: &str) -> Option<(String, &str)> {
    let mut out = String::new();
    let mut chars = s.char_indices();
    while let Some((i, c)) = chars.next() {
        match c {
            '"' => return Some((out, &s[i + 1..])),
            '\\' => match chars.next()?.1 {
                'n' => out.push('\n'),
                't' => out.push('\t'),
                'u' => {
                    let hex: String = chars.by_ref().take(4).map(|(_, c)| c).collect();
                    out.push(
                        u32::from_str_radix(&hex, 16)
                            .ok()
                            .and_then(char::from_u32)?,
                    );
                }
                other => out.push(other),
            },
            c => out.push(c),
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_prefs() {
        assert_eq!(
            parse_user_pref(r#"user_pref("hilal.theme", "dark \"x\"");"#),
            Some(("hilal.theme".into(), json!("dark \"x\"")))
        );
        assert_eq!(
            parse_user_pref(r#"user_pref("browser.tabs.inTitlebar", 1);"#),
            Some(("browser.tabs.inTitlebar".into(), json!(1)))
        );
        assert_eq!(
            parse_user_pref(r#"user_pref("a.b", true);"#),
            Some(("a.b".into(), json!(true)))
        );
        assert_eq!(parse_user_pref("// comment"), None);
    }

    #[test]
    fn redacts_pref_values() {
        let r = |name: &str, v: Value| redact_pref(name, v);
        assert_eq!(
            r("hilal.x", json!("https://example.com")),
            json!("<redacted, 19 chars>")
        );
        assert_eq!(r("hilal.newtab.mode", json!("plain")), json!("plain"));
        assert_eq!(r("hilal.icon.color", json!("#3366cc")), json!("#3366cc"));
        assert_eq!(
            r("intl.locale.requested", json!("tr,en-US")),
            json!("tr,en-US")
        );
        assert_eq!(
            r("hilal.boosts.auto.excluded", json!("a.com,b.org")),
            json!("<redacted, 11 chars>")
        );
        assert_eq!(r("hilal.x", json!("a.com")), json!("<redacted, 5 chars>"));
        assert_eq!(
            r("hilal.x", json!("two words")),
            json!("<redacted, 9 chars>")
        );
        assert_eq!(
            r("hilal.x", json!("a".repeat(65))),
            json!("<redacted, 65 chars>")
        );
        assert_eq!(
            r("hilal.share.display-name", json!("Ada")),
            json!("<redacted, 3 chars>")
        );
        assert_eq!(
            r("hilal.workspaces.data", json!("[]")),
            json!("<redacted, 2 chars>")
        );
        assert_eq!(
            r("hilal.x", json!("{\"a\":1}")),
            json!("<redacted, 7 chars>")
        );
        assert_eq!(r("hilal.sidebar.width", json!(275)), json!(275));
        assert_eq!(
            r(
                "extensions.activeThemeID",
                json!("default-theme@mozilla.org")
            ),
            json!("default-theme@mozilla.org")
        );
        assert_eq!(
            r("extensions.activeThemeID", json!("{abc}@example")),
            json!("<add-on theme>")
        );
    }
}
