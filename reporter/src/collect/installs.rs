//! Finds Hilal installations and running Hilal processes.

use super::util::{
    ini_get, iso, modified, parse_ini, read_text, redact, redact_path, run_cmd, version_key,
};
use super::InstallBrief;
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};
use sysinfo::{ProcessesToUpdate, System};

pub fn collect() -> (Value, Option<InstallBrief>) {
    let mut found: Vec<Value> = Vec::new();
    if cfg!(target_os = "linux") {
        linux(&mut found);
    }
    if cfg!(target_os = "macos") {
        macos(&mut found);
    }
    if cfg!(windows) {
        windows(&mut found);
    }
    let brief = found
        .iter()
        .filter_map(|e| {
            Some(InstallBrief {
                version: e.get("version")?.as_str()?.to_string(),
                kind: e.get("kind")?.as_str()?.to_string(),
            })
        })
        .max_by_key(|b| version_key(&b.version));
    (json!({ "found": found, "processes": processes() }), brief)
}

/// Reads the version metadata Firefox-based apps keep next to the binary.
fn inspect_dir(kind: &str, dir: &Path, resources: &Path) -> Value {
    let mut entry = Map::new();
    entry.insert("kind".into(), json!(kind));
    entry.insert("path".into(), json!(redact_path(dir)));
    if let Some(ini) = read_text(&resources.join("application.ini")).map(|t| parse_ini(&t)) {
        for (key, field) in [
            ("Version", "version"),
            ("BuildID", "build_id"),
            ("SourceStamp", "source_stamp"),
            ("SourceRepository", "source_repository"),
        ] {
            if let Some(v) = ini_get(&ini, "App", key) {
                entry.insert(field.into(), json!(v));
            }
        }
    }
    if let Some(prefs) = read_text(&resources.join("defaults/pref/channel-prefs.js")) {
        let channel = prefs
            .lines()
            .find(|l| l.contains("app.update.channel"))
            .and_then(|l| l.split('"').nth(3));
        entry.insert("update_channel".into(), json!(channel));
    }
    // Package managers turn Hilal's own updates off here.
    let policies: Vec<String> = read_text(&resources.join("distribution/policies.json"))
        .and_then(|text| serde_json::from_str::<Value>(&text).ok())
        .and_then(|json| Some(json.get("policies")?.as_object()?.keys().cloned().collect()))
        .unwrap_or_default();
    entry.insert("policies".into(), json!(policies));
    Value::Object(entry)
}

fn read_dir_paths(dir: &Path) -> Vec<PathBuf> {
    std::fs::read_dir(dir)
        .map(|rd| rd.flatten().map(|e| e.path()).collect())
        .unwrap_or_default()
}

fn file_name(path: &Path) -> String {
    path.file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_default()
}

fn mentions_hilal(text: &str) -> bool {
    text.to_lowercase().contains("hilal")
}

fn linux(found: &mut Vec<Value>) {
    let Some(home) = dirs::home_dir() else { return };

    let desktop_dirs = [
        home.join(".local/share/applications"),
        PathBuf::from("/usr/share/applications"),
        PathBuf::from("/var/lib/flatpak/exports/share/applications"),
        home.join(".local/share/flatpak/exports/share/applications"),
    ];
    for dir in desktop_dirs {
        for path in read_dir_paths(&dir) {
            if path.extension().is_none_or(|e| e != "desktop") {
                continue;
            }
            let Some(ini) = read_text(&path).map(|t| parse_ini(&t)) else {
                continue;
            };
            let name = ini_get(&ini, "Desktop Entry", "Name").unwrap_or("");
            let exec = ini_get(&ini, "Desktop Entry", "Exec").unwrap_or("");
            if mentions_hilal(name) || mentions_hilal(exec) {
                found.push(json!({
                    "kind": "desktop entry",
                    "file": file_name(&path),
                    "exec": redact(exec),
                }));
            }
        }
    }

    let appimage_dirs = [
        "",
        "Applications",
        "AppImages",
        "Downloads",
        "Desktop",
        "Apps",
    ];
    for sub in appimage_dirs {
        for path in read_dir_paths(&home.join(sub)) {
            let name = file_name(&path);
            let lower = name.to_lowercase();
            if lower.contains("hilal") && lower.ends_with(".appimage") {
                let meta = std::fs::metadata(&path).ok();
                found.push(json!({
                    "kind": "AppImage",
                    "name": name,
                    "size_mb": meta.as_ref().map(|m| m.len() / (1024 * 1024)),
                    "modified": modified(&path).map(iso),
                }));
            }
        }
    }

    let mut tarball_dirs: Vec<PathBuf> = Vec::new();
    for (parent, prefix) in [
        (PathBuf::from("/opt"), "hilal"),
        (home.join(".local/share"), "hilal"),
        (home.clone(), "hilal"),
    ] {
        for path in read_dir_paths(&parent) {
            if path.is_dir() && file_name(&path).to_lowercase().starts_with(prefix) {
                tarball_dirs.push(path);
            }
        }
    }
    for dir in tarball_dirs {
        let resources = if dir.join("application.ini").exists() {
            dir.clone()
        } else {
            dir.join("hilal")
        };
        found.push(inspect_dir("tarball", &dir, &resources));
    }

    for id in [
        "io.github.VastSea0.Hilal",
        "io.github.VastSea0.hilal-browser",
    ] {
        let Ok(info) = run_cmd("flatpak", &["info", id]) else {
            continue;
        };
        let version = info
            .lines()
            .find_map(|l| l.trim().strip_prefix("Version:"))
            .map(|v| v.trim().to_string());
        found.push(json!({
            "kind": "Flatpak",
            "app_id": id,
            "version": version,
            "info": redact(info.trim()),
        }));
    }
}

fn macos(found: &mut Vec<Value>) {
    let mut roots = vec![PathBuf::from("/Applications")];
    if let Some(home) = dirs::home_dir() {
        roots.push(home.join("Applications"));
    }
    for root in roots {
        for path in read_dir_paths(&root) {
            let name = file_name(&path);
            if name.to_lowercase().contains("hilal") && name.ends_with(".app") {
                let resources = path.join("Contents/Resources");
                found.push(inspect_dir("macOS app", &path, &resources));
            }
        }
    }
}

#[cfg(windows)]
fn windows(found: &mut Vec<Value>) {
    use winreg::{
        enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE},
        RegKey,
    };
    const UNINSTALL: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall";
    const UNINSTALL_32: &str = r"Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall";
    let mut seen: Vec<PathBuf> = Vec::new();
    for (hive, path) in [
        (HKEY_LOCAL_MACHINE, UNINSTALL),
        (HKEY_LOCAL_MACHINE, UNINSTALL_32),
        (HKEY_CURRENT_USER, UNINSTALL),
    ] {
        let Ok(root) = RegKey::predef(hive).open_subkey(path) else {
            continue;
        };
        for name in root.enum_keys().flatten() {
            let Ok(key) = root.open_subkey(&name) else {
                continue;
            };
            let display: String = key.get_value("DisplayName").unwrap_or_default();
            if !mentions_hilal(&display) {
                continue;
            }
            let version: Option<String> = key.get_value("DisplayVersion").ok();
            let location: String = key.get_value("InstallLocation").unwrap_or_default();
            let mut entry = if location.is_empty() {
                json!({ "kind": "Windows installer" })
            } else {
                let dir = PathBuf::from(&location);
                seen.push(dir.clone());
                inspect_dir("Windows installer", &dir, &dir)
            };
            entry["display_name"] = json!(display);
            if let Some(v) = version {
                entry["registry_version"] = json!(v);
                if entry.get("version").is_none() {
                    entry["version"] = json!(v);
                }
            }
            found.push(entry);
        }
    }
    let mut candidates = Vec::new();
    for var in ["ProgramFiles", "LOCALAPPDATA"] {
        let Some(base) = std::env::var_os(var).map(PathBuf::from) else {
            continue;
        };
        let base = if var == "LOCALAPPDATA" {
            base.join("Programs")
        } else {
            base
        };
        candidates.extend(
            read_dir_paths(&base)
                .into_iter()
                .filter(|p| file_name(p).to_lowercase().starts_with("hilal")),
        );
    }
    for dir in candidates {
        if !seen.contains(&dir) {
            found.push(inspect_dir("Windows install folder", &dir, &dir));
        }
    }
}

#[cfg(not(windows))]
fn windows(_found: &mut Vec<Value>) {}

fn processes() -> Value {
    let mut sys = System::new();
    sys.refresh_processes(ProcessesToUpdate::All, true);
    let mb = |bytes: u64| bytes / (1024 * 1024);
    let (mut count, mut memory) = (0usize, 0u64);
    let (mut fx_count, mut fx_memory) = (0usize, 0u64);
    for p in sys.processes().values() {
        let name = p.name().to_string_lossy().to_lowercase();
        if name.contains("hilal") {
            count += 1;
            memory += p.memory();
        } else if name == "firefox" || name == "firefox.exe" {
            let exe_is_hilal = p
                .exe()
                .is_some_and(|e| mentions_hilal(&e.to_string_lossy()));
            if exe_is_hilal {
                fx_count += 1;
                fx_memory += p.memory();
            }
        }
    }
    json!({
        "hilal_named": { "count": count, "memory_mb": mb(memory) },
        "firefox_binary_inside_hilal": { "count": fx_count, "memory_mb": mb(fx_memory) },
    })
}
