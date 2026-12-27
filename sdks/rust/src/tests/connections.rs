use std::thread;
use std::time::Duration;

use serde_json::{json, Value};

use crate::tests::keep_alive::KeepAliveServer;
use crate::{Client, Error};

const KEY: &str = "os_test_key";
const ANY: usize = usize::MAX;

type Call = fn(&Client) -> Result<Value, Error>;

const CALLS: [(&str, Call); 4] = [
    ("a read", |client| client.emails().get("em_1")),
    ("a send", |client| client.emails().send(mail())),
    ("a send with a key", |client| {
        client.emails().send_idempotent(mail(), "once")
    }),
    ("a removal", |client| client.webhooks().remove("wh_1")),
];

fn mail() -> Value {
    json!({"from": "a@example.com", "to": "b@example.com", "subject": "Hi"})
}

fn client(url: &str) -> Client {
    Client::builder()
        .api_key(KEY)
        .base_url(url)
        .build_with(&|_| None)
        .expect("a client")
}

#[test]
fn a_client_and_its_clones_share_one_connection() {
    let server = KeepAliveServer::open(ANY, ANY);
    let client = client(&server.url);
    for (name, call) in CALLS {
        call(&client).expect(name);
        call(&client.clone()).expect(name);
    }
    assert_eq!(server.seen(), (8, 1));
}

#[test]
fn a_call_on_a_connection_that_drops_is_never_sent_again() {
    for (name, call) in CALLS {
        let server = KeepAliveServer::open(1, ANY);
        let client = client(&server.url);
        client.workspace().get().expect("the first call");
        let error = call(&client).expect_err(name);
        assert_eq!(error.code(), "network_error", "{name}");
        assert_eq!(server.seen(), (2, 1), "{name}");
    }
}

#[test]
fn a_connection_the_server_closed_is_not_used_again() {
    let server = KeepAliveServer::open(ANY, 1);
    let client = client(&server.url);
    for (name, call) in CALLS {
        call(&client).expect(name);
        thread::sleep(Duration::from_millis(20));
    }
    assert_eq!(server.seen(), (4, 4));
}

#[test]
fn threads_get_their_own_answers() {
    let server = KeepAliveServer::open(ANY, ANY);
    let client = client(&server.url);
    thread::scope(|scope| {
        for number in 0..16 {
            let client = &client;
            scope.spawn(move || {
                for call in 0..40 {
                    let id = format!("em_{number}_{call}");
                    let answer = client.emails().get(&id).expect("an answer");
                    assert_eq!(answer["path"], format!("/v1/emails/{id}"));
                }
            });
        }
    });
    let (requests, connections) = server.seen();
    assert_eq!(requests, 640);
    assert!(connections <= 160, "{connections} connections");
}
