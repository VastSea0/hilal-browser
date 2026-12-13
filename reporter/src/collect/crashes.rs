//! Recent crash metadata (never URLs, contact details or comments).

use super::profiles::{list_profiles, profile_roots};
use super::util::{iso, modified, read_text, redact};
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};
use std::time::SystemTime;

const KEEP: usize = 10;

const EXTRA_KEYS: &[&str] = &[
    "CrashTime",
    "ProductName",
    "Version",
    "BuildID",
    "ReleaseChannel",
    "MozCrashReason",
    "ProcessType",
    "StartupCrash",
    "AsyncShutdownTimeout",
    "IPCShutdownState",
    "OOMAllocationSize",
    "AvailablePhysicalMemory",
    "TotalPhysicalMemory",
    "SystemMemoryUsePercentage",
    "AppNotes",
    "AdapterVendorID",
    "AdapterDeviceID",
    "AdapterDriverVersion",
    "WindowsErrorReporting",
];

pub struct CrashInfo {
    pub data: Value,
    pub newest_dump: Option<PathBuf>,
}

fn files_with_ext(dir: &Path, ext: &str) -> Vec<PathBuf> {
    std::fs::read_dir(dir)
        .map(|rd| {
            rd.flatten()
                .map(|e| e.path())
                .filter(|p| p.extension().is_some_and(|e| e == ext))
                .collect()
        })
        .unwrap_or_default()
}

fn extra_entry(path: &Path, source: &str) -> Option<Value> {
    let parsed: Value = serde_json::from_str(&read_text(path)?).ok()?;
    let mut entry = Map::new();
    entry.insert("source".into(), json!(source));
    entry.insert("file".into(), json!(path.file_name()?.to_string_lossy()));
    entry.insert("modified".into(), json!(modified(path).map(iso)));
    for key in EXTRA_KEYS {
        if let Some(v) = parsed.get(key) {
            entry.insert((*key).into(), v.clone());
        }
    }
    Some(Value::Object(entry))
}

pub fn collect() -> CrashInfo {
    let mut entries: Vec<(SystemTime, Value)> = Vec::new();
    let mut dumps: Vec<(SystemTime, PathBuf)> = Vec::new();
    let mut dirs_to_scan: Vec<(PathBuf, &str)> = Vec::new();

    for root in profile_roots() {
        let crash_reports = root.join("Crash Reports");
        dirs_to_scan.push((crash_reports.join("pending"), "pending"));
        for profile in list_profiles(&root) {
            dirs_to_scan.push((profile.dir.join("minidumps"), "minidumps"));
        }

        let submitted = crash_reports.join("submitted");
        for path in files_with_ext(&submitted, "txt") {
            // Only the crash ID (the file name) is kept; the content holds a URL.
            let time = modified(&path).unwrap_or(SystemTime::UNIX_EPOCH);
            let id = path.file_stem().map(|s| s.to_string_lossy().into_owned());
            entries.push((
                time,
                json!({ "source": "submitted", "crash_id": id, "modified": iso(time) }),
            ));
        }
    }

    for (dir, source) in dirs_to_scan {
        for path in files_with_ext(&dir, "extra") {
            let time = modified(&path).unwrap_or(SystemTime::UNIX_EPOCH);
            if let Some(entry) = extra_entry(&path, source) {
                entries.push((time, entry));
            }
        }
        for path in files_with_ext(&dir, "dmp") {
            if let Some(time) = modified(&path) {
                dumps.push((time, path));
            }
        }
    }

    entries.sort_by_key(|e| std::cmp::Reverse(e.0));
    entries.truncate(KEEP);
    dumps.sort_by_key(|d| std::cmp::Reverse(d.0));
    let newest_dump = dumps.into_iter().next().map(|(_, p)| p);

    let dump_info = newest_dump.as_ref().map(|p| {
        json!({
            "file": p.file_name().map(|n| redact(&n.to_string_lossy())),
            "size_bytes": std::fs::metadata(p).map(|m| m.len()).ok(),
            "modified": modified(p).map(iso),
        })
    });
    CrashInfo {
        data: json!({
            "recent": entries.into_iter().map(|e| e.1).collect::<Vec<_>>(),
            "newest_dump": dump_info,
        }),
        newest_dump,
    }
}
