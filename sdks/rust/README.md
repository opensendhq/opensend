<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# OpenSend

The Rust SDK of OpenSend, the open source email platform: send and receive email, and manage
inboxes, broadcasts, contacts, templates, automations and webhooks from Rust 1.88 or newer.
Its calls block until the API answers, so it needs no async runtime.

It runs on a server, where your API key stays out of reach of the people who open your pages.

## Install

```sh
cargo add opensend
```

## Send an email

```rust,no_run
use opensend::{json, Client, Error};

fn main() -> Result<(), Error> {
    let opensend = Client::with_key("os_...")?;

    let email = opensend.emails().send_idempotent(
        json!({
            "from": "Acme <hello@mail.example.com>",
            "to": "ada@example.com",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
        }),
        "order-1042",
    )?;

    println!("{} {}", email["id"], email["status"]);
    Ok(())
}
```

Every call returns what the API answered, as a `serde_json::Value` with the field names of the
API as keys, or an `opensend::Error` when the API refuses or the call fails.

## Settings

| Variable | Option | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `Client::with_key(key)`, or `.api_key(key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `.base_url(url)` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `.timeout(duration)` | How long a call may take in all, as a `Duration`: 30 seconds unless you change it |
| | `.max_retries(count)` | How many times a call is tried again, from 0 to 10: 0 unless you change it |

`Client::new()` reads both from the environment, and what you give `Client::builder()` wins over
it. A client keeps nothing between calls and is `Send`, `Sync` and `Clone`, so build one and
share it.

## Retries

With `.max_retries(count)`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an idempotency key. Without `Retry-After` the waits grow from
half a second, up to 30 seconds. A wait blocks the thread, as a call does. The error of the last try is returned, with `retry_after()` in
seconds when the API gave one.

```rust,no_run
use opensend::{Client, Error};

fn main() -> Result<(), Error> {
    let opensend = Client::builder().api_key("os_...").max_retries(3).build()?;

    println!("{}", opensend.max_retries());
    Ok(())
}
```

## Every page of a list

`opensend::each` walks a list page by page and hands you one item at a time, as an `Iterator`
that asks for the next page only when you get there. It takes a function that makes a list call
of the client with the input it is given, and the input. Each item is a `Result`, and after an
error the iterator ends.

```rust,no_run
use opensend::{each, json, Client, Error};

fn main() -> Result<(), Error> {
    let opensend = Client::new()?;

    for contact in each(|input| opensend.contacts().list(input), json!({"limit": 100})) {
        println!("{}", contact?["email"]);
    }
    Ok(())
}
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```rust,no_run
use opensend::{Client, Error};

fn main() -> Result<(), Error> {
    let opensend = Client::builder()
        .api_key("os_...")
        .base_url("https://mail.example.com")
        .build()?;

    println!("{}", opensend.base_url());
    Ok(())
}
```

Or keep it out of the code:

```sh
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com cargo run
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `opensend.<group>().<action>(...)`, such as `opensend.contacts().create(...)`. The words are
  those of the method list, in the case Rust writes them: `opensend.api_keys().list(None)`.
- A call takes one `serde_json::Value` that holds an object, with the field names of the API,
  such as `from`, `replyTo` and `scheduledAt`, so the JSON it sends is what the API documents.
  Build it with `json!`, which the crate hands on as `opensend::json`, or with
  `serde_json::to_value` from a type of your own.
- Where the input may be left out, the call takes `None` in its place:
  `opensend.emails().list(None)`, or `opensend.emails().list(json!({"limit": 10}))`.
- An answer is a `Value`: `email["id"]` is a value, and `email["id"].as_str()` its text. A
  field that is not there reads as null.
- A method whose address holds an id takes the id first: `opensend.emails().get("em_...")`, or
  `opensend.runs().get("run_...", json!({"automationId": "auto_..."}))` when it needs more.
- `emails().send_idempotent`, `emails().batch_idempotent`, `events().send_idempotent`,
  `threads().reply_idempotent`, `threads().forward_idempotent`, `drafts().create_idempotent` and
  `drafts().send_idempotent` take an idempotency key after the input: a repeat with the same key
  answers with the first result and does nothing twice.
- A call blocks its thread until the API answers. In async code, run it where blocking is
  allowed, such as `tokio::task::spawn_blocking`.
- Each call is one request, and it is sent again only when you turn retries on (see Retries):
  `opensend.emails().send` is `POST /v1/emails`. The docs show every method over REST, in every
  SDK, as a command and as an MCP tool.
- A client and its clones share connections, which stay open for 30 seconds after a call, so make
  one client and clone it. A call on a connection that drops is not sent again.
- The client never prints its key: `{:?}` shows the address and the timeout alone.

## Errors

`opensend::Error` carries `code()`, `status()`, `error_type()`, `request_id()` and `retry_after()`, with the
sentence in `message()`, which is also what it prints, and `source()` holds what failed
underneath. The code is the API's own when it answered, such as `validation_error` or
`not_found`, and otherwise one of these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `invalid_option` | An address that is not `https`, a timeout that is not above 0, a `max_retries` above 10, a key or an idempotency key with a character a header cannot carry, or an input that is not a JSON object. `each` says the same when it is given something that is not a list call of the client, or a list input with `before` |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `source()` holds what failed |
| `timeout` | The API did not answer in time |
| `unexpected_response` | The API answered with something that is not a JSON object, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```rust,no_run
use opensend::{json, Client, Error};

fn main() -> Result<(), Error> {
    let opensend = Client::new()?;

    match opensend.domains().create(json!({"name": "mail.example.com"})) {
        Err(error) if error.code() == "domain_taken" => {
            let status = error.status().unwrap_or_default();
            println!("{error} {status} {}", error.request_id().unwrap_or_default());
        }
        other => {
            other?;
        }
    }
    Ok(())
}
```

## Webhooks

```rust,no_run
use opensend::{webhook, Error, Value};

fn received(body: &[u8], signature: &str) -> Result<Value, Error> {
    let secret = std::env::var("WEBHOOK_SECRET").unwrap_or_default();
    webhook::verify(body, signature, &secret)
}
```

Give it the raw body, as bytes or as text, and the `opensend-signature` header, whose name is
`webhook::SIGNATURE_HEADER`. It checks the body against the signing secret of your endpoint,
refuses a delivery more than five minutes old, and returns the event as a `Value`.
`webhook::verify_with` takes the tolerance and the clock too. A retry can bring the same event
twice: keep the ids of the events you handled, and skip one you have seen.

## What it installs

Four crates and what they need: `ureq` for HTTPS, with rustls and the certificate roots it
ships, `serde_json` for the values, and `hmac` with `sha2` for the webhook check. The TLS
library builds with a C compiler, which `cargo` finds on its own where one is installed.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs Rust 1.88 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/rust

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
