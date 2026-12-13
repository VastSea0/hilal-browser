//! Best-effort diagnostics collection. Nothing here may panic or block for long.

mod crashes;
mod installs;
mod profiles;
mod system;
mod util;

use serde_json::{json, Value};
use std::path::PathBuf;

/// Newest Hilal install found, used in the share summary.
#[derive(Clone, Debug)]
pub struct InstallBrief {
    pub version: String,
    pub kind: String,
}

pub struct Section {
    pub key: &'static str,
    pub data: Value,
}

pub struct Collected {
    pub sections: Vec<Section>,
    pub install: Option<InstallBrief>,
    pub os_line: String,
    pub newest_dump: Option<PathBuf>,
}

pub fn collect_all() -> Collected {
    let system = system::collect();
    let (installs, install) = installs::collect();
    let profiles = profiles::collect();
    let crash = crashes::collect();

    let os_line = format!(
        "{} {} ({})",
        system
            .pointer("/os/name")
            .and_then(Value::as_str)
            .unwrap_or("Unknown OS"),
        system
            .pointer("/os/long_version")
            .or_else(|| system.pointer("/os/version"))
            .and_then(Value::as_str)
            .unwrap_or(""),
        system.get("arch").and_then(Value::as_str).unwrap_or("?"),
    );

    let mut sections: Vec<Section> = [
        ("system", system),
        ("installs", installs),
        ("profiles", profiles),
        ("crashes", crash.data),
    ]
    .into_iter()
    .map(|(key, mut data)| {
        util::redact_json(&mut data);
        Section { key, data }
    })
    .collect();
    sections.retain(|s| !s.data.is_null());

    Collected {
        sections,
        install,
        os_line: util::redact(&os_line),
        newest_dump: crash.newest_dump,
    }
}

/// All sections as one JSON object (for `--collect-json`).
pub fn to_json(collected: &Collected) -> Value {
    let mut map = serde_json::Map::new();
    for s in &collected.sections {
        map.insert(s.key.to_string(), s.data.clone());
    }
    json!(map)
}
