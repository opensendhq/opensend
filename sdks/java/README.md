<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# sh.opensend:opensend

The Java SDK of OpenSend, the open source email platform: send and receive email, and manage
inboxes, broadcasts, contacts, templates, automations and webhooks from Java 17 or newer.
It has no dependency: it uses the HTTP client of the JDK.

It runs on a server, where your API key stays out of reach of the people who open your pages.

## Install

```xml
<dependency>
    <groupId>sh.opensend</groupId>
    <artifactId>opensend</artifactId>
    <version>1.3.0</version>
</dependency>
```

With Gradle it is `implementation("sh.opensend:opensend:1.3.0")`.

## Send an email

```java
import java.util.Map;
import sh.opensend.Body;
import sh.opensend.OpenSend;

OpenSend opensend = new OpenSend("os_...");

Map<String, Object> email = opensend.emails().send(
    Body.of(
        "from", "Acme <hello@mail.example.com>",
        "to", "ada@example.com",
        "subject", "Your receipt for November",
        "html", "<p>Thanks for your order.</p>"
    ),
    "order-1042"
);

System.out.println(email.get("id") + " " + email.get("status"));
```

Every call returns what the API answered, as a `Map<String, Object>` with the field names of
the API as keys, and throws `OpenSendException` when the API refuses or the call fails.

## Settings

| Variable | Setting | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `new OpenSend(key)`, or `apiKey(key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `baseUrl(address)` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `timeout(duration)` | How long a call may take in all, as a `Duration`: 30 seconds unless you change it |
| | `maxRetries(count)` | How many times a call is tried again, from 0 to 10: 0 unless you change it |

`new OpenSend()` reads both from the environment, and what you give `OpenSend.builder()` wins
over it. A client keeps nothing between calls, so build one and share it.

## Retries

With `maxRetries`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an idempotency key. Without `Retry-After` the waits grow from
half a second, up to 30 seconds. Interrupting the thread during a wait ends the call with `aborted`. The error of the last try is thrown, with `retryAfter()` in
seconds when the API gave one.

```java
OpenSend opensend = OpenSend.builder().apiKey("os_...").maxRetries(3).build();
```

## Every page of a list

`OpenSend.each` walks a list page by page and hands you one item at a time, for as long as the
loop asks. It takes a list call of the client and its input, as an `Iterable` that asks for the
next page only when the loop gets there. For a list whose address holds an id, pass a function
that adds it: `input -> opensend.templates().versions("tpl_...", input)`.

```java
for (Map<String, Object> contact : OpenSend.each(opensend.contacts()::list, Body.of("limit", 100))) {
    System.out.println(contact.get("email"));
}
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```java
OpenSend opensend = OpenSend.builder()
    .apiKey("os_...")
    .baseUrl("https://mail.example.com")
    .build();
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com java -jar app.jar
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `opensend.<group>().<action>(...)`, such as `opensend.contacts().create(...)`. A group of two
  words keeps the name of the method list: `opensend.apiKeys().list()`.
- A call takes one `Map<String, Object>` with the field names of the API, such as `from`,
  `replyTo` and `scheduledAt`, so the JSON it sends is what the API documents.
  `Body.of(name, value, ...)` builds one in the order you write it and takes `null` values. An
  `Instant`, an `OffsetDateTime`, a `ZonedDateTime` and a `Date` are sent as an ISO 8601 date,
  and a `byte[]` as Base64.
- An answer holds a `Map` for an object, a `List` for a list, a `Long` for a whole number and a
  `Double` for any other number.
- A method whose address holds an id takes the id first: `opensend.emails().get("em_...")`, or
  `opensend.runs().get("run_...", Body.of("automationId", "auto_..."))` when it needs more.
- `emails().send`, `emails().batch`, `events().send`, `threads().reply`, `threads().forward`,
  `drafts().create` and `drafts().send` also take an idempotency key as their last argument: a
  repeat with the same key answers with the first result and does nothing twice.
- Each call is one request, and the client never does a thing twice: it sends a call that
  changes something again only with retries on and an idempotency key (see Retries).
  `opensend.emails().send` is `POST /v1/emails`. The docs show every method over REST, in
  every SDK, as a command and as an MCP tool.
- The client never prints its key: `toString()` shows the address and the timeout alone.

## Errors

`OpenSendException` is unchecked and carries `code()`, `status()`, `type()`, `requestId()` and `retryAfter()`,
with the sentence in `getMessage()`, and `getCause()` holds what failed underneath. The code is
the API's own when it answered, such as `validation_error` or `not_found`, and otherwise one of
these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `invalid_option` | An address that is not `https`, a timeout that is not a duration above 0, a `maxRetries` outside 0 to 10, or a key with a character a header cannot carry. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before` |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `getCause()` holds what failed |
| `timeout` | The API did not answer in time |
| `aborted` | The thread was interrupted before the API answered or while the client waited to try again |
| `unexpected_response` | The API answered with something that is not a JSON object, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```java
import sh.opensend.OpenSendException;

try {
    opensend.domains().create(Body.of("name", "mail.example.com"));
} catch (OpenSendException error) {
    if (!error.code().equals("domain_taken")) {
        throw error;
    }

    System.out.println(error.getMessage() + " " + error.status() + " " + error.requestId());
}
```

## Webhooks

```java
import java.util.Map;
import sh.opensend.Webhook;

Map<String, Object> event = Webhook.verify(body, signature, System.getenv("WEBHOOK_SECRET"));
```

Give it the raw body and the `opensend-signature` header, whose name is
`Webhook.SIGNATURE_HEADER`. It checks the body against the signing secret of your endpoint,
refuses a delivery more than five minutes old, and returns the event as a map. A retry can
bring the same event twice: keep the ids of the events you handled, and skip one you have seen.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs Java 17 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/java

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
