use serde_json::{json, Value};

use crate::tests::server::{Answer, TestServer};
use crate::{each, Client, Error};

const KEY: &str = "os_test_key";

fn client(url: &str) -> Client {
    Client::builder()
        .api_key(KEY)
        .base_url(url)
        .build_with(&|_| None)
        .expect("a client")
}

fn page(ids: &[&str], more: Value) -> Answer {
    let data: Vec<Value> = ids
        .iter()
        .map(|id| json!({"object": "contact", "id": id}))
        .collect();
    let mut body = json!({"object": "list", "data": data});
    if let (Some(object), Some(extra)) = (body.as_object_mut(), more.as_object()) {
        object.extend(extra.clone());
    }
    Answer::json(body)
}

fn ids_of(items: impl Iterator<Item = Result<Value, Error>>) -> Result<Vec<String>, Error> {
    items
        .map(|item| item.map(|held| held["id"].as_str().unwrap_or_default().to_string()))
        .collect()
}

fn paths_of(server: &TestServer) -> Vec<String> {
    server.seen().into_iter().map(|seen| seen.path).collect()
}

#[test]
fn walks_a_list_by_the_id_of_the_last_item() {
    let server = TestServer::open(vec![
        page(&["ct_1", "ct_2"], json!({"hasMore": true})),
        page(&["ct_3"], json!({"hasMore": false})),
    ]);
    let opensend = client(&server.url);
    let walked = ids_of(each(
        |input| opensend.contacts().list(input),
        json!({"limit": 2, "q": "ada"}),
    ));
    assert_eq!(walked.expect("every contact"), ["ct_1", "ct_2", "ct_3"]);
    assert_eq!(
        paths_of(&server),
        [
            "/v1/contacts?limit=2&q=ada",
            "/v1/contacts?after=ct_2&limit=2&q=ada"
        ]
    );
}

#[test]
fn starts_at_an_offset_once_and_goes_on_by_the_id_of_the_last_item() {
    let server = TestServer::open(vec![
        page(&["ct_3", "ct_4"], json!({"hasMore": true})),
        page(&["ct_5"], json!({"hasMore": false})),
    ]);
    let opensend = client(&server.url);
    let walked = ids_of(each(
        |input| opensend.contacts().list(input),
        json!({"limit": 2, "offset": 2}),
    ));
    assert_eq!(walked.expect("every contact"), ["ct_3", "ct_4", "ct_5"]);
    assert_eq!(
        paths_of(&server),
        [
            "/v1/contacts?limit=2&offset=2",
            "/v1/contacts?after=ct_4&limit=2"
        ]
    );
}

#[test]
fn walks_the_suppressions_by_the_cursor_each_page_names() {
    let server = TestServer::open(vec![
        page(&["sup_1"], json!({"hasMore": true, "next": "n1"})),
        page(&["sup_2"], json!({"hasMore": false, "next": null})),
    ]);
    let opensend = client(&server.url);
    let walked = ids_of(each(|input| opensend.suppressions().list(input), None));
    assert_eq!(walked.expect("every suppression"), ["sup_1", "sup_2"]);
    assert_eq!(
        paths_of(&server),
        [
            "/v1/suppressions?limit=100",
            "/v1/suppressions?cursor=n1&limit=100"
        ]
    );
}

#[test]
fn walks_a_list_with_no_cursor_by_offset() {
    let server = TestServer::open(vec![
        page(&["v_1", "v_2"], json!({"hasMore": true})),
        page(&["v_3"], json!({"hasMore": true})),
        page(&[], json!({})),
    ]);
    let opensend = client(&server.url);
    let walked = ids_of(each(
        |input| opensend.templates().versions("tpl_1", input),
        json!({"limit": 2}),
    ));
    assert_eq!(walked.expect("every version"), ["v_1", "v_2", "v_3"]);
    assert_eq!(
        paths_of(&server),
        [
            "/v1/templates/tpl_1/versions?limit=2",
            "/v1/templates/tpl_1/versions?limit=2&offset=2",
            "/v1/templates/tpl_1/versions?limit=2&offset=3",
        ]
    );
}

#[test]
fn asks_for_the_next_page_only_when_the_loop_gets_there() {
    let server = TestServer::open(vec![
        page(&["ct_1", "ct_2"], json!({"hasMore": true})),
        page(&["ct_3"], json!({"hasMore": false})),
    ]);
    let opensend = client(&server.url);
    let mut pages = each(|input| opensend.contacts().list(input), None);
    assert!(server.seen().is_empty());
    let first = pages.next().expect("an item").expect("a contact");
    assert_eq!(first["id"], "ct_1");
    assert_eq!(paths_of(&server), ["/v1/contacts?limit=100"]);
}

#[test]
fn refuses_what_is_not_a_list_and_sends_nothing() {
    let server = TestServer::open(Vec::new());
    let opensend = client(&server.url);
    let code =
        |result: Result<Vec<String>, Error>| result.expect_err("a refusal").code().to_string();
    assert_eq!(
        code(ids_of(each(
            |_| opensend
                .domains()
                .create(json!({"name": "mail.example.com"})),
            None
        ))),
        "invalid_option"
    );
    assert_eq!(
        code(ids_of(each(
            |input| opensend.contacts().list(input),
            json!({"before": "ct_9"})
        ))),
        "invalid_option"
    );
    assert_eq!(
        code(ids_of(each(|_| Ok(json!({"data": []})), None))),
        "invalid_option"
    );
    assert_eq!(
        code(ids_of(each(
            |input| opensend.contacts().list(input),
            json!([1])
        ))),
        "invalid_option"
    );
    assert!(server.seen().is_empty());
}
