<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# opensend-sdk

The Ruby SDK of OpenSend, the open source email platform: send and receive email, and manage
inboxes, broadcasts, contacts, templates, automations and webhooks from Ruby 3.3 or newer.
It has no dependencies outside the standard library.

It runs on a server. In a web page, as under ruby.wasm, it refuses to start, because anyone who
opens the page could read your API key: call your own server from the page, and the SDK from
there.

## Install

```bash
gem install opensend-sdk
```

Or add `gem "opensend-sdk"` to your Gemfile and run `bundle install`. The gem is `opensend-sdk`
and the code requires `opensend`.

## Send an email

```ruby
require "opensend"

opensend = OpenSend::Client.new("os_...")

email = opensend.emails.send(
  from: "Acme <hello@mail.example.com>",
  to: "ada@example.com",
  subject: "Your receipt for November",
  html: "<p>Thanks for your order.</p>",
  idempotency_key: "order-1042",
)

puts email[:id], email[:status]
```

Every call returns what the API answered, as plain hashes with symbol keys and arrays, and
raises `OpenSend::Error` when the API refuses or the call fails.

## Settings

| Variable | Argument | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `OpenSend::Client.new(key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `base_url:` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `timeout:` | How long a call may wait for its answer, in seconds: 30 unless you change it |
| | `max_retries:` | How many times a call is tried again, from 0 to 10: 0 unless you change it |

What you pass to `OpenSend::Client.new` wins over the environment.

## Retries

With `max_retries:`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an idempotency key. Without `Retry-After` the waits grow from
half a second, up to 30 seconds. The error of the last try is raised, with `retry_after` in
seconds when the API gave one.

```ruby
opensend = OpenSend::Client.new("os_...", max_retries: 3)
```

## Every page of a list

`OpenSend.each` walks a list page by page and hands you one item at a time, for as long as you
keep asking. It takes a list call of the client and its input, with the id in the input for a
list whose address holds one, such as `OpenSend.each(opensend.templates.method(:versions), id: "tpl_...")`.
Without a block it returns an `Enumerator`, so `first(10)` asks for no page it does not need.

```ruby
require "opensend"

opensend = OpenSend::Client.new
OpenSend.each(opensend.contacts.method(:list), limit: 100) do |contact|
  puts contact[:email]
end
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```ruby
opensend = OpenSend::Client.new("os_...", base_url: "https://mail.example.com")
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com ruby app.rb
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `opensend.<group>.<action>`, such as `opensend.contacts.create(...)`. A group of two words is
  written with an underscore: `opensend.api_keys.list`.
- A call takes keyword arguments with the field names of the API, such as `from:`, `replyTo:`
  and `scheduledAt:`, or one hash of them, so the JSON it sends is what the API documents. A
  `Time` is sent as an ISO 8601 date.
- A method whose address holds an id takes the id first: `opensend.emails.get("em_...")`, or
  `opensend.runs.get("run_...", automationId: "auto_...")` when it needs more.
- `emails.send`, `emails.batch`, `events.send`, `threads.reply`, `threads.forward`,
  `drafts.create` and `drafts.send` also take `idempotency_key:`: a repeat with the same key
  answers with the first result and does nothing twice.
- Two calls and one group are named like a method every Ruby object already has, so they take
  an underscore and printing a group never calls the API: `metrics.inspect_`,
  `imports.inspect_` and `opensend.methods_.list`. `send` keeps its name, as it does on a
  socket.
- Each call is one request, and it is sent again only when you turn retries on (see Retries): `opensend.emails.send` is
  `POST /v1/emails`. The docs show every method over REST, in every SDK, as a
  command and as an MCP tool.
- The clients of a program share connections, which stay open for 30 seconds after a call, so
  only the first call waits for a new one. A call on a connection that drops is not sent again,
  and a process that was forked opens connections of its own.

## Errors

`OpenSend::Error` carries `status`, `code`, `type`, `request_id`, `retry_after` and `message`, and `cause`
holds what failed underneath. The code is the API's own when it answered, such as
`validation_error` or `not_found`, and otherwise one of these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `browser_refused` | The client was made in a web page. It runs on a server only |
| `invalid_option` | An address that is not `https`, a timeout that is not a number of seconds above 0, a `max_retries:` outside 0 to 10, or a key with a character a header cannot carry. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before` |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `cause` holds what failed |
| `timeout` | The API did not answer in time |
| `unexpected_response` | The API answered with something that is not JSON, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```ruby
begin
  opensend.domains.create(name: "mail.example.com")
rescue OpenSend::Error => error
  raise unless error.code == "domain_taken"

  puts error.message, error.status, error.request_id
end
```

## Webhooks

```ruby
event = OpenSend.verify_webhook(
  payload: request.raw_post,
  signature: request.headers[OpenSend::SIGNATURE_HEADER],
  secret: ENV.fetch("WEBHOOK_SECRET"),
)
```

It checks the raw body against the signing secret of your endpoint, refuses a delivery more
than five minutes old, and returns the event as a hash with symbol keys. That is
`request.raw_post` and `request.headers` in Rails, and `request.body.read` and
`request.get_header("HTTP_OPENSEND_SIGNATURE")` in Rack. A retry can bring the same event
twice: keep the ids of the events you handled, and skip one you have seen.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs Ruby 3.3 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/ruby

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
