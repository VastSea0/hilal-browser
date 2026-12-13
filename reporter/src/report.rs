//! Report bundle: attachments, the zip file and the share summary.

use crate::collect::InstallBrief;
use chrono::{DateTime, SecondsFormat, Utc};
use image::{imageops::FilterType, DynamicImage, ImageFormat};
use serde::Serialize;
use serde_json::{json, Value};
use std::io::{Cursor, Write};
use std::path::Path;
use std::sync::Arc;
use zip::{write::SimpleFileOptions, CompressionMethod, ZipWriter};

pub const MAX_FILES: usize = 10;
pub const MAX_TOTAL_BYTES: usize = 25 * 1024 * 1024;
pub const MAX_UPLOAD_BYTES: usize = 4 * 1024 * 1024;
const MAX_IMAGE_SIDE: u32 = 2560;
const MAX_IMAGE_BYTES: usize = 1_500_000;
const THUMB_SIDE: u32 = 120;

#[derive(Clone, Debug, Default, Serialize)]
pub struct UserInput {
    pub category: String,
    pub title: String,
    pub what_happened: String,
    pub steps: String,
    pub frequency: String,
    pub contact: String,
}

#[derive(Clone)]
pub struct Attachment {
    pub name: String,
    pub mime: String,
    pub data: Arc<Vec<u8>>,
    /// Small PNG for the attachment list, images only.
    pub thumb: Option<Arc<[u8]>>,
}

impl Attachment {
    pub fn from_path(path: &Path) -> Result<Attachment, String> {
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .ok_or("not a file")?;
        let data = std::fs::read(path).map_err(|e| format!("{name}: {e}"))?;
        Ok(Attachment::from_bytes(name, data))
    }

    pub fn from_bytes(name: String, data: Vec<u8>) -> Attachment {
        let name = sanitize_name(&name);
        let guessed = image::guess_format(&data).ok();
        let is_raster = matches!(guessed, Some(ImageFormat::Png | ImageFormat::Jpeg));
        let decoded = is_raster
            .then(|| image::load_from_memory(&data).ok())
            .flatten();
        let Some(img) = decoded else {
            return Attachment {
                mime: mime_for(&name),
                name,
                data: Arc::new(data),
                thumb: None,
            };
        };

        let thumb = encode(&img.thumbnail(THUMB_SIDE, THUMB_SIDE), ImageFormat::Png)
            .ok()
            .map(Arc::from);
        let oversized = img.width() > MAX_IMAGE_SIDE || img.height() > MAX_IMAGE_SIDE;
        if !oversized && data.len() <= MAX_IMAGE_BYTES {
            return Attachment {
                mime: mime_for(&name),
                name,
                data: Arc::new(data),
                thumb,
            };
        }
        let img = if oversized {
            img.resize(MAX_IMAGE_SIDE, MAX_IMAGE_SIDE, FilterType::Lanczos3)
        } else {
            img
        };
        match encode_jpeg(&img) {
            Ok(jpeg) if jpeg.len() < data.len() || oversized => Attachment {
                name: with_extension(&name, "jpg"),
                mime: "image/jpeg".into(),
                data: Arc::new(jpeg),
                thumb,
            },
            _ => Attachment {
                mime: mime_for(&name),
                name,
                data: Arc::new(data),
                thumb,
            },
        }
    }

    pub fn size(&self) -> usize {
        self.data.len()
    }
}

fn encode(img: &DynamicImage, format: ImageFormat) -> Result<Vec<u8>, String> {
    let mut buf = Cursor::new(Vec::new());
    img.write_to(&mut buf, format).map_err(|e| e.to_string())?;
    Ok(buf.into_inner())
}

fn encode_jpeg(img: &DynamicImage) -> Result<Vec<u8>, String> {
    let rgb = DynamicImage::ImageRgb8(img.to_rgb8());
    let mut buf = Vec::new();
    image::codecs::jpeg::JpegEncoder::new_with_quality(&mut buf, 85)
        .encode_image(&rgb)
        .map_err(|e| e.to_string())?;
    Ok(buf)
}

pub fn png_from_rgba(width: usize, height: usize, rgba: Vec<u8>) -> Result<Vec<u8>, String> {
    let img = image::RgbaImage::from_raw(width as u32, height as u32, rgba)
        .ok_or("invalid clipboard image")?;
    encode(&DynamicImage::ImageRgba8(img), ImageFormat::Png)
}

fn with_extension(name: &str, ext: &str) -> String {
    match name.rsplit_once('.') {
        Some((stem, _)) => format!("{stem}.{ext}"),
        None => format!("{name}.{ext}"),
    }
}

fn sanitize_name(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| {
            if c.is_control() || "/\\:*?\"<>|".contains(c) {
                '_'
            } else {
                c
            }
        })
        .collect();
    let cleaned = cleaned.trim().trim_start_matches('.').to_string();
    if cleaned.is_empty() {
        "file".into()
    } else {
        cleaned
    }
}

fn mime_for(name: &str) -> String {
    let ext = name.rsplit('.').next().unwrap_or("").to_lowercase();
    match ext.as_str() {
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "txt" | "log" => "text/plain",
        "json" => "application/json",
        "pdf" => "application/pdf",
        "zip" => "application/zip",
        "mp4" => "video/mp4",
        _ => "application/octet-stream",
    }
    .into()
}

/// Makes names unique inside the bundle.
fn unique_names(attachments: &[Attachment]) -> Vec<String> {
    let mut used: Vec<String> = Vec::new();
    for a in attachments {
        let mut name = a.name.clone();
        let mut n = 2;
        while used.contains(&name) {
            name = match a.name.rsplit_once('.') {
                Some((stem, ext)) => format!("{stem}-{n}.{ext}"),
                None => format!("{}-{n}", a.name),
            };
            n += 1;
        }
        used.push(name);
    }
    used
}

pub struct Report {
    pub user: UserInput,
    pub attachments: Vec<Attachment>,
    pub sections: Vec<(String, Value)>,
    pub dump: Option<std::path::PathBuf>,
    pub locale: String,
    pub created: DateTime<Utc>,
    pub install: Option<InstallBrief>,
    pub os_line: String,
}

impl Report {
    pub fn created_iso(&self) -> String {
        self.created.to_rfc3339_opts(SecondsFormat::Secs, true)
    }

    /// Short text used for email, chat and issue links.
    pub fn summary(&self) -> String {
        let hilal = match &self.install {
            Some(i) => format!("Hilal {} ({})", i.version, i.kind),
            None => "Hilal: no install found".to_string(),
        };
        let what: String = self.user.what_happened.trim().chars().take(500).collect();
        format!(
            "Hilal bug report {}\nCategory: {}\n{}\nOS: {}\n\n{}\n\n{}",
            self.created_iso(),
            self.user.category,
            hilal,
            self.os_line,
            self.user.title.trim(),
            what
        )
    }

    pub fn to_zip(&self) -> Result<Vec<u8>, String> {
        let names = unique_names(&self.attachments);
        let text_opts =
            SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);
        let raw_opts = SimpleFileOptions::default().compression_method(CompressionMethod::Stored);
        let err = |e: &dyn std::fmt::Display| e.to_string();

        let attachment_meta: Vec<Value> = self
            .attachments
            .iter()
            .zip(&names)
            .map(|(a, n)| json!({ "name": n, "size": a.size(), "mime": a.mime }))
            .collect();
        let diagnostics: serde_json::Map<String, Value> = self.sections.iter().cloned().collect();
        let report_json = json!({
            "schema_version": 1,
            "created": self.created_iso(),
            "reporter_version": env!("CARGO_PKG_VERSION"),
            "locale": self.locale,
            "user": self.user,
            "attachments": attachment_meta,
            "diagnostics": diagnostics,
        });

        let mut zip = ZipWriter::new(Cursor::new(Vec::new()));
        let add = |zip: &mut ZipWriter<Cursor<Vec<u8>>>,
                   name: &str,
                   data: &[u8],
                   opts: SimpleFileOptions|
         -> Result<(), String> {
            zip.start_file(name, opts).map_err(|e| err(&e))?;
            zip.write_all(data).map_err(|e| err(&e))
        };
        add(
            &mut zip,
            "report.json",
            &serde_json::to_vec_pretty(&report_json).map_err(|e| err(&e))?,
            text_opts,
        )?;
        add(&mut zip, "report.md", self.markdown().as_bytes(), text_opts)?;
        add(&mut zip, "README.txt", README.as_bytes(), text_opts)?;
        for (a, name) in self.attachments.iter().zip(&names) {
            add(&mut zip, &format!("attachments/{name}"), &a.data, raw_opts)?;
        }
        if let Some(dump) = &self.dump {
            let data = std::fs::read(dump).map_err(|e| format!("crash dump: {e}"))?;
            let name = dump.file_name().map(|n| n.to_string_lossy().into_owned());
            add(
                &mut zip,
                &format!("crash/{}", name.unwrap_or_else(|| "crash.dmp".into())),
                &data,
                raw_opts,
            )?;
        }
        Ok(zip.finish().map_err(|e| err(&e))?.into_inner())
    }

    /// Estimated bundle size before zipping, for the upload limit hint.
    pub fn estimated_size(&self) -> usize {
        let attachments: usize = self.attachments.iter().map(Attachment::size).sum();
        let dump = self
            .dump
            .as_ref()
            .and_then(|d| std::fs::metadata(d).ok())
            .map_or(0, |m| m.len() as usize);
        attachments + dump + 40 * 1024
    }

    pub fn markdown(&self) -> String {
        let mut md = format!(
            "# {}\n\n{}\n\n- Category: {}\n- Frequency: {}\n- Contact: {}\n- Created: {}\n- Reporter: {}\n\n## What happened\n\n{}\n\n## Steps to reproduce\n\n{}\n",
            self.user.title.trim(),
            self.summary().lines().next().unwrap_or(""),
            self.user.category,
            or_none(&self.user.frequency),
            or_none(&self.user.contact),
            self.created_iso(),
            env!("CARGO_PKG_VERSION"),
            self.user.what_happened.trim(),
            or_none(self.user.steps.trim()),
        );
        if !self.attachments.is_empty() {
            md.push_str("\n## Attachments\n\n");
            for (a, n) in self.attachments.iter().zip(unique_names(&self.attachments)) {
                md.push_str(&format!("- {} ({} bytes, {})\n", n, a.size(), a.mime));
            }
        }
        md.push_str(&self.diagnostics_markdown());
        md
    }

    pub fn diagnostics_markdown(&self) -> String {
        let mut md = String::new();
        for (name, data) in &self.sections {
            md.push_str(&format!("\n## Diagnostics: {name}\n\n"));
            render_value(&mut md, data, 0);
        }
        md
    }
}

fn or_none(s: &str) -> &str {
    if s.trim().is_empty() {
        "(none)"
    } else {
        s
    }
}

fn render_value(out: &mut String, value: &Value, depth: usize) {
    let pad = "  ".repeat(depth);
    match value {
        Value::Object(map) => {
            for (k, v) in map {
                match v {
                    Value::Object(_) | Value::Array(_) if !is_empty(v) => {
                        out.push_str(&format!("{pad}- {k}:\n"));
                        render_value(out, v, depth + 1);
                    }
                    _ => out.push_str(&format!("{pad}- {k}: {}\n", scalar(v))),
                }
            }
        }
        Value::Array(items) => {
            for (i, v) in items.iter().enumerate() {
                match v {
                    Value::Object(_) | Value::Array(_) if !is_empty(v) => {
                        out.push_str(&format!("{pad}- [{i}]\n"));
                        render_value(out, v, depth + 1);
                    }
                    _ => out.push_str(&format!("{pad}- {}\n", scalar(v))),
                }
            }
        }
        other => out.push_str(&format!("{pad}{}\n", scalar(other))),
    }
}

fn is_empty(v: &Value) -> bool {
    match v {
        Value::Object(m) => m.is_empty(),
        Value::Array(a) => a.is_empty(),
        _ => false,
    }
}

fn scalar(v: &Value) -> String {
    match v {
        Value::String(s) if s.contains('\n') => format!("{:?}", s),
        Value::String(s) => s.clone(),
        Value::Null => "null".into(),
        Value::Array(_) => "[]".into(),
        Value::Object(_) => "{}".into(),
        other => other.to_string(),
    }
}

const README: &str =
    "This is a Hilal bug report created by Hilal Bug Reporter. It contains report.md \
(readable summary), report.json (the same data for tools), your attachments, and diagnostics \
about your Hilal installation and system. It is a normal zip file: open it with any zip tool. \
Send it to the Hilal team only if you are happy with what it contains.\n\n\
Bu dosya, Hilal Hata Bildirici ile hazırlanmış bir Hilal hata raporudur. Okunabilir özet \
(report.md), aynı verilerin araçlar için hali (report.json), eklediğin dosyalar ve Hilal \
kurulumun ile sistemin hakkında tanılama bilgileri içindedir. Sıradan bir zip dosyasıdır, \
herhangi bir zip aracıyla açabilirsin. İçeriğinden memnunsan Hilal ekibine gönder.\n";

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Read;

    fn sample() -> Report {
        Report {
            user: UserInput {
                category: "Crash or freeze".into(),
                title: "It froze".into(),
                what_happened: "x".repeat(900),
                ..Default::default()
            },
            attachments: vec![
                Attachment::from_bytes("note.txt".into(), b"hi".to_vec()),
                Attachment::from_bytes("note.txt".into(), b"hi again".to_vec()),
            ],
            sections: vec![("system".into(), json!({"os": {"name": "Test"}}))],
            dump: None,
            locale: "en-US".into(),
            created: Utc::now(),
            install: Some(InstallBrief {
                version: "153.5.1".into(),
                kind: "AppImage".into(),
            }),
            os_line: "Test OS".into(),
        }
    }

    #[test]
    fn zip_has_expected_entries() {
        let bytes = sample().to_zip().unwrap();
        let mut zip = zip::ZipArchive::new(Cursor::new(bytes)).unwrap();
        let mut names: Vec<String> = zip.file_names().flatten().map(|n| n.to_string()).collect();
        names.sort();
        assert_eq!(
            names,
            [
                "README.txt",
                "attachments/note-2.txt",
                "attachments/note.txt",
                "report.json",
                "report.md"
            ]
        );
        let mut json = String::new();
        zip.by_name("report.json")
            .unwrap()
            .read_to_string(&mut json)
            .unwrap();
        let v: Value = serde_json::from_str(&json).unwrap();
        assert_eq!(v["schema_version"], 1);
        assert_eq!(v["attachments"][1]["name"], "note-2.txt");
        assert_eq!(v["diagnostics"]["system"]["os"]["name"], "Test");
    }

    #[test]
    fn summary_truncates_description() {
        let s = sample().summary();
        assert!(s.contains("Hilal 153.5.1 (AppImage)"));
        assert_eq!(s.matches('x').count(), 500);
    }

    #[test]
    fn large_images_are_shrunk() {
        let img = image::RgbImage::from_fn(3000, 1000, |x, y| {
            image::Rgb([(x % 251) as u8, (y % 241) as u8, 7])
        });
        let png = encode(&DynamicImage::ImageRgb8(img), ImageFormat::Png).unwrap();
        let a = Attachment::from_bytes("big.png".into(), png);
        assert_eq!(a.name, "big.jpg");
        assert_eq!(a.mime, "image/jpeg");
        let out = image::load_from_memory(&a.data).unwrap();
        assert_eq!(out.width(), 2560);
        assert!(a.thumb.is_some());
    }
}
