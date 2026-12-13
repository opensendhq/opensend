use std::collections::HashMap;
use std::error::Error as _;
use std::thread;
use std::time::Duration;

use serde_json::{json, Value};

use crate::tests::server::{closed_port, Answer, TestServer};
use crate::{Client, ClientBuilder, Error};

const KEY: &str = "os_test_key";
const CLOUD: &str = "https://api.opensend.sh";

fn env(values: &[(&str, &str)]) -> impl Fn(&str) -> Option<String> {
    let held: HashMap<String, String> = values
        .iter()
        .map(|(name, value)| (name.to_string(), value.to_string()))
        .collect();
    move |name| held.get(name).cloned()
}

fn built(builder: ClientBuilder) -> Result<Client, Error> {
    builder.build_with(&env(&[]))
}

fn client(url: &str) -> Client {
    built(Client::builder().api_key(KEY).base_url(url)).expect("a client")
}

fn hurried(url: &str, milliseconds: u64) -> Client {
    let timeout = Duration::from_millis(milliseconds);
    built(
        Client::builder()
            .api_key(KEY)
            .base_url(url)
            .timeout(timeout),
    )
    .expect("a client")
}

fn code_of(result: Result<Client, Error>) -> String {
    match result {
        Ok(_) => String::new(),
        Err(error) => error.code().to_string(),
    }
}

fn refused<T: std::fmt::Debug>(result: Result<T, Error>) -> Error {
    result.expect_err("a refusal")
}

fn empty() -> Answer {
    Answer::json(json!({}))
}

fn unescaped(text: &str) -> String {
    let bytes = text.as_bytes();
    let mut out = Vec::new();
    let mut at = 0;
    while at < bytes.len() {
        if bytes[at] == b'%' && at + 2 < bytes.len() {
            let pair = std::str::from_utf8(&bytes[at + 1..at + 3]).expect("two digits");
            out.push(u8::from_str_radix(pair, 16).expect("a hex pair"));
            at += 3;
        } else {
            out.push(if bytes[at] == b'+' { b' ' } else { bytes[at] });
            at += 1;
        }
    }
    String::from_utf8(out).expect("text")
}

fn query_of(path: &str) -> Vec<String> {
    let (_, query) = path.split_once('?').expect("a query");
    query.split('&').map(str::to_string).collect()
}

fn shared<T: Send + Sync + 'static>() {}

#[test]
fn reads_the_key_and_the_address_from_the_environment() {
    let server = TestServer::open(vec![Answer::json(json!({"object": "account"}))]);
    let url = format!("{}/", server.url);
    let set = env(&[
        ("OPENSEND_API_KEY", "os_from_env"),
        ("OPENSEND_API_URL", &url),
    ]);
    let client = Client::builder().build_with(&set).expect("a client");
    assert_eq!(client.base_url(), server.url);
    let account = client.account().get().expect("an answer");
    assert_eq!(account, json!({"object": "account"}));
    assert_eq!(
        server.seen()[0].headers["authorization"],
        "Bearer os_from_env"
    );
}

#[test]
fn calls_the_cloud_when_no_address_is_given() {
    let blank = env(&[("OPENSEND_API_URL", "")]);
    let keyed = || Client::builder().api_key(KEY);
    assert_eq!(
        keyed().build_with(&blank).expect("a client").base_url(),
        CLOUD
    );
    let given = keyed().base_url("");
    assert_eq!(
        given.build_with(&blank).expect("a client").base_url(),
        CLOUD
    );
    assert_eq!(built(keyed()).expect("a client").base_url(), CLOUD);
}

#[test]
fn what_is_passed_wins_over_the_environment() {
    let set = env(&[
        ("OPENSEND_API_KEY", "os_env"),
        ("OPENSEND_API_URL", "https://env.example.com"),
    ]);
    let passed = Client::builder()
        .api_key(KEY)
        .base_url("https://mail.example.com");
    let client = passed.build_with(&set).expect("a client");
    assert_eq!(client.base_url(), "https://mail.example.com");
    let read = Client::builder().build_with(&set).expect("a client");
    assert_eq!(read.base_url(), "https://env.example.com");
}

#[test]
fn refuses_a_missing_key() {
    let error = refused(built(Client::builder()));
    assert_eq!(error.code(), "missing_api_key");
    assert!(error.message().contains("OPENSEND_API_KEY"));
    let set = env(&[("OPENSEND_API_KEY", "os_env")]);
    let blank = Client::builder().api_key("  ").build_with(&set);
    assert_eq!(code_of(blank), "missing_api_key");
}

#[test]
fn refuses_a_key_a_header_cannot_carry_and_never_repeats_it() {
    let keys = [
        "os_live_first\nos_live_second",
        "os_live_key\u{200b}",
        "os live key",
        "os_live_kéy",
        "os_live_ÿ",
    ];
    for key in keys {
        let error = refused(built(Client::builder().api_key(key)));
        assert_eq!(error.code(), "invalid_option", "{key:?}");
        assert!(!error.message().contains("os_live"));
        assert!(!format!("{error:?}").contains("os_live"));
        assert!(error.source().is_none());
    }
}

#[test]
fn refuses_an_address_that_is_not_https_unless_it_is_this_computer() {
    let refused_addresses = [
        "api.opensend.sh",
        "http://api.opensend.sh",
        "ftp://api.opensend.sh",
        "https://",
        "https://exa mple.com",
        "https://example.com:99999",
        "https://example.com:0",
        "https://example.com:",
        "https://user:secret@example.com",
        "http://localhost.example.com",
    ];
    for address in refused_addresses {
        let made = built(Client::builder().api_key(KEY).base_url(address));
        assert_eq!(code_of(made), "invalid_option", "{address}");
    }
    let taken = [
        "http://localhost:2222",
        "http://127.0.0.1",
        "http://[::1]:8080",
        "https://mail.example.com",
        "HTTPS://Mail.Example.com/api",
    ];
    for address in taken {
        let made = built(Client::builder().api_key(KEY).base_url(address));
        assert_eq!(code_of(made), "", "{address}");
    }
    let trimmed = client("https://mail.example.com//");
    assert_eq!(trimmed.base_url(), "https://mail.example.com");
    assert_eq!(
        client("HTTPS://Mail.Example.com/api").base_url(),
        "https://Mail.Example.com/api"
    );
}

#[test]
fn refuses_a_timeout_that_is_not_above_zero() {
    for timeout in [Duration::ZERO, Duration::from_millis(2_147_483_648)] {
        let made = built(Client::builder().api_key(KEY).timeout(timeout));
        assert_eq!(code_of(made), "invalid_option", "{timeout:?}");
    }
    let taken = [
        Duration::from_millis(500),
        Duration::from_secs(30),
        Duration::from_millis(2_147_483_647),
    ];
    for timeout in taken {
        let made = built(Client::builder().api_key(KEY).timeout(timeout));
        assert_eq!(made.expect("a client").timeout(), timeout);
    }
    let usual = built(Client::builder().api_key(KEY)).expect("a client");
    assert_eq!(usual.timeout(), Duration::from_secs(30));
}

#[test]
fn never_shows_the_key() {
    let builder = Client::builder()
        .api_key("os_secret_value")
        .base_url("https://mail.example.com");
    let client = built(builder.clone()).expect("a client");
    let shown = [
        format!("{client:?}"),
        format!("{builder:?}"),
        format!("{:?}", client.emails()),
        format!("{:?}", client.account()),
        format!("{:?}", client.clone()),
    ];
    for text in &shown {
        assert!(!text.contains("os_secret_value"), "{text}");
    }
    assert!(shown[0].contains("https://mail.example.com"));
    assert!(shown[0].starts_with("OpenSend"));
}

#[test]
fn sends_a_call_as_one_request_with_its_idempotency_key() {
    let answer = json!({"object": "email", "id": "em_1"});
    let server = TestServer::open(vec![Answer::json(answer.clone())]);
    let input = json!({"from": "Acme <a@example.com>", "to": "b@example.com", "subject": "Café"});
    let emails = client(&server.url);
    let email = emails.emails().send_idempotent(input.clone(), "order-1042");
    assert_eq!(email.expect("an answer"), answer);
    let seen = server.seen();
    assert_eq!(seen.len(), 1);
    assert_eq!(
        (seen[0].verb.as_str(), seen[0].path.as_str()),
        ("POST", "/v1/emails")
    );
    assert_eq!(
        serde_json::from_str::<Value>(&seen[0].body).expect("JSON"),
        input
    );
    assert!(seen[0].body.contains("Café"));
    let headers = &seen[0].headers;
    assert_eq!(headers["authorization"], format!("Bearer {KEY}"));
    assert_eq!(headers["accept"], "application/json");
    assert_eq!(headers["content-type"], "application/json");
    assert_eq!(headers["idempotency-key"], "order-1042");
    assert_eq!(
        headers["user-agent"],
        format!("opensend-rust/{}", crate::VERSION)
    );
    assert_eq!(headers["content-length"], seen[0].body.len().to_string());
    assert!(!headers.contains_key("expect"));
    assert!(!headers.contains_key("cookie"));
}

#[test]
fn sends_no_idempotency_header_when_none_is_given() {
    let server = TestServer::open(vec![empty(), empty()]);
    let emails = client(&server.url);
    let input = json!({"to": "b@example.com"});
    emails.emails().send(input.clone()).expect("an answer");
    emails
        .emails()
        .send_idempotent(input, "")
        .expect("an answer");
    let seen = server.seen();
    assert_eq!(seen.len(), 2);
    for request in seen {
        assert!(!request.headers.contains_key("idempotency-key"));
    }
}

#[test]
fn sends_an_empty_input_as_an_object_and_keeps_an_empty_object_inside_one() {
    let server = TestServer::open(vec![empty(), empty(), empty()]);
    let emails = client(&server.url);
    let nested = json!({"tags": [], "data": {}, "nested": {"held": {}}});
    emails.emails().send(json!({})).expect("an answer");
    emails.emails().send(nested.clone()).expect("an answer");
    emails.emails().send(Value::Null).expect("an answer");
    let seen = server.seen();
    assert_eq!(seen[0].body, "{}");
    assert_eq!(
        serde_json::from_str::<Value>(&seen[1].body).expect("JSON"),
        nested
    );
    assert!(seen[1].body.contains("\"held\":{}"));
    assert_eq!(seen[2].body, "{}");
}

#[test]
fn reads_by_id_with_no_query_and_no_body() {
    let server = TestServer::open(vec![Answer::json(json!({"id": "em_1"}))]);
    client(&server.url).emails().get("em_1").expect("an answer");
    let seen = server.seen();
    assert_eq!(
        (seen[0].verb.as_str(), seen[0].path.as_str()),
        ("GET", "/v1/emails/em_1")
    );
    assert_eq!(seen[0].body, "");
    assert!(!seen[0].headers.contains_key("content-type"));
    assert!(!seen[0].headers.contains_key("content-length"));
}

#[test]
fn fills_every_path_parameter_and_encodes_it() {
    let server = TestServer::open(vec![empty(), empty(), empty(), empty()]);
    let api = client(&server.url);
    let member = json!({"contact": "ada@example.com"});
    api.audiences().leave("aud 1", member).expect("an answer");
    let run = json!({"automationId": "auto/1"});
    api.runs().get("run_1", run).expect("an answer");
    let later = json!({"scheduledAt": "2026-12-05T09:00:00Z"});
    api.emails()
        .update("em_1", later.clone())
        .expect("an answer");
    api.emails().get("a!b~c*d'(e)").expect("an answer");
    let seen = server.seen();
    assert_eq!(seen[0].verb, "DELETE");
    assert_eq!(
        seen[0].path,
        "/v1/audiences/aud%201/contacts/ada%40example.com"
    );
    assert_eq!(seen[1].path, "/v1/automations/auto%2F1/runs/run_1");
    assert_eq!(seen[2].path, "/v1/emails/em_1");
    assert_eq!(
        serde_json::from_str::<Value>(&seen[2].body).expect("JSON"),
        later
    );
    assert_eq!(seen[3].path, "/v1/emails/a!b~c*d'(e)");
}

#[test]
fn puts_the_input_of_a_read_in_the_query_as_the_typescript_sdk_does() {
    let server = TestServer::open(vec![empty(), empty()]);
    let api = client(&server.url);
    let input = json!({
        "limit": 2,
        "q": "a b~*",
        "tags": ["x", "y"],
        "skip": null,
        "deep": {"a": 1},
        "on": true,
        "ratio": 2.0,
        "name": "Zoë & co",
    });
    api.emails().list(input).expect("an answer");
    api.emails().list(None).expect("an answer");
    let seen = server.seen();
    assert!(seen[0].path.starts_with("/v1/emails?"));
    let mut pairs = query_of(&seen[0].path);
    pairs.sort();
    let wanted = [
        "deep=%7B%22a%22%3A1%7D",
        "limit=2",
        "name=Zo%C3%AB+%26+co",
        "on=true",
        "q=a+b%7E*",
        "ratio=2",
        "tags=x",
        "tags=y",
    ];
    assert_eq!(pairs, wanted);
    assert_eq!(seen[1].path, "/v1/emails");
}

#[test]
fn writes_a_number_in_a_query_as_javascript_does() {
    let server = TestServer::open(vec![empty()]);
    let numbers = json!([
        0.1,
        123.456,
        0.000001,
        1.5e-7,
        1e21,
        2.5e300,
        -0.0,
        -3.0,
        7,
        1e15,
        0.1 + 0.2,
        1e-7,
        5e-324,
        123456789012i64,
        18446744073709551615u64,
        1.7976931348623157e308,
        100.0,
        0.5,
    ]);
    client(&server.url)
        .emails()
        .list(json!({"n": numbers}))
        .expect("an answer");
    let written: Vec<String> = query_of(&server.seen()[0].path)
        .iter()
        .map(|pair| unescaped(pair.split_once('=').expect("a pair").1))
        .collect();
    let wanted = [
        "0.1",
        "123.456",
        "0.000001",
        "1.5e-7",
        "1e+21",
        "2.5e+300",
        "0",
        "-3",
        "7",
        "1000000000000000",
        "0.30000000000000004",
        "1e-7",
        "5e-324",
        "123456789012",
        "18446744073709551615",
        "1.7976931348623157e+308",
        "100",
        "0.5",
    ];
    assert_eq!(written, wanted);
}

#[test]
fn refuses_an_input_that_is_not_an_object() {
    let server = TestServer::open(vec![empty()]);
    let api = client(&server.url);
    for input in [json!("text"), json!([1]), json!(7), json!(true)] {
        let error = refused(api.emails().send(input.clone()));
        assert_eq!(error.code(), "invalid_option", "{input}");
        assert!(error.message().contains("JSON object"));
        assert_eq!(refused(api.emails().list(input)).code(), "invalid_option");
    }
    assert!(server.seen().is_empty());
}

#[test]
fn refuses_a_missing_parameter_and_a_dot_segment() {
    let api = client("https://mail.example.com");
    let error = refused(api.emails().get(""));
    assert_eq!(
        (error.code(), error.message()),
        ("missing_parameter", "emails.get needs id.")
    );
    let error = refused(api.runs().get("run_1", json!({})));
    assert_eq!(error.message(), "runs.get needs automationId.");
    let error = refused(api.runs().get("run_1", json!({"automationId": null})));
    assert_eq!(error.message(), "runs.get needs automationId.");
    for given in [".", ".."] {
        let error = refused(api.api_keys().remove(given));
        assert_eq!(error.code(), "missing_parameter");
        assert_eq!(error.message(), "apiKeys.remove cannot take . or .. as id.");
        assert!(error.status().is_none());
    }
}

#[test]
fn keeps_the_code_the_type_the_status_and_the_request_id_the_api_gave() {
    let refusal = json!({"error": {
        "type": "not_found_error",
        "code": "not_found",
        "message": "No such email.",
        "requestId": "req_1",
    }});
    let server = TestServer::open(vec![Answer::text(404, &refusal.to_string())]);
    let error = refused(client(&server.url).emails().get("em_0"));
    assert_eq!(error.status(), Some(404));
    assert_eq!(error.code(), "not_found");
    assert_eq!(error.error_type(), Some("not_found_error"));
    assert_eq!(error.request_id(), Some("req_1"));
    assert_eq!(error.message(), "No such email.");
    assert_eq!(error.to_string(), "No such email.");
    assert!(error.source().is_none());
}

#[test]
fn turns_any_error_answer_into_its_error_whatever_its_body() {
    let bodies = [
        "null",
        "[]",
        "{\"error\":null}",
        "{\"error\":{\"code\":7,\"message\":[\"x\"]}}",
        "oops",
        "",
    ];
    for body in bodies {
        let answer = Answer::text(500, body).header("x-request-id", "req_9");
        let server = TestServer::open(vec![answer]);
        let error = refused(client(&server.url).emails().get("em_1"));
        assert_eq!(error.code(), "unexpected_response", "{body}");
        assert_eq!(error.status(), Some(500), "{body}");
        assert_eq!(error.request_id(), Some("req_9"), "{body}");
        assert_eq!(error.error_type(), None, "{body}");
    }
}

#[test]
fn follows_no_redirect_so_the_key_never_reaches_another_address() {
    for status in [301, 302, 303, 307, 308] {
        let moved =
            Answer::text(status, "").header("location", "https://elsewhere.example/v1/emails");
        let server = TestServer::open(vec![moved, empty()]);
        let sent = client(&server.url)
            .emails()
            .send(json!({"to": "b@example.com"}));
        let error = refused(sent);
        assert_eq!(server.seen().len(), 1, "{status}");
        assert_eq!(error.code(), "unexpected_response");
        assert_eq!(error.status(), Some(status));
        assert!(error.message().contains("redirect"));
    }
}

#[test]
fn says_when_an_answer_is_not_json_or_not_an_object() {
    let page = Answer::text(200, "<html>").header("x-request-id", "req_2");
    let server = TestServer::open(vec![page, Answer::text(200, "[1]")]);
    let api = client(&server.url);
    let error = refused(api.emails().get("em_1"));
    assert_eq!(error.code(), "unexpected_response");
    assert_eq!(error.status(), Some(200));
    assert_eq!(error.request_id(), Some("req_2"));
    assert!(error.source().is_some());
    let error = refused(api.emails().get("em_1"));
    assert_eq!(error.code(), "unexpected_response");
    assert!(error.source().is_none());
}

#[test]
fn answers_with_the_names_and_the_values_of_the_api() {
    let answer = json!({
        "object": "email",
        "id": "em_1",
        "to": ["a@example.com"],
        "tags": [{"name": "x"}],
        "opens": 3,
        "rate": 0.5,
        "sentAt": null,
    });
    let server = TestServer::open(vec![Answer::json(answer.clone())]);
    let got = client(&server.url).emails().get("em_1").expect("an answer");
    assert_eq!(got, answer);
    assert_eq!(got["id"].as_str(), Some("em_1"));
    assert_eq!(got["opens"].as_i64(), Some(3));
    assert_eq!(got["rate"].as_f64(), Some(0.5));
    assert_eq!(got["tags"][0]["name"], "x");
    assert!(got["sentAt"].is_null());
    assert!(got["nothing"].is_null());
}

#[test]
fn tells_a_timeout_from_a_lost_network_and_keeps_the_cause() {
    let server = TestServer::open(vec![empty().delay(800)]);
    let late = refused(hurried(&server.url, 200).emails().get("em_1"));
    assert_eq!(late.code(), "timeout");
    assert!(late.status().is_none());
    assert!(late.source().is_some());
    let lost = refused(client(&closed_port()).emails().get("em_1"));
    assert_eq!(lost.code(), "network_error");
    assert!(lost.status().is_none());
    assert!(lost.source().is_some());
}

#[test]
fn never_tries_a_call_again() {
    let server = TestServer::open(vec![empty().delay(500), empty()]);
    refused(hurried(&server.url, 200).emails().get("em_1"));
    refused(
        client(&closed_port())
            .emails()
            .send(json!({"to": "b@example.com"})),
    );
    thread::sleep(Duration::from_millis(900));
    assert_eq!(server.seen().len(), 1);
}

#[test]
fn refuses_a_value_a_header_cannot_carry() {
    let server = TestServer::open(vec![empty()]);
    let sent = client(&server.url)
        .emails()
        .send_idempotent(json!({"to": "b@example.com"}), "order\n1042");
    let error = refused(sent);
    assert_eq!(error.code(), "invalid_option");
    assert!(!error.message().contains("order"));
    assert!(server.seen().is_empty());
}

#[test]
fn an_error_carries_what_it_was_made_with() {
    let plain = Error::new("No key.", "missing_api_key");
    assert_eq!(
        (plain.message(), plain.code()),
        ("No key.", "missing_api_key")
    );
    assert_eq!(
        (plain.status(), plain.error_type(), plain.request_id()),
        (None, None, None)
    );
    assert_eq!(plain.to_string(), "No key.");
    let kind = Some("not_found_error".to_string());
    let full = Error::new("No.", "not_found").answered(404, kind, Some("req_1".to_string()));
    assert_eq!(full.status(), Some(404));
    assert_eq!(full.error_type(), Some("not_found_error"));
    assert_eq!(full.request_id(), Some("req_1"));
    let shown = format!("{full:?}");
    assert!(shown.contains("not_found") && shown.contains("req_1") && shown.contains("404"));
}

#[test]
fn one_client_serves_many_threads() {
    shared::<Client>();
    shared::<Error>();
    let server = TestServer::open(vec![empty(), empty(), empty()]);
    let api = client(&server.url);
    thread::scope(|scope| {
        for _ in 0..3 {
            scope.spawn(|| api.emails().get("em_1").expect("an answer"));
        }
    });
    assert_eq!(server.seen().len(), 3);
}
