#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]

mod app;
mod collect;
mod config;
mod crypto;
mod report;
mod send;
mod strings;
mod theme;

use chrono::Utc;
use eframe::egui;
use std::process::ExitCode;

const ICON: &[u8] = include_bytes!("../../changes/browser/branding/hilal/default256.png");

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        return run_gui();
    }
    attach_parent_console();
    match run_cli(&args) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("hilal-bug-reporter: {e}");
            ExitCode::FAILURE
        }
    }
}

/// A windowed Windows build has no console of its own; reuse the parent's for CLI output.
#[cfg(windows)]
fn attach_parent_console() {
    extern "system" {
        fn AttachConsole(process_id: u32) -> i32;
    }
    // SAFETY: plain Win32 call without pointers.
    unsafe {
        AttachConsole(u32::MAX);
    }
}

#[cfg(not(windows))]
fn attach_parent_console() {}

fn run_gui() -> ExitCode {
    let mut viewport = egui::ViewportBuilder::default()
        .with_inner_size([760.0, 680.0])
        .with_min_inner_size([560.0, 480.0])
        .with_title(strings::t(strings::Lang::detect(), strings::K::WindowTitle))
        .with_app_id("hilal-bug-reporter");
    if let Ok(icon) = eframe::icon_data::from_png_bytes(ICON) {
        viewport = viewport.with_icon(icon);
    }
    let options = eframe::NativeOptions {
        viewport,
        ..Default::default()
    };
    let title = strings::t(strings::Lang::detect(), strings::K::WindowTitle);
    match eframe::run_native(
        title,
        options,
        Box::new(|cc| Ok(Box::new(app::App::new(cc)))),
    ) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("hilal-bug-reporter: {e}");
            ExitCode::FAILURE
        }
    }
}

fn run_cli(args: &[String]) -> Result<(), String> {
    let mut collect_json = false;
    let mut make_report: Option<String> = None;
    let (mut title, mut note) = (String::new(), String::new());

    let mut it = args.iter();
    while let Some(arg) = it.next() {
        let mut value = |name: &str| it.next().cloned().ok_or(format!("{name} needs a value"));
        match arg.as_str() {
            "--version" | "-V" => {
                println!("hilal-bug-reporter {}", env!("CARGO_PKG_VERSION"));
                return Ok(());
            }
            "--collect-json" => collect_json = true,
            "--make-report" => make_report = Some(value("--make-report")?),
            "--title" => title = value("--title")?,
            "--note" => note = value("--note")?,
            "--help" | "-h" => {
                println!(
                    "Usage: hilal-bug-reporter [--collect-json | --make-report <out.zip> --title <t> --note <text> | --version]\n\
                     Without arguments the graphical reporter opens."
                );
                return Ok(());
            }
            other => return Err(format!("unknown argument: {other}")),
        }
    }

    let collected = collect::collect_all();
    if collect_json {
        let json = serde_json::to_string_pretty(&collect::to_json(&collected))
            .map_err(|e| e.to_string())?;
        println!("{json}");
    }
    if let Some(out) = make_report {
        let report = report::Report {
            user: report::UserInput {
                category: strings::t(strings::Lang::En, strings::K::CatOther).into(),
                title,
                what_happened: note,
                ..Default::default()
            },
            attachments: Vec::new(),
            sections: collected
                .sections
                .iter()
                .map(|s| (s.key.to_string(), s.data.clone()))
                .collect(),
            dump: None,
            locale: sys_locale::get_locale().unwrap_or_default(),
            created: Utc::now(),
            install: collected.install.clone(),
            os_line: collected.os_line.clone(),
        };
        std::fs::write(&out, report.to_zip()?).map_err(|e| format!("{out}: {e}"))?;
        println!("wrote {out}");
    }
    Ok(())
}
