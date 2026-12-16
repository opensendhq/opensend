use serde_json::json;

use crate::tests::server::{Answer, TestServer};
use crate::text::http_date_seconds;
use crate::{Client, Error};

const KEY: &str = "os_test_key";
const BUSY: &str = r#"{"error":{"code":"busy","message":"Busy."}}"#;

fn busy(status: u16) -> Answer {
    Answer::text(status, BUSY).header("Retry-After", "0")
}

fn client(url: &str, max_retries: u32) -> Client {
    Client::builder()
        .api_key(KEY)
        .base_url(url)
        .max_retries(max_retries)
        .build_with(&|_| None)
        .expect("a client")
}

fn verbs_of(server: &TestServer) -> Vec<String> {
    server.seen().into_iter().map(|seen| seen.verb).collect()
}

fn refused<T: std::fmt::Debug>(result: Result<T, Error>) -> Error {
    result.expect_err("a refusal")
}

#[test]
fn sends_a_call_once_unless_asked() {
    let server = TestServer::open(vec![busy(503)]);
    let error = refused(client(&server.url, 0).domains().list(None));
    assert_eq!((error.status(), server.seen().len()), (Some(503), 1));
}

#[test]
fn tries_a_refusal_for_going_too_fast_again_after_the_wait_it_names() {
    let list = Answer::json(json!({"object": "list", "data": [], "total": 0, "hasMore": false}));
    let server = TestServer::open(vec![busy(429), busy(429), list]);
    let answer = client(&server.url, 2).domains().list(None).expect("a list");
    assert_eq!(answer["object"], "list");
    assert_eq!(verbs_of(&server), ["GET", "GET", "GET"]);
}

#[test]
fn gives_up_after_the_last_try_with_the_wait_the_api_named() {
    let server = TestServer::open(vec![busy(429), busy(429), busy(429)]);
    let error = refused(client(&server.url, 2).domains().list(None));
    assert_eq!(
        (error.status(), error.retry_after(), server.seen().len()),
        (Some(429), Some(0), 3)
    );
}

#[test]
fn never_tries_a_write_again_after_a_server_error_without_an_idempotency_key() {
    let server = TestServer::open(vec![busy(500)]);
    let sent = client(&server.url, 3)
        .domains()
        .create(json!({"name": "mail.example.com"}));
    assert_eq!(
        (refused(sent).status(), server.seen().len()),
        (Some(500), 1)
    );
}

#[test]
fn tries_a_write_with_an_idempotency_key_again() {
    let server = TestServer::open(vec![busy(500), Answer::json(json!({"id": "em_1"}))]);
    client(&server.url, 3)
        .emails()
        .send_idempotent(json!({"to": "b@example.com"}), "order-1")
        .expect("a send");
    assert_eq!(verbs_of(&server), ["POST", "POST"]);
    assert_eq!(server.seen()[1].headers["idempotency-key"], "order-1");
    let server = TestServer::open(vec![busy(502), Answer::json(json!({"id": "em_1"}))]);
    client(&server.url, 1)
        .emails()
        .send(json!({"to": "b@example.com", "idempotencyKey": "order-2"}))
        .expect("a send");
    assert_eq!(verbs_of(&server), ["POST", "POST"]);
}

#[test]
fn reads_retry_after_as_seconds_or_as_a_date() {
    assert_eq!(
        http_date_seconds("Sun, 06 Nov 1994 08:49:37 GMT"),
        Some(784_111_777)
    );
    assert_eq!(http_date_seconds("Sun, 06 Nov 1994 08:49:37 UTC"), None);
    assert_eq!(http_date_seconds("06 Nov 1994"), None);
    let server = TestServer::open(vec![
        Answer::text(429, BUSY).header("Retry-After", "Fri, 01 Jan 2100 00:00:00 GMT"),
        Answer::text(503, BUSY).header("Retry-After", "Wed, 21 Oct 2015 07:28:00 GMT"),
        Answer::text(500, BUSY),
    ]);
    let opensend = client(&server.url, 0);
    let far = refused(opensend.domains().list(None)).retry_after();
    assert!(
        far.is_some_and(|seconds| seconds > 2_000_000_000),
        "{far:?}"
    );
    assert_eq!(
        refused(opensend.domains().list(None)).retry_after(),
        Some(0)
    );
    assert_eq!(refused(opensend.domains().list(None)).retry_after(), None);
}

#[test]
fn refuses_a_number_of_tries_above_ten() {
    let built = Client::builder()
        .api_key(KEY)
        .max_retries(11)
        .build_with(&|_| None);
    assert_eq!(refused(built).code(), "invalid_option");
    let server = TestServer::open(Vec::new());
    assert_eq!(client(&server.url, 0).max_retries(), 0);
    assert_eq!(client(&server.url, 10).max_retries(), 10);
    let plain = Client::builder()
        .api_key(KEY)
        .build_with(&|_| None)
        .expect("a client");
    assert_eq!(plain.max_retries(), 0);
}
