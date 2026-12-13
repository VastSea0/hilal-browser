//! Maintainer contact points, compiled in from `contacts.json`.

use serde::Deserialize;
use std::sync::OnceLock;

#[derive(Debug, Deserialize)]
pub struct Contacts {
    pub email: String,
    pub whatsapp: String,
    pub discord: String,
    pub x: String,
    pub reddit: String,
    pub github: String,
    pub upload_url: String,
    pub public_key: String,
}

pub fn contacts() -> &'static Contacts {
    static CONTACTS: OnceLock<Contacts> = OnceLock::new();
    CONTACTS.get_or_init(|| {
        serde_json::from_str(include_str!("../contacts.json")).expect("contacts.json is valid")
    })
}

/// The upload endpoint; `HILAL_REPORT_UPLOAD_URL` overrides it for testing.
pub fn upload_url() -> String {
    match std::env::var("HILAL_REPORT_UPLOAD_URL") {
        Ok(url) if !url.trim().is_empty() => url.trim().to_string(),
        _ => contacts().upload_url.clone(),
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn contacts_parse() {
        let c = super::contacts();
        assert!(c.upload_url.starts_with("https://"));
        assert!(!c.public_key.is_empty());
    }
}
