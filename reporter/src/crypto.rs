//! Sealed-box style envelope: X25519 + HKDF-SHA256 + AES-256-GCM.
//!
//! Layout: "HBR1" || ephemeral public key (32) || nonce (12) || ciphertext || tag (16).

use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::{engine::general_purpose::STANDARD, Engine};
use hkdf::Hkdf;
use sha2::Sha256;
use x25519_dalek::{PublicKey, StaticSecret};

const MAGIC: &[u8; 4] = b"HBR1";
const INFO: &[u8] = b"hilal-bug-report v1";

pub fn parse_public_key(b64: &str) -> Result<[u8; 32], String> {
    let bytes = STANDARD.decode(b64.trim()).map_err(|e| e.to_string())?;
    bytes
        .try_into()
        .map_err(|_| "public key must be 32 bytes".to_string())
}

fn derive_key(shared: &[u8; 32], ephemeral_public: &[u8; 32], recipient: &[u8; 32]) -> [u8; 32] {
    let mut salt = [0u8; 64];
    salt[..32].copy_from_slice(ephemeral_public);
    salt[32..].copy_from_slice(recipient);
    let mut key = [0u8; 32];
    Hkdf::<Sha256>::new(Some(&salt), shared)
        .expand(INFO, &mut key)
        .expect("32 bytes is a valid HKDF length");
    key
}

fn cipher(key: &[u8; 32]) -> Aes256Gcm {
    Aes256Gcm::new_from_slice(key).expect("key is 32 bytes")
}

pub fn seal(plaintext: &[u8], recipient: &[u8; 32]) -> Result<Vec<u8>, String> {
    let mut secret = [0u8; 32];
    let mut nonce = [0u8; 12];
    getrandom::fill(&mut secret).map_err(|e| e.to_string())?;
    getrandom::fill(&mut nonce).map_err(|e| e.to_string())?;
    seal_with(secret, nonce, plaintext, recipient)
}

fn seal_with(
    ephemeral_secret: [u8; 32],
    nonce: [u8; 12],
    plaintext: &[u8],
    recipient: &[u8; 32],
) -> Result<Vec<u8>, String> {
    let secret = StaticSecret::from(ephemeral_secret);
    let ephemeral_public = PublicKey::from(&secret).to_bytes();
    let shared = secret.diffie_hellman(&PublicKey::from(*recipient));
    let key = derive_key(shared.as_bytes(), &ephemeral_public, recipient);

    let ciphertext = cipher(&key)
        .encrypt(
            &Nonce::from(nonce),
            Payload {
                msg: plaintext,
                aad: MAGIC,
            },
        )
        .map_err(|e| e.to_string())?;

    let mut out = Vec::with_capacity(48 + ciphertext.len());
    out.extend_from_slice(MAGIC);
    out.extend_from_slice(&ephemeral_public);
    out.extend_from_slice(&nonce);
    out.extend_from_slice(&ciphertext);
    Ok(out)
}

/// Decrypts an envelope; the real decryptor is the maintainer's script.
#[cfg(test)]
fn open(envelope: &[u8], recipient_secret: [u8; 32]) -> Result<Vec<u8>, String> {
    if envelope.len() < 48 + 16 || &envelope[..4] != MAGIC {
        return Err("not an HBR1 envelope".into());
    }
    let ephemeral_public: [u8; 32] = envelope[4..36].try_into().unwrap();
    let nonce: [u8; 12] = envelope[36..48].try_into().unwrap();
    let secret = StaticSecret::from(recipient_secret);
    let recipient = PublicKey::from(&secret).to_bytes();
    let shared = secret.diffie_hellman(&PublicKey::from(ephemeral_public));
    let key = derive_key(shared.as_bytes(), &ephemeral_public, &recipient);
    cipher(&key)
        .decrypt(
            &Nonce::from(nonce),
            Payload {
                msg: &envelope[48..],
                aad: MAGIC,
            },
        )
        .map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn keypair() -> ([u8; 32], [u8; 32]) {
        let mut secret = [0u8; 32];
        getrandom::fill(&mut secret).unwrap();
        let public = PublicKey::from(&StaticSecret::from(secret)).to_bytes();
        (secret, public)
    }

    #[test]
    fn roundtrip() {
        let (secret, public) = keypair();
        let data = b"PK\x03\x04 pretend zip".repeat(1000);
        let envelope = seal(&data, &public).unwrap();
        assert_eq!(&envelope[..4], b"HBR1");
        assert_eq!(envelope.len(), 4 + 32 + 12 + data.len() + 16);
        assert_eq!(open(&envelope, secret).unwrap(), data);
    }

    #[test]
    fn wrong_key_fails() {
        let (_, public) = keypair();
        let (other_secret, _) = keypair();
        let envelope = seal(b"hello", &public).unwrap();
        assert!(open(&envelope, other_secret).is_err());
    }

    #[test]
    fn hkdf_matches_spec() {
        // Expected value computed independently with Python's hmac/hashlib
        // following RFC 5869 (salt = eph_pub || recipient_pub, info as specified).
        let key = derive_key(&[7u8; 32], &[1u8; 32], &[2u8; 32]);
        assert_eq!(hex(&key), HKDF_EXPECTED);
    }

    const RECIPIENT_SECRET: [u8; 32] = [0x42; 32];
    const EPHEMERAL_SECRET: [u8; 32] = [0x24; 32];
    const NONCE: [u8; 12] = [9; 12];

    fn hex(bytes: &[u8]) -> String {
        bytes.iter().map(|b| format!("{b:02x}")).collect()
    }

    #[test]
    fn fixed_vector_and_tampering() {
        let recipient = PublicKey::from(&StaticSecret::from(RECIPIENT_SECRET)).to_bytes();
        let envelope = seal_with(EPHEMERAL_SECRET, NONCE, b"known plaintext", &recipient).unwrap();
        assert_eq!(hex(&envelope), VECTOR_EXPECTED);
        assert_eq!(
            open(&envelope, RECIPIENT_SECRET).unwrap(),
            b"known plaintext"
        );

        for i in 0..envelope.len() {
            let mut bad = envelope.clone();
            bad[i] ^= 0x01;
            assert!(
                open(&bad, RECIPIENT_SECRET).is_err(),
                "byte {i} not authenticated"
            );
        }
        assert!(open(&envelope[..envelope.len() - 1], RECIPIENT_SECRET).is_err());
    }

    #[test]
    fn rejects_bad_public_keys() {
        assert!(parse_public_key("AAAA").is_err());
        assert!(parse_public_key(&crate::config::contacts().public_key).is_ok());
    }

    const HKDF_EXPECTED: &str = "d7747f2ba5eba68e65e058d244799a0a297e6acd2c0732f39f55b7f1847b9beb";
    const VECTOR_EXPECTED: &str = "4842523104bcd2e0d00f2cce5fe8f1c6c2fbec5c07fa56e3aa5c88a5689975d88b3fce05090909090909090909090909ad5f2390ea2a8991ba26f33665fae82ab0e050432762eadd1cff0d6288ec2b";
}
