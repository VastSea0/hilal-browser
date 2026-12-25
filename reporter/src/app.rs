//! The three-step reporting window.

use crate::collect::{self, Collected};
use crate::config::contacts;
use crate::report::{
    png_from_rgba, Attachment, Report, UserInput, MAX_FILES, MAX_TOTAL_BYTES, MAX_UPLOAD_BYTES,
};
use crate::send;
use crate::strings::{t, Lang, K};
use crate::theme::{self, card, chip, palette, pill, subtle, Kind};
use chrono::Utc;
use eframe::egui::{self, Align, Layout, RichText, ScrollArea, Sense, Stroke, TextEdit, Ui};
use std::path::{Path, PathBuf};
use std::sync::mpsc::{channel, Receiver, Sender};
use std::sync::Arc;

const FIELD_MARGIN: egui::Margin = egui::Margin::symmetric(10, 8);

const CATEGORIES: [K; 8] = [
    K::CatCrash,
    K::CatStart,
    K::CatLooks,
    K::CatTabs,
    K::CatSite,
    K::CatSlow,
    K::CatUpdate,
    K::CatOther,
];
const FREQUENCIES: [K; 3] = [K::FreqEvery, K::FreqSometimes, K::FreqOnce];
const PREVIEW_LIMIT: usize = 30_000;

#[derive(Clone, Copy, PartialEq)]
enum Step {
    Describe,
    Attach,
    Review,
}

enum Upload {
    Idle,
    Sending,
    Done(String),
    Failed(String),
}

enum Notice {
    Info(String),
    Error(String),
}

#[derive(Clone, Copy)]
enum Channel {
    Email,
    Discord,
    X,
    Reddit,
    Github,
}

struct SectionState {
    key: &'static str,
    included: bool,
    open: bool,
    preview: String,
}

pub struct App {
    lang: Lang,
    step: Step,

    category: Option<usize>,
    title: String,
    what: String,
    steps: String,
    frequency: Option<usize>,
    contact: String,

    attachments: Vec<Attachment>,
    pending_adds: usize,
    attach_tx: Sender<Result<Attachment, String>>,
    attach_rx: Receiver<Result<Attachment, String>>,
    attach_error: Option<String>,

    diag_rx: Option<Receiver<Collected>>,
    diag: Option<Collected>,
    sections: Vec<SectionState>,
    include_dump: bool,

    saved: Option<PathBuf>,
    notice: Option<Notice>,
    upload: Upload,
    upload_rx: Option<Receiver<Result<String, String>>>,
    clipboard: Option<arboard::Clipboard>,
}

impl App {
    pub fn new(cc: &eframe::CreationContext<'_>) -> App {
        egui_extras::install_image_loaders(&cc.egui_ctx);
        theme::install(&cc.egui_ctx);

        let (diag_tx, diag_rx) = channel();
        let ctx = cc.egui_ctx.clone();
        std::thread::spawn(move || {
            let _ = diag_tx.send(collect::collect_all());
            ctx.request_repaint();
        });

        let (attach_tx, attach_rx) = channel();
        let mut app = App {
            lang: Lang::detect(),
            step: Step::Describe,
            category: None,
            title: String::new(),
            what: String::new(),
            steps: String::new(),
            frequency: None,
            contact: String::new(),
            attachments: Vec::new(),
            pending_adds: 0,
            attach_tx,
            attach_rx,
            attach_error: None,
            diag_rx: Some(diag_rx),
            diag: None,
            sections: Vec::new(),
            include_dump: false,
            saved: None,
            notice: None,
            upload: Upload::Idle,
            upload_rx: None,
            clipboard: None,
        };
        // For screenshots of the later steps: HILAL_REPORTER_DEMO=attach or
        // review opens that step with a sample report filled in.
        if let Ok(step) = std::env::var("HILAL_REPORTER_DEMO") {
            app.category = Some(1);
            app.title = "Tabs are gone after a restart".into();
            app.what = "I closed Hilal with three workspaces open. After starting it again only the default workspace was left.".into();
            app.step = if step == "attach" {
                Step::Attach
            } else {
                Step::Review
            };
        }
        app
    }

    fn tr(&self, key: K) -> &'static str {
        t(self.lang, key)
    }

    // ----- background results -------------------------------------------------

    fn poll(&mut self) {
        if let Some(rx) = &self.diag_rx {
            if let Ok(collected) = rx.try_recv() {
                self.sections = collected
                    .sections
                    .iter()
                    .map(|s| {
                        let mut preview = serde_json::to_string_pretty(&s.data).unwrap_or_default();
                        if preview.len() > PREVIEW_LIMIT {
                            let cut = (0..=PREVIEW_LIMIT)
                                .rev()
                                .find(|i| preview.is_char_boundary(*i))
                                .unwrap_or(0);
                            preview.truncate(cut);
                            preview.push_str("\n... (preview truncated)");
                        }
                        SectionState {
                            key: s.key,
                            included: true,
                            open: false,
                            preview,
                        }
                    })
                    .collect();
                self.diag = Some(collected);
                self.diag_rx = None;
            }
        }
        while let Ok(result) = self.attach_rx.try_recv() {
            self.pending_adds = self.pending_adds.saturating_sub(1);
            match result {
                Ok(att) => {
                    let total: usize = self.attachments.iter().map(Attachment::size).sum();
                    if self.attachments.len() >= MAX_FILES {
                        self.attach_error = Some(self.tr(K::TooManyFiles).into());
                    } else if total + att.size() > MAX_TOTAL_BYTES {
                        self.attach_error = Some(self.tr(K::TooBig).into());
                    } else {
                        self.attachments.push(att);
                        self.saved = None;
                    }
                }
                Err(e) => self.attach_error = Some(e),
            }
        }
        if let Some(rx) = &self.upload_rx {
            if let Ok(result) = rx.try_recv() {
                self.upload = match result {
                    Ok(id) => Upload::Done(id),
                    Err(e) => Upload::Failed(e),
                };
                self.upload_rx = None;
            }
        }
    }

    fn busy(&self) -> bool {
        self.diag_rx.is_some() || self.pending_adds > 0 || self.upload_rx.is_some()
    }

    // ----- attachments --------------------------------------------------------

    fn add_paths(&mut self, ctx: &egui::Context, paths: Vec<PathBuf>) {
        self.attach_error = None;
        for path in paths {
            if self.attachments.len() + self.pending_adds >= MAX_FILES {
                self.attach_error = Some(self.tr(K::TooManyFiles).into());
                break;
            }
            self.pending_adds += 1;
            let (tx, ctx) = (self.attach_tx.clone(), ctx.clone());
            std::thread::spawn(move || {
                let _ = tx.send(Attachment::from_path(&path));
                ctx.request_repaint();
            });
        }
    }

    fn paste_image(&mut self, ctx: &egui::Context) {
        self.attach_error = None;
        let image = arboard::Clipboard::new().and_then(|mut c| c.get_image());
        let Ok(image) = image else {
            self.attach_error = Some(self.tr(K::ClipboardNoImage).into());
            return;
        };
        if self.attachments.len() + self.pending_adds >= MAX_FILES {
            self.attach_error = Some(self.tr(K::TooManyFiles).into());
            return;
        }
        self.pending_adds += 1;
        let (tx, ctx) = (self.attach_tx.clone(), ctx.clone());
        let (w, h, bytes) = (image.width, image.height, image.bytes.into_owned());
        std::thread::spawn(move || {
            let name = format!("screenshot-{}.png", chrono::Local::now().format("%H%M%S"));
            let result = png_from_rgba(w, h, bytes).map(|png| Attachment::from_bytes(name, png));
            let _ = tx.send(result);
            ctx.request_repaint();
        });
    }

    // ----- report assembly ----------------------------------------------------

    fn report(&self) -> Option<Report> {
        let diag = self.diag.as_ref()?;
        let category = self.category.map_or(K::CatOther, |i| CATEGORIES[i]);
        let frequency = self
            .frequency
            .map(|i| t(Lang::En, FREQUENCIES[i]).to_string())
            .unwrap_or_default();
        let sections = diag
            .sections
            .iter()
            .zip(&self.sections)
            .filter(|(_, state)| state.included)
            .map(|(s, _)| (s.key.to_string(), s.data.clone()))
            .collect();
        Some(Report {
            user: UserInput {
                category: t(Lang::En, category).to_string(),
                title: self.title.trim().to_string(),
                what_happened: self.what.trim().to_string(),
                steps: self.steps.trim().to_string(),
                frequency,
                contact: self.contact.trim().to_string(),
            },
            attachments: self.attachments.clone(),
            sections,
            dump: diag.newest_dump.clone().filter(|_| self.include_dump),
            locale: sys_locale::get_locale().unwrap_or_default(),
            created: Utc::now(),
            install: diag.install.clone(),
            os_line: diag.os_line.clone(),
        })
    }

    /// About how large the zip file gets.
    fn estimated_size(&self) -> usize {
        let attachments: usize = self.attachments.iter().map(Attachment::size).sum();
        let dump = (self.diag.as_ref())
            .and_then(|diag| diag.newest_dump.as_ref())
            .filter(|_| self.include_dump)
            .and_then(|dump| std::fs::metadata(dump).ok())
            .map_or(0, |file| file.len() as usize);
        attachments + dump + 40 * 1024
    }

    fn file_name() -> String {
        format!(
            "hilal-bug-report-{}.zip",
            chrono::Local::now().format("%Y%m%d-%H%M%S")
        )
    }

    fn downloads_dir() -> PathBuf {
        dirs::download_dir()
            .or_else(dirs::home_dir)
            .unwrap_or_else(|| PathBuf::from("."))
    }

    fn write_zip(&mut self, report: &Report, path: &Path) -> bool {
        let result = report
            .to_zip()
            .and_then(|zip| std::fs::write(path, zip).map_err(|e| e.to_string()));
        match result {
            Ok(()) => {
                self.saved = Some(path.to_path_buf());
                true
            }
            Err(e) => {
                self.notice = Some(Notice::Error(format!("{} {e}", self.tr(K::SaveFailed))));
                false
            }
        }
    }

    fn save_with_dialog(&mut self) {
        let Some(report) = self.report() else { return };
        let picked = rfd::FileDialog::new()
            .set_directory(Self::downloads_dir())
            .set_file_name(Self::file_name())
            .add_filter("zip", &["zip"])
            .save_file();
        if let Some(path) = picked {
            self.notice = None;
            self.write_zip(&report, &path);
        }
    }

    /// Saves to Downloads when nothing was saved yet, then reveals the file.
    fn ensure_saved(&mut self, report: &Report) -> Option<PathBuf> {
        if self.saved.as_ref().is_none_or(|p| !p.exists()) {
            let path = Self::downloads_dir().join(Self::file_name());
            if !self.write_zip(report, &path) {
                return None;
            }
        }
        let path = self.saved.clone()?;
        let _ = opener::reveal(&path);
        Some(path)
    }

    fn copy_text(&mut self, text: &str) {
        if self.clipboard.is_none() {
            self.clipboard = arboard::Clipboard::new().ok();
        }
        if let Some(c) = &mut self.clipboard {
            let _ = c.set_text(text.to_string());
        }
    }

    fn start_upload(&mut self, ctx: &egui::Context) {
        let Some(report) = self.report() else { return };
        let (tx, rx) = channel();
        let ctx = ctx.clone();
        self.upload = Upload::Sending;
        self.upload_rx = Some(rx);
        std::thread::spawn(move || {
            let _ = tx.send(report.to_zip().and_then(|zip| send::upload(&zip)));
            ctx.request_repaint();
        });
    }

    fn share(&mut self, channel: Channel) {
        let Some(report) = self.report() else { return };
        let Some(path) = self.ensure_saved(&report) else {
            return;
        };
        let summary = report.summary();
        let user = &report.user;
        // Only the file name: the folder would show the user's account name.
        let file_name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        let attach_line = format!("I am attaching the full report, {file_name}, to this message.");

        let (url, copy) = match channel {
            Channel::Email => (
                send::mailto_url(
                    &format!("Hilal bug report: {}", user.title),
                    &format!("{summary}\n\n{attach_line}\n"),
                ),
                false,
            ),
            Channel::Discord => (contacts().discord.clone(), true),
            Channel::X => (send::x_url(&user.title), true),
            Channel::Reddit => (send::reddit_url(&user.title, &summary), true),
            Channel::Github => (
                send::github_url(
                    &user.title,
                    report.install.as_ref().map_or("", |it| &it.version),
                    &report.os_line,
                    &format!("{summary}\n{}", report.diagnostics_markdown()),
                ),
                true,
            ),
        };
        let mut message = format!("{} {}", self.tr(K::SavedTo), path.display());
        if copy {
            self.copy_text(&summary);
            message.push('\n');
            message.push_str(self.tr(K::SummaryCopied));
        }
        message.push('\n');
        message.push_str(self.tr(K::AttachSavedFile));
        self.notice = Some(match opener::open(&url) {
            Ok(()) => Notice::Info(message),
            Err(e) => Notice::Error(format!("{} {e}", self.tr(K::OpenFailed))),
        });
    }

    // ----- layout -------------------------------------------------------------

    fn can_continue(&self) -> bool {
        !self.title.trim().is_empty() && !self.what.trim().is_empty()
    }

    fn stepper(&self, ui: &mut Ui) {
        let p = palette(ui);
        let labels = [K::StepDescribe, K::StepAttach, K::StepReview];
        let current = match self.step {
            Step::Describe => 0,
            Step::Attach => 1,
            Step::Review => 2,
        };
        ui.horizontal(|ui| {
            for (i, key) in labels.iter().enumerate() {
                let active = i <= current;
                let (rect, _) = ui.allocate_exact_size(egui::vec2(28.0, 28.0), Sense::hover());
                let (fill, fg) = if active {
                    (p.accent, p.on_accent)
                } else {
                    (p.card, p.subtle)
                };
                ui.painter().circle(
                    rect.center(),
                    14.0,
                    fill,
                    Stroke::new(1.0, if active { p.accent } else { p.border }),
                );
                ui.painter().text(
                    rect.center(),
                    egui::Align2::CENTER_CENTER,
                    (i + 1).to_string(),
                    egui::FontId::proportional(14.0),
                    fg,
                );
                let label = RichText::new(self.tr(*key));
                ui.label(if i == current {
                    label.strong()
                } else {
                    label.color(p.subtle)
                });
                if i < labels.len() - 1 {
                    let (line, _) = ui.allocate_exact_size(egui::vec2(36.0, 2.0), Sense::hover());
                    let color = if i < current { p.accent } else { p.border };
                    ui.painter().rect_filled(line, 1.0, color);
                }
            }
        });
    }

    fn nav(&mut self, ui: &mut Ui) {
        ui.horizontal(|ui| {
            if self.step != Step::Describe
                && pill(ui, self.tr(K::Back), Kind::Outline, true).clicked()
            {
                self.step = if self.step == Step::Review {
                    Step::Attach
                } else {
                    Step::Describe
                };
            }
            ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                if self.step == Step::Review {
                    return;
                }
                let ok = self.step != Step::Describe || self.can_continue();
                if pill(ui, self.tr(K::Next), Kind::Primary, ok).clicked() {
                    self.step = if self.step == Step::Describe {
                        Step::Attach
                    } else {
                        Step::Review
                    };
                    if self.step == Step::Review {
                        self.saved = None;
                        if !matches!(self.upload, Upload::Sending) {
                            self.upload = Upload::Idle;
                        }
                    }
                }
                if !ok {
                    ui.label(subtle(ui, self.tr(K::NeedTitleAndWhat)));
                }
            });
        });
    }

    fn describe(&mut self, ui: &mut Ui) {
        ui.label(subtle(ui, self.tr(K::Intro)));
        card(ui, |ui| {
            ui.label(RichText::new(self.tr(K::CategoryLabel)).strong());
            ui.horizontal_wrapped(|ui| {
                for (i, key) in CATEGORIES.iter().enumerate() {
                    if chip(ui, t(self.lang, *key), self.category == Some(i)) {
                        self.category = Some(i);
                    }
                }
            });
        });
        card(ui, |ui| {
            let lang = self.lang;
            labelled(ui, t(lang, K::TitleLabel), Some(t(lang, K::Required)));
            ui.add(
                TextEdit::singleline(&mut self.title)
                    .margin(FIELD_MARGIN)
                    .hint_text(t(lang, K::TitleHint))
                    .desired_width(f32::INFINITY),
            );
            labelled(ui, t(lang, K::WhatLabel), Some(t(lang, K::Required)));
            ui.add(
                TextEdit::multiline(&mut self.what)
                    .margin(FIELD_MARGIN)
                    .hint_text(t(lang, K::WhatHint))
                    .desired_rows(5)
                    .desired_width(f32::INFINITY),
            );
            labelled(ui, t(lang, K::StepsLabel), Some(t(lang, K::Optional)));
            ui.add(
                TextEdit::multiline(&mut self.steps)
                    .margin(FIELD_MARGIN)
                    .hint_text(t(lang, K::StepsHint))
                    .desired_rows(3)
                    .desired_width(f32::INFINITY),
            );
        });
        card(ui, |ui| {
            ui.label(RichText::new(self.tr(K::FreqLabel)).strong());
            ui.horizontal_wrapped(|ui| {
                for (i, key) in FREQUENCIES.iter().enumerate() {
                    if chip(ui, t(self.lang, *key), self.frequency == Some(i)) {
                        self.frequency = Some(i);
                    }
                }
            });
            labelled(ui, self.tr(K::ContactLabel), Some(self.tr(K::Optional)));
            ui.add(
                TextEdit::singleline(&mut self.contact)
                    .margin(FIELD_MARGIN)
                    .desired_width(f32::INFINITY),
            );
        });
    }

    fn attach(&mut self, ui: &mut Ui) {
        let ctx = ui.ctx().clone();
        ui.label(subtle(ui, self.tr(K::AttachIntro)));
        let hovering = ctx.input(|i| !i.raw.hovered_files.is_empty());
        let p = palette(ui);
        egui::Frame::new()
            .fill(if hovering { p.tonal } else { p.card })
            .stroke(Stroke::new(
                if hovering { 2.0 } else { 1.0 },
                if hovering { p.accent } else { p.border },
            ))
            .corner_radius(12)
            .inner_margin(16)
            .show(ui, |ui| {
                ui.set_width(ui.available_width());
                ui.horizontal_wrapped(|ui| {
                    if pill(ui, self.tr(K::AddFiles), Kind::Primary, true).clicked() {
                        if let Some(paths) = rfd::FileDialog::new().pick_files() {
                            self.add_paths(&ctx, paths);
                        }
                    }
                    if pill(ui, self.tr(K::PasteImage), Kind::Tonal, true).clicked() {
                        self.paste_image(&ctx);
                    }
                });
                ui.label(subtle(ui, self.tr(K::DropHint)));
                let hint = if cfg!(windows) {
                    K::ShotHintWindows
                } else if cfg!(target_os = "macos") {
                    K::ShotHintMac
                } else {
                    K::ShotHintLinux
                };
                ui.label(subtle(ui, self.tr(hint)));
                ui.label(subtle(ui, self.tr(K::Limits)).small());
            });
        if let Some(e) = &self.attach_error {
            ui.colored_label(p.error, e);
        }
        if self.pending_adds > 0 {
            ui.spinner();
        }
        if self.attachments.is_empty() && self.pending_adds == 0 {
            ui.label(subtle(ui, self.tr(K::NoAttachments)));
        }
        let mut remove = None;
        for (i, att) in self.attachments.iter().enumerate() {
            card(ui, |ui| {
                ui.horizontal(|ui| {
                    if let Some(thumb) = &att.thumb {
                        let uri = format!("bytes://thumb-{:p}.png", Arc::as_ptr(thumb));
                        ui.add(
                            egui::Image::from_bytes(uri, thumb.to_vec())
                                .fit_to_exact_size(egui::vec2(56.0, 56.0))
                                .corner_radius(8),
                        );
                    }
                    ui.vertical(|ui| {
                        ui.label(RichText::new(&att.name).strong());
                        ui.label(subtle(ui, &format_size(att.size())));
                    });
                    ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                        if pill(ui, self.tr(K::Remove), Kind::Outline, true).clicked() {
                            remove = Some(i);
                        }
                    });
                });
            });
        }
        if let Some(i) = remove {
            self.attachments.remove(i);
            self.attach_error = None;
        }
    }

    fn review(&mut self, ui: &mut Ui) {
        if self.diag.is_none() {
            ui.horizontal(|ui| {
                ui.spinner();
                ui.label(self.tr(K::Collecting));
            });
            return;
        }
        ui.label(RichText::new(self.tr(K::DiagHeading)).heading());
        ui.label(subtle(ui, self.tr(K::DiagIntro)));
        let lang = self.lang;
        let mut changed = false;
        // One card with a row per section keeps the send options in view.
        card(ui, |ui| {
            for (i, state) in self.sections.iter_mut().enumerate() {
                let title = match state.key {
                    "system" => K::SecSystem,
                    "installs" => K::SecInstalls,
                    "profiles" => K::SecProfiles,
                    _ => K::SecCrashes,
                };
                if i > 0 {
                    ui.separator();
                }
                ui.horizontal(|ui| {
                    changed |= ui
                        .checkbox(&mut state.included, RichText::new(t(lang, title)).strong())
                        .changed();
                    ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                        let label = t(
                            lang,
                            if state.open {
                                K::HideDetails
                            } else {
                                K::ShowDetails
                            },
                        );
                        if ui.link(label).clicked() {
                            state.open = !state.open;
                        }
                    });
                });
                if state.open {
                    ScrollArea::vertical()
                        .id_salt(state.key)
                        .max_height(220.0)
                        .show(ui, |ui| {
                            let mut text: &str = &state.preview;
                            ui.add(
                                TextEdit::multiline(&mut text)
                                    .margin(FIELD_MARGIN)
                                    .font(egui::TextStyle::Monospace)
                                    .desired_width(f32::INFINITY),
                            );
                        });
                }
            }
        });
        if let Some(dump) = self.diag.as_ref().and_then(|d| d.newest_dump.clone()) {
            card(ui, |ui| {
                let label = t(lang, K::IncludeDump);
                changed |= ui.checkbox(&mut self.include_dump, label).changed();
                let size = std::fs::metadata(&dump)
                    .map(|m| m.len() as usize)
                    .unwrap_or(0);
                ui.label(subtle(
                    ui,
                    &format!("{} ({})", dump.display(), format_size(size)),
                ));
                ui.label(subtle(ui, self.tr(K::DumpNote)).small());
            });
        }
        if changed {
            self.saved = None;
        }
        ui.label(subtle(ui, self.tr(K::Privacy)));
        ui.add_space(6.0);
        ui.label(RichText::new(self.tr(K::SendHeading)).heading());
        self.send_options(ui);
    }

    fn send_options(&mut self, ui: &mut Ui) {
        let ctx = ui.ctx().clone();
        let p = palette(ui);
        let too_large = self.estimated_size() > MAX_UPLOAD_BYTES;

        card(ui, |ui| {
            let sending = matches!(self.upload, Upload::Sending);
            let can_upload = !too_large && !sending && !matches!(self.upload, Upload::Done(_));
            if pill(ui, self.tr(K::SendTeam), Kind::Primary, can_upload).clicked() {
                self.start_upload(&ctx);
            }
            ui.label(subtle(ui, self.tr(K::SendTeamHint)));
            if too_large {
                ui.colored_label(p.error, self.tr(K::TooLargeUpload));
            }
            match &self.upload {
                Upload::Sending => {
                    ui.horizontal(|ui| {
                        ui.spinner();
                        ui.label(self.tr(K::Sending));
                    });
                }
                Upload::Done(id) => {
                    let id = id.clone();
                    ui.horizontal(|ui| {
                        ui.label(self.tr(K::SentOk));
                        ui.label(RichText::new(&id).monospace().strong());
                        if pill(ui, self.tr(K::CopyId), Kind::Tonal, true).clicked() {
                            self.copy_text(&id);
                        }
                    });
                }
                Upload::Failed(e) => {
                    ui.colored_label(p.error, format!("{} {e}", self.tr(K::UploadFailed)));
                    ui.label(subtle(ui, self.tr(K::UseFileInstead)));
                }
                Upload::Idle => {}
            }
        });

        ui.label(RichText::new(self.tr(K::OtherWays)).strong());
        card(ui, |ui| {
            ui.horizontal(|ui| {
                if pill(ui, self.tr(K::SaveFile), Kind::Tonal, true).clicked() {
                    self.save_with_dialog();
                }
                if let Some(path) = self.saved.clone() {
                    if pill(ui, self.tr(K::ShowInFolder), Kind::Outline, true).clicked() {
                        let _ = opener::reveal(&path);
                    }
                }
            });
            if let Some(path) = &self.saved {
                ui.label(subtle(
                    ui,
                    &format!("{} {}", self.tr(K::SavedTo), path.display()),
                ));
            }
            ui.horizontal_wrapped(|ui| {
                let channels = [
                    (K::Email, Channel::Email),
                    (K::Discord, Channel::Discord),
                    (K::XPost, Channel::X),
                    (K::Reddit, Channel::Reddit),
                    (K::GithubIssue, Channel::Github),
                ];
                for (label, channel) in channels {
                    if pill(ui, self.tr(label), Kind::Outline, true).clicked() {
                        self.share(channel);
                    }
                }
            });
            match &self.notice {
                Some(Notice::Info(m)) => {
                    ui.label(subtle(ui, m));
                }
                Some(Notice::Error(m)) => {
                    ui.colored_label(p.error, m);
                }
                None => {}
            }
        });
    }
}

impl eframe::App for App {
    fn ui(&mut self, ui: &mut Ui, _frame: &mut eframe::Frame) {
        let ctx = ui.ctx().clone();
        self.poll();
        let dropped: Vec<PathBuf> = ctx.input(|i| {
            i.raw
                .dropped_files
                .iter()
                .filter_map(|f| f.path.clone())
                .collect()
        });
        if !dropped.is_empty() {
            self.add_paths(&ctx, dropped);
        }
        if self.busy() {
            ctx.request_repaint_after(std::time::Duration::from_millis(100));
        }

        let bg = palette(ui).bg;
        egui::Panel::bottom("nav")
            .frame(
                egui::Frame::new()
                    .fill(bg)
                    .inner_margin(egui::Margin::symmetric(24, 14)),
            )
            .show(ui, |ui| self.nav(ui));
        egui::CentralPanel::default()
            .frame(
                egui::Frame::new()
                    .fill(bg)
                    .inner_margin(egui::Margin::symmetric(24, 18)),
            )
            .show(ui, |ui| {
                ui.horizontal(|ui| {
                    ui.label(RichText::new(self.tr(K::WindowTitle)).heading());
                    ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                        let (other, label) = match self.lang {
                            Lang::Tr => (Lang::En, "English"),
                            Lang::En => (Lang::Tr, "Türkçe"),
                        };
                        if chip(ui, label, false) {
                            self.lang = other;
                            ui.ctx().send_viewport_cmd(egui::ViewportCommand::Title(
                                self.tr(K::WindowTitle).into(),
                            ));
                        }
                    });
                });
                self.stepper(ui);
                let page = match self.step {
                    Step::Describe => "describe",
                    Step::Attach => "attach",
                    Step::Review => "review",
                };
                // Each step keeps its own scroll position and starts at the top.
                ScrollArea::vertical()
                    .id_salt(page)
                    .auto_shrink([false, false])
                    .show(ui, |ui| {
                        // Room for the scroll bar next to the cards.
                        ui.set_max_width(ui.available_width() - 14.0);
                        match self.step {
                            Step::Describe => self.describe(ui),
                            Step::Attach => self.attach(ui),
                            Step::Review => self.review(ui),
                        }
                    });
            });
    }
}

fn labelled(ui: &mut Ui, label: &str, tag: Option<&str>) {
    ui.horizontal(|ui| {
        ui.label(RichText::new(label).strong());
        if let Some(tag) = tag {
            ui.label(subtle(ui, &format!("({tag})")).small());
        }
    });
}

fn format_size(bytes: usize) -> String {
    if bytes >= 1024 * 1024 {
        format!("{:.1} MB", bytes as f64 / (1024.0 * 1024.0))
    } else {
        format!("{} KB", bytes.div_ceil(1024))
    }
}
