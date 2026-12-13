//! Operating system, hardware and desktop environment facts.

use super::util::{cmd_value, read_text, run_cmd};
use serde_json::{json, Map, Value};
use std::path::Path;

pub fn collect() -> Value {
    let mut sys = sysinfo::System::new();
    sys.refresh_memory();
    sys.refresh_cpu_all();

    let mut out = Map::new();
    out.insert(
        "os".into(),
        json!({
            "name": sysinfo::System::name(),
            "version": sysinfo::System::os_version(),
            "long_version": sysinfo::System::long_os_version(),
            "kernel": sysinfo::System::kernel_version(),
            "family": std::env::consts::OS,
        }),
    );
    out.insert("arch".into(), json!(std::env::consts::ARCH));
    out.insert(
        "cpu".into(),
        json!({
            "brand": sys.cpus().first().map(|c| c.brand().trim().to_string()),
            "logical_cores": sys.cpus().len(),
            "physical_cores": sysinfo::System::physical_core_count(),
        }),
    );
    out.insert(
        "memory_mb".into(),
        json!({
            "total": sys.total_memory() / (1024 * 1024),
            "available": sys.available_memory() / (1024 * 1024),
        }),
    );
    out.insert(
        "locale".into(),
        json!(sys_locale::get_locale().unwrap_or_else(|| "unknown".into())),
    );
    out.insert(
        "utc_offset".into(),
        json!(chrono::Local::now().offset().to_string()),
    );
    out.insert("reporter_version".into(), json!(env!("CARGO_PKG_VERSION")));

    if cfg!(target_os = "linux") {
        out.insert("linux".into(), linux());
    }
    if cfg!(target_os = "macos") {
        out.insert("macos".into(), macos());
    }
    if cfg!(windows) {
        out.insert("windows".into(), windows());
    }
    Value::Object(out)
}

fn env_set(name: &str) -> bool {
    std::env::var_os(name).is_some_and(|v| !v.is_empty())
}

fn linux() -> Value {
    let pretty_name = read_text(Path::new("/etc/os-release")).and_then(|text| {
        text.lines()
            .find_map(|l| l.strip_prefix("PRETTY_NAME="))
            .map(|v| v.trim_matches('"').to_string())
    });
    let gpu = match run_cmd("lspci", &[]) {
        Ok(text) => Value::Array(
            text.lines()
                .filter(|l| ["VGA", "3D", "Display"].iter().any(|k| l.contains(k)))
                .map(|l| json!(l.trim()))
                .collect(),
        ),
        Err(e) => json!(format!("unavailable: {e}")),
    };
    json!({
        "pretty_name": pretty_name,
        "xdg_current_desktop": std::env::var("XDG_CURRENT_DESKTOP").ok(),
        "xdg_session_type": std::env::var("XDG_SESSION_TYPE").ok(),
        "wayland_display_set": env_set("WAYLAND_DISPLAY"),
        "display_set": env_set("DISPLAY"),
        "gdk_scale": std::env::var("GDK_SCALE").ok(),
        "flatpak": Path::new("/.flatpak-info").exists(),
        "snap": env_set("SNAP"),
        "gpu": gpu,
    })
}

fn macos() -> Value {
    let gpu = match run_cmd("system_profiler", &["SPDisplaysDataType"]) {
        Ok(text) => Value::Array(
            text.lines()
                .map(str::trim)
                .filter(|l| l.starts_with("Chipset Model") || l.starts_with("Resolution"))
                .map(|l| json!(l))
                .collect(),
        ),
        Err(e) => json!(format!("unavailable: {e}")),
    };
    json!({
        "sw_vers": cmd_value(run_cmd("sw_vers", &[])),
        "appearance": cmd_value(run_cmd("defaults", &["read", "-g", "AppleInterfaceStyle"])),
        "reduce_transparency": cmd_value(run_cmd(
            "defaults",
            &["read", "com.apple.universalaccess", "reduceTransparency"],
        )),
        "gpu": gpu,
    })
}

#[cfg(windows)]
fn windows() -> Value {
    use winreg::{enums::HKEY_CURRENT_USER, RegKey};
    let personalize = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize");
    let read = |name: &str| -> Value {
        match &personalize {
            Ok(key) => key
                .get_value::<u32, _>(name)
                .map(|v| json!(v))
                .unwrap_or_else(|e| json!(format!("unavailable: {e}"))),
            Err(e) => json!(format!("unavailable: {e}")),
        }
    };
    let gpu = match run_cmd(
        "powershell",
        &[
            "-NoProfile",
            "-Command",
            "Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion | ConvertTo-Json",
        ],
    ) {
        Ok(text) => serde_json::from_str(&text).unwrap_or_else(|_| json!(text.trim())),
        Err(e) => json!(format!("unavailable: {e}")),
    };
    json!({
        "apps_use_light_theme": read("AppsUseLightTheme"),
        "enable_transparency": read("EnableTransparency"),
        "gpu": gpu,
    })
}

#[cfg(not(windows))]
fn windows() -> Value {
    Value::Null
}
