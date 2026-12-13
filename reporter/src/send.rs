//! Encrypted upload and the share links for the other channels.

use crate::config::{contacts, upload_url};
use crate::crypto;
use crate::report::MAX_UPLOAD_BYTES;
use serde_json::Value;
use std::time::Duration;

const MAX_URL_LEN: usize = 7000;

/// Encrypts the zip for the maintainers and uploads it; returns the report ID.
pub fn upload(zip: &[u8]) -> Result<String, String> {
    if zip.len() > MAX_UPLOAD_BYTES {
        return Err("the report is larger than 4 MB".into());
    }
    let recipient = crypto::parse_public_key(&contacts().public_key)?;
    let envelope = crypto::seal(zip, &recipient)?;

    let agent: ureq::Agent = ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(60)))
        .http_status_as_error(false)
        .build()
        .into();
    let mut response = agent
        .post(&upload_url())
        .header("Content-Type", "application/octet-stream")
        .header("X-Hilal-Reporter", env!("CARGO_PKG_VERSION"))
        .send(&envelope[..])
        .map_err(|e| format!("network error: {e}"))?;
    let status = response.status().as_u16();
    let body = response.body_mut().read_to_string().unwrap_or_default();
    parse_response(status, &body)
}

fn parse_response(status: u16, body: &str) -> Result<String, String> {
    let json: Option<Value> = serde_json::from_str(body).ok();
    let field = |name: &str| {
        json.as_ref()
            .and_then(|j| j.get(name))
            .and_then(Value::as_str)
            .map(str::to_string)
    };
    if status == 201 {
        return field("id").ok_or_else(|| "the server did not return a report ID".into());
    }
    Err(match field("error") {
        Some(e) => format!("{e} (HTTP {status})"),
        None => format!("unexpected server response (HTTP {status})"),
    })
}

/// Percent-encodes everything except RFC 3986 unreserved characters.
pub fn encode(text: &str) -> String {
    let mut out = String::with_capacity(text.len() * 3);
    for b in text.bytes() {
        if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'.' | b'_' | b'~') {
            out.push(b as char);
        } else {
            out.push_str(&format!("%{b:02X}"));
        }
    }
    out
}

pub fn mailto_url(subject: &str, body: &str) -> String {
    format!(
        "mailto:{}?subject={}&body={}",
        contacts().email,
        encode(subject),
        encode(body)
    )
}

pub fn whatsapp_url(text: &str) -> String {
    let number: String = contacts()
        .whatsapp
        .chars()
        .filter(char::is_ascii_digit)
        .collect();
    format!("https://wa.me/{number}?text={}", encode(text))
}

pub fn x_url(title: &str) -> String {
    let handle = &contacts().x;
    let suffix = format!(" @{handle} #HilalBrowser");
    let budget = 280usize.saturating_sub(suffix.chars().count() + 24);
    let title: String = title.trim().chars().take(budget.min(120)).collect();
    format!(
        "https://x.com/intent/post?text={}",
        encode(&format!("Hilal bug report: {title}{suffix}"))
    )
}

pub fn reddit_url(title: &str, body: &str) -> String {
    let prefix = format!(
        "https://www.reddit.com/r/{}/submit?title={}&text=",
        contacts().reddit,
        encode(&format!("[Bug] {}", title.trim()))
    );
    fit_url(&prefix, body)
}

pub fn github_url(title: &str, body: &str) -> String {
    let prefix = format!(
        "https://github.com/{}/issues/new?title={}&body=",
        contacts().github,
        encode(title.trim())
    );
    fit_url(&prefix, body)
}

/// Appends as much of `body` as fits in the URL length budget.
fn fit_url(prefix: &str, body: &str) -> String {
    let full = encode(body);
    if prefix.len() + full.len() <= MAX_URL_LEN {
        return format!("{prefix}{full}");
    }
    const NOTE: &str = "\n\n[truncated, see the attached report file]";
    let mut chars: Vec<char> = body.chars().collect();
    loop {
        let keep = chars.len() * 9 / 10;
        chars.truncate(keep);
        let text: String = chars.iter().collect::<String>() + NOTE;
        let encoded = encode(&text);
        if prefix.len() + encoded.len() <= MAX_URL_LEN || chars.is_empty() {
            return format!("{prefix}{encoded}");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn encodes_percent() {
        assert_eq!(encode("a b&c/ü"), "a%20b%26c%2F%C3%BC");
    }

    #[test]
    fn long_bodies_are_truncated() {
        let url = github_url("Title", &"line of text\n".repeat(2000));
        assert!(url.len() <= MAX_URL_LEN, "{}", url.len());
        assert!(url
            .starts_with("https://github.com/VastSea0/hilal-browser/issues/new?title=Title&body="));
    }

    #[test]
    fn whatsapp_without_number() {
        assert!(whatsapp_url("hi there").starts_with("https://wa.me/?text=hi%20there"));
    }

    #[test]
    fn response_parsing() {
        assert_eq!(
            parse_response(201, r#"{"id":"HBR-ABCD1234"}"#).unwrap(),
            "HBR-ABCD1234"
        );
        assert!(parse_response(413, r#"{"error":"too large"}"#)
            .unwrap_err()
            .contains("too large"));
        assert!(parse_response(500, "oops").is_err());
    }

    #[test]
    fn x_post_is_short() {
        let url = x_url(&"a".repeat(500));
        assert!(url.contains("%40hilalbrowser"));
    }
}
