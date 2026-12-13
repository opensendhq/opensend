use std::time::{Duration, SystemTime, UNIX_EPOCH};

use hmac::{Hmac, KeyInit, Mac};
use serde_json::Value;
use sha2::Sha256;

use crate::constants;
use crate::error::Error;

pub const SIGNATURE_HEADER: &str = constants::SIGNATURE_HEADER;

const SIGNATURE_TIME: &str = "t";
const SIGNATURE_VERSION: &str = "v1";
const EVENT_ID: &str = "id";
const EVENT_TYPE: &str = "type";
const MS_PER_SECOND: f64 = 1000.0;

fn refused(message: &str) -> Error {
    Error::new(message, constants::INVALID_SIGNATURE_CODE)
}

fn digits(text: &str) -> bool {
    !text.is_empty() && text.bytes().all(|byte| byte.is_ascii_digit())
}

fn seconds_of(text: &str) -> Option<f64> {
    let (whole, part) = match text.split_once('.') {
        Some((whole, part)) => (whole, Some(part)),
        None => (text, None),
    };
    if !digits(whole) || !part.is_none_or(digits) {
        return None;
    }
    text.parse::<f64>().ok().filter(|at| at.is_finite())
}

fn moment_of(now: SystemTime) -> f64 {
    match now.duration_since(UNIX_EPOCH) {
        Ok(since) => since.as_millis() as f64 / MS_PER_SECOND,
        Err(before) => -(before.duration().as_millis() as f64 / MS_PER_SECOND),
    }
}

fn digit(byte: u8) -> Option<u8> {
    match byte {
        b'0'..=b'9' => Some(byte - b'0'),
        b'a'..=b'f' => Some(byte - b'a' + 10),
        _ => None,
    }
}

fn unhexed(text: &str) -> Option<Vec<u8>> {
    let bytes = text.as_bytes();
    if !bytes.len().is_multiple_of(2) {
        return None;
    }
    bytes
        .chunks(2)
        .map(|pair| Some(digit(pair[0])? * 16 + digit(pair[1])?))
        .collect()
}

fn event_of(payload: &[u8]) -> Option<Value> {
    let parsed = serde_json::from_slice::<Value>(payload).ok()?;
    let named = |name: &str| parsed.get(name).is_some_and(Value::is_string);
    let known = parsed.is_object() && named(EVENT_ID) && named(EVENT_TYPE);
    known.then_some(parsed)
}

pub fn verify(payload: impl AsRef<[u8]>, signature: &str, secret: &str) -> Result<Value, Error> {
    let tolerance = Duration::from_secs(constants::TOLERANCE_SECONDS);
    verify_with(payload, signature, secret, tolerance, SystemTime::now())
}

pub fn verify_with(
    payload: impl AsRef<[u8]>,
    signature: &str,
    secret: &str,
    tolerance: Duration,
    now: SystemTime,
) -> Result<Value, Error> {
    let mut seconds: Option<&str> = None;
    let mut given = Vec::new();
    for part in signature.split(',') {
        let mut pair = part.trim().split('=');
        let name = pair.next().unwrap_or_default();
        let value = pair.next().unwrap_or_default();
        if name == SIGNATURE_TIME && seconds.is_none() {
            seconds = Some(value);
        }
        if name == SIGNATURE_VERSION && !value.is_empty() {
            given.push(value);
        }
    }
    let seconds = seconds.unwrap_or_default();
    let at = seconds_of(seconds).filter(|_| !given.is_empty());
    let Some(at) = at else {
        return Err(refused(constants::SIGNATURE_MISSING_MESSAGE));
    };
    if (moment_of(now) - at).abs() > tolerance.as_secs_f64() {
        return Err(refused(constants::SIGNATURE_OLD_MESSAGE));
    }
    if secret.is_empty() {
        return Err(refused(constants::NO_SECRET_MESSAGE));
    }
    let payload = payload.as_ref();
    let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes())
        .map_err(|_| refused(constants::NO_SECRET_MESSAGE))?;
    mac.update(seconds.as_bytes());
    mac.update(b".");
    mac.update(payload);
    let mut matched = false;
    for value in given {
        let alike = unhexed(value).is_some_and(|bytes| mac.clone().verify_slice(&bytes).is_ok());
        matched = alike || matched;
    }
    if !matched {
        return Err(refused(constants::SIGNATURE_WRONG_MESSAGE));
    }
    event_of(payload).ok_or_else(|| refused(constants::SIGNATURE_BODY_MESSAGE))
}
