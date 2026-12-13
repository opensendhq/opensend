use std::time::{Duration, SystemTime, UNIX_EPOCH};

use hmac::{Hmac, KeyInit, Mac};
use serde_json::{json, Value};
use sha2::Sha256;

use crate::webhook::{verify, verify_with, SIGNATURE_HEADER};
use crate::Error;

const SECRET: &str = "whsec_a_signing_secret";
const KNOWN_PAYLOAD: &str = "{\"id\":\"evt_1\",\"type\":\"email.delivered\"}";
const KNOWN_AT: u64 = 1_795_000_000;
const KNOWN_DIGEST: &str = "a2ae40eb5fdca4f12bf41249a6de2025c0ded8ac13465eed90d8d45ae5372ca9";

fn payload() -> String {
    json!({
        "id": "evt_1",
        "type": "email.delivered",
        "createdAt": "2026-11-26T10:00:00.000Z",
        "data": { "emailId": "em_1", "subject": "Café" },
    })
    .to_string()
}

fn seconds_now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("a clock after 1970")
        .as_secs()
}

fn digest(payload: &str, secret: &str, at: u64) -> String {
    let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes()).expect("a key");
    mac.update(format!("{at}.{payload}").as_bytes());
    mac.finalize()
        .into_bytes()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

fn signed_at(payload: &str, secret: &str, at: u64) -> String {
    format!("t={at},v1={}", digest(payload, secret, at))
}

fn signed(payload: &str) -> String {
    signed_at(payload, SECRET, seconds_now())
}

fn moment(at: u64) -> SystemTime {
    UNIX_EPOCH + Duration::from_secs(at)
}

fn said(result: Result<Value, Error>) -> String {
    match result {
        Ok(_) => "accepted".to_string(),
        Err(error) => format!("{}: {}", error.code(), error.message()),
    }
}

#[test]
fn returns_the_event_of_a_delivery_the_api_signed() {
    let payload = payload();
    let event = verify(&payload, &signed(&payload), SECRET).expect("an event");
    assert_eq!(
        event,
        serde_json::from_str::<Value>(&payload).expect("JSON")
    );
    assert_eq!(event["data"]["subject"], "Café");
    assert_eq!(SIGNATURE_HEADER, "opensend-signature");
}

#[test]
fn checks_a_signature_worked_out_elsewhere() {
    let signature = format!("t={KNOWN_AT},v1={KNOWN_DIGEST}");
    let tolerance = Duration::from_secs(300);
    let event = verify_with(
        KNOWN_PAYLOAD,
        &signature,
        SECRET,
        tolerance,
        moment(KNOWN_AT),
    );
    assert_eq!(event.expect("an event")["id"], "evt_1");
}

#[test]
fn takes_the_payload_as_text_or_as_bytes() {
    let payload = payload();
    let signature = signed(&payload);
    assert_eq!(
        said(verify(payload.as_str(), &signature, SECRET)),
        "accepted"
    );
    assert_eq!(
        said(verify(payload.as_bytes(), &signature, SECRET)),
        "accepted"
    );
    assert_eq!(
        said(verify(payload.clone().into_bytes(), &signature, SECRET)),
        "accepted"
    );
}

#[test]
fn takes_any_one_of_several_signatures() {
    let payload = payload();
    let signature = signed(&payload);
    let (time, value) = signature.split_once(',').expect("two parts");
    let found = verify(&payload, &format!("{time},v1=00ff,{value}"), SECRET).expect("an event");
    assert_eq!(found["id"], "evt_1");
    let spaced = format!("{time}, v1=zz, {value}");
    assert_eq!(said(verify(&payload, &spaced, SECRET)), "accepted");
}

#[test]
fn refuses_a_changed_body_a_wrong_secret_and_an_old_delivery() {
    let payload = payload();
    let signature = signed(&payload);
    let later = SystemTime::now() + Duration::from_secs(3600);
    let usual = Duration::from_secs(300);
    let changed = payload.replace("em_1", "em_2");
    assert!(said(verify(&changed, &signature, SECRET)).contains("does not match"));
    assert!(said(verify(&payload, &signature, "whsec_another")).starts_with("invalid_signature"));
    assert!(said(verify_with(&payload, &signature, SECRET, usual, later)).contains("too old"));
    let wide = Duration::from_secs(7200);
    assert_eq!(
        said(verify_with(&payload, &signature, SECRET, wide, later)),
        "accepted"
    );
    let none = Duration::ZERO;
    assert!(said(verify_with(&payload, &signature, SECRET, none, later)).contains("too old"));
}

#[test]
fn refuses_a_signature_written_in_capitals() {
    let payload = payload();
    let at = seconds_now();
    let shouted = format!("t={at},v1={}", digest(&payload, SECRET, at).to_uppercase());
    assert!(said(verify(&payload, &shouted, SECRET)).contains("does not match"));
}

#[test]
fn takes_the_clock_as_a_moment() {
    let payload = payload();
    let at = seconds_now() - 10;
    let signature = signed_at(&payload, SECRET, at);
    let usual = Duration::from_secs(300);
    assert_eq!(
        said(verify_with(&payload, &signature, SECRET, usual, moment(at))),
        "accepted"
    );
    assert_eq!(said(verify(&payload, &signature, SECRET)), "accepted");
    let later = moment(at + 3600);
    assert!(said(verify_with(&payload, &signature, SECRET, usual, later)).contains("too old"));
    let earlier = moment(at - 3600);
    assert!(said(verify_with(&payload, &signature, SECRET, usual, earlier)).contains("too old"));
}

#[test]
fn refuses_a_missing_or_unreadable_signature() {
    let now = seconds_now();
    let unreadable = [
        String::new(),
        "t=abc,v1=00".to_string(),
        format!("t={now}"),
        format!("t={now},v1="),
        "t=1e3,v1=00".to_string(),
        "t=1.,v1=00".to_string(),
        "t=.5,v1=00".to_string(),
        "t=-5,v1=00".to_string(),
        "12".to_string(),
    ];
    for signature in unreadable {
        let told = said(verify(payload(), &signature, SECRET));
        assert!(told.contains("no signature"), "{signature}: {told}");
    }
}

#[test]
fn says_a_webhook_cannot_be_checked_without_its_secret() {
    let payload = payload();
    let told = said(verify(&payload, &signed(&payload), ""));
    assert!(told.starts_with("invalid_signature"), "{told}");
    assert!(told.contains("signing secret"), "{told}");
}

#[test]
fn refuses_a_body_that_is_not_an_event() {
    let bodies = [
        "[]",
        "{",
        "ÿ",
        "{\"id\":1,\"type\":\"x\"}",
        "{\"id\":\"evt_1\"}",
    ];
    for body in bodies {
        let told = said(verify(body, &signed(body), SECRET));
        assert!(told.contains("not the JSON of an event"), "{body}: {told}");
    }
    let broken: &[u8] = &[0xff, 0xfe];
    let at = seconds_now();
    let mut mac = Hmac::<Sha256>::new_from_slice(SECRET.as_bytes()).expect("a key");
    mac.update(format!("{at}.").as_bytes());
    mac.update(broken);
    let value: String = mac
        .finalize()
        .into_bytes()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect();
    let told = said(verify(broken, &format!("t={at},v1={value}"), SECRET));
    assert!(told.contains("not the JSON of an event"), "{told}");
}
