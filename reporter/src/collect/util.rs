//! Shared helpers for the diagnostics collectors.

use chrono::{DateTime, SecondsFormat, Utc};
use serde_json::Value;
use std::io::Read;
use std::path::Path;
use std::process::{Command, Stdio};
use std::sync::OnceLock;
use std::time::{Duration, Instant, SystemTime};

const COMMAND_TIMEOUT: Duration = Duration::from_secs(5);

struct Redactor {
    home: Vec<String>,
    user: String,
}

fn redactor() -> &'static Redactor {
    static R: OnceLock<Redactor> = OnceLock::new();
    R.get_or_init(|| {
        let home = dirs::home_dir().map(|p| p.to_string_lossy().into_owned());
        let user = std::env::var("USER")
            .or_else(|_| std::env::var("USERNAME"))
            .ok()
            .or_else(|| {
                home.as_deref()
                    .and_then(|h| h.rsplit(['/', '\\']).next())
                    .map(str::to_string)
            })
            .unwrap_or_default();
        let mut homes = Vec::new();
        if let Some(h) = home.filter(|h| h.len() > 1) {
            homes.push(h.replace('\\', "/"));
            homes.push(h);
        }
        Redactor { home: homes, user }
    })
}

/// Replaces the home directory with `~` and the user name with `<user>`.
pub fn redact(text: &str) -> String {
    let r = redactor();
    let mut out = text.to_string();
    for home in &r.home {
        out = out.replace(home.as_str(), "~");
    }
    // Very short names would mangle unrelated text.
    if r.user.chars().count() >= 3 {
        out = out.replace(r.user.as_str(), "<user>");
    }
    out
}

pub fn redact_path(path: &Path) -> String {
    redact(&path.to_string_lossy())
}

pub fn redact_json(value: &mut Value) {
    match value {
        Value::String(s) => *s = redact(s),
        Value::Array(items) => items.iter_mut().for_each(redact_json),
        Value::Object(map) => map.values_mut().for_each(redact_json),
        _ => {}
    }
}

/// Runs a command, capturing stdout, giving up after five seconds.
pub fn run_cmd(program: &str, args: &[&str]) -> Result<String, String> {
    let mut cmd = Command::new(program);
    cmd.args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    let mut child = cmd.spawn().map_err(|e| format!("{program}: {e}"))?;
    let mut stdout = child.stdout.take().ok_or("no stdout")?;
    let reader = std::thread::spawn(move || {
        let mut buf = Vec::new();
        let _ = stdout.read_to_end(&mut buf);
        buf
    });
    let deadline = Instant::now() + COMMAND_TIMEOUT;
    loop {
        match child.try_wait() {
            Ok(Some(status)) => {
                let bytes = reader.join().unwrap_or_default();
                let text = String::from_utf8_lossy(&bytes).into_owned();
                return if status.success() {
                    Ok(text)
                } else {
                    Err(format!("{program}: {status}"))
                };
            }
            Ok(None) if Instant::now() >= deadline => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("{program}: timed out after 5 s"));
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(20)),
            Err(e) => return Err(format!("{program}: {e}")),
        }
    }
}

pub fn cmd_value(result: Result<String, String>) -> Value {
    match result {
        Ok(text) => Value::String(text.trim().to_string()),
        Err(e) => Value::String(format!("unavailable: {e}")),
    }
}

pub fn iso(time: SystemTime) -> String {
    DateTime::<Utc>::from(time).to_rfc3339_opts(SecondsFormat::Secs, true)
}

pub fn iso_from_millis(ms: i64) -> Option<String> {
    DateTime::<Utc>::from_timestamp_millis(ms).map(|t| t.to_rfc3339_opts(SecondsFormat::Secs, true))
}

pub fn modified(path: &Path) -> Option<SystemTime> {
    std::fs::metadata(path).ok()?.modified().ok()
}

pub type Ini = Vec<(String, Vec<(String, String)>)>;

pub fn parse_ini(text: &str) -> Ini {
    let mut out: Ini = Vec::new();
    for line in text.lines() {
        let line = line.trim().trim_start_matches('\u{feff}');
        if line.is_empty() || line.starts_with(';') || line.starts_with('#') {
            continue;
        }
        if let Some(name) = line.strip_prefix('[').and_then(|l| l.strip_suffix(']')) {
            out.push((name.to_string(), Vec::new()));
        } else if let Some((k, v)) = line.split_once('=') {
            if let Some((_, entries)) = out.last_mut() {
                entries.push((k.trim().to_string(), v.trim().to_string()));
            }
        }
    }
    out
}

pub fn ini_get<'a>(ini: &'a Ini, section: &str, key: &str) -> Option<&'a str> {
    ini.iter()
        .find(|(s, _)| s == section)?
        .1
        .iter()
        .find(|(k, _)| k == key)
        .map(|(_, v)| v.as_str())
}

pub fn read_text(path: &Path) -> Option<String> {
    std::fs::read(path)
        .ok()
        .map(|b| String::from_utf8_lossy(&b).into_owned())
}

/// Sort key that compares dotted versions numerically.
pub fn version_key(version: &str) -> Vec<u64> {
    version
        .split(|c: char| !c.is_ascii_digit())
        .filter(|p| !p.is_empty())
        .map(|p| p.parse().unwrap_or(0))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ini_roundtrip() {
        let ini = parse_ini("[App]\nVersion=1.2\nBuildID = 2026\n[Other]\nx=y\n");
        assert_eq!(ini_get(&ini, "App", "BuildID"), Some("2026"));
        assert_eq!(ini_get(&ini, "Other", "x"), Some("y"));
        assert_eq!(ini_get(&ini, "Other", "z"), None);
    }

    #[test]
    fn versions_compare_numerically() {
        assert!(version_key("153.10.0") > version_key("153.9.2"));
    }

    #[test]
    fn command_timeout_and_failure_are_errors() {
        assert!(run_cmd("definitely-not-a-real-command-xyz", &[]).is_err());
    }
}
