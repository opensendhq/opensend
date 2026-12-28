<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# opensend-go

The Go SDK of OpenSend, the open source email platform: send and receive email, and manage
inboxes, broadcasts, contacts, templates, automations and webhooks from Go 1.26 or newer.
It has no dependencies outside the standard library.

It runs on a server. Built for a web page, as a WebAssembly program under `js`, it refuses to
start, because anyone who opens the page could read your API key: call your own server from
the page, and the SDK from there.

## Install

```bash
go get github.com/opensendhq/opensend-go
```

The package is `opensend`.

## Send an email

```go
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/opensendhq/opensend-go"
)

func main() {
	client, err := opensend.NewClient(opensend.WithAPIKey("os_..."))
	if err != nil {
		log.Fatal(err)
	}
	email, err := client.Emails.Send(context.Background(), &opensend.EmailsSendInput{
		From:           opensend.String("Acme <hello@mail.example.com>"),
		To:             "ada@example.com",
		Subject:        opensend.String("Your receipt for November"),
		HTML:           opensend.String("<p>Thanks for your order.</p>"),
		IdempotencyKey: opensend.String("order-1042"),
	})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(email.ID, email.Status)
}
```

Every call returns what the API answered as a struct, and an `*opensend.Error` when the API
refuses or the call fails.

## Settings

| Variable | Option | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `opensend.WithAPIKey(key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `opensend.WithBaseURL(address)` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `opensend.WithTimeout(duration)` | How long a call may wait for its answer: 30 seconds unless you change it |
| | `opensend.WithMaxRetries(count)` | How many times a call is tried again, from 0 to 10: 0 unless you change it |
| | `opensend.WithHTTPClient(client)` | An `*http.Client` of your own, for a proxy or a test |

What you pass to `opensend.NewClient` wins over the environment.

## Retries

With `opensend.WithMaxRetries`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an idempotency key. Without `Retry-After` the waits grow from
half a second, up to 30 seconds. A context that is canceled during a wait ends the call with `aborted`. The error of the last try is returned, with `RetryAfter` in
seconds when the API gave one.

```go
client, err := opensend.NewClient(opensend.WithMaxRetries(3))
```

## Every page of a list

`opensend.Each` walks a list page by page in a `range` loop and hands you one item at a time,
for as long as the loop runs. Give it the type of an item, the list call and its input: Go
checks that the call is a list and that the type is its item. For a list whose call takes an id
first, pass a function that adds it, and an input with `Before` ends the loop with
`invalid_option`.

```go
for contact, err := range opensend.Each[opensend.ContactsListOutputData](ctx, client.Contacts.List, nil) {
	if err != nil {
		return err
	}
	fmt.Println(contact.Email)
}
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```go
client, err := opensend.NewClient(
	opensend.WithAPIKey("os_..."),
	opensend.WithBaseURL("https://mail.example.com"),
)
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com go run .
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `client.<Group>.<Action>(ctx, ...)`, such as `client.Contacts.Create(ctx, ...)`. The words are
  those of the method list, in the case Go exports them, with Go's initialisms:
  `client.APIKeys.List`, a field `ID` or `HTML`.
- The first argument is a `context.Context`. A call whose context is canceled, or reaches its
  deadline, before the API answers ends with the code `aborted`.
- A method whose address holds an id takes the id next: `client.Emails.Get(ctx, "em_...")`.
- The input is a pointer to a struct named after the call, such as `*opensend.EmailsSendInput`,
  with the field names of the API in its JSON tags. The answer is a struct named the same way,
  such as `*opensend.EmailsSendOutput`. Nested objects are structs named after their place, such
  as `opensend.EmailsSendInputAttachments`.
- A field you may leave out is a pointer, a slice or a map, and stays out of the request while it
  is `nil`: write a value with `opensend.String`, `opensend.Int`, `opensend.Float` or
  `opensend.Bool`. A field that may also be `null` is an `opensend.Nullable[T]`: left empty it is
  not sent, `opensend.Null[T]()` sends `null` and `opensend.NewNullable(value)` sends the value.
  Read it with `Get`.
- A field that takes several kinds of value, such as a recipient that is one address or a list,
  is `any`, and a free-form object is `map[string]any`. Encoding an answer with `encoding/json`
  gives back the JSON the API sent.
- `emails.send`, `emails.batch`, `events.send`, `threads.reply`, `threads.forward`,
  `drafts.create` and `drafts.send` take an `IdempotencyKey`: a repeat with the same key answers
  with the first result and does nothing twice.
- Each call is one request, and it is sent again only when you turn retries on (see Retries).
  `client.Emails.Send` is `POST /v1/emails`. The docs show every method over REST, in every SDK,
  as a command and as an MCP tool.
- The clients of a program share connections, which stay open for 30 seconds after a call, so
  only the first call waits for a new one. When a connection drops, Go may ask for a read again,
  and a call that changes something is never sent twice. No redirect is followed. An
  `*http.Client` of your own keeps its transport, with its redirects turned off.
- A client is safe to share between goroutines: make one and use it everywhere.

## Errors

`*opensend.Error` carries `Status`, `Code`, `Type`, `RequestID`, `RetryAfter` and `Message`, and `Cause` holds
what failed underneath, which `errors.Is` and `errors.As` reach. The code is the API's own when
it answered, such as `validation_error` or `not_found`, and otherwise one of these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `browser_refused` | The client was made in a web page. It runs on a server only |
| `invalid_option` | An address that is not `https`, a timeout that is not above 0, a `WithMaxRetries` outside 0 to 10, or a key with a character a header cannot carry. `Each` says the same when its input has `Before` |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `Cause` holds what failed |
| `timeout` | The API did not answer in time |
| `aborted` | The context of the call was canceled, or reached its deadline, before the API answered or while the client waited to try again |
| `unexpected_response` | The API answered with something that is not JSON, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```go
_, err := client.Domains.Create(ctx, &opensend.DomainsCreateInput{Name: "mail.example.com"})
var failed *opensend.Error
if errors.As(err, &failed) && failed.Code == "domain_taken" {
	fmt.Println(failed.Message, failed.Status, failed.RequestID)
}
```

## Webhooks

```go
func handle(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	event, err := opensend.VerifyWebhook(body, r.Header.Get(opensend.SignatureHeader), os.Getenv("WEBHOOK_SECRET"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	fmt.Println(event.Type, event.Data["emailId"])
}
```

It checks the raw body against the signing secret of your endpoint, refuses a delivery more
than five minutes old (`opensend.WithTolerance` changes that), and returns the event. A retry
can bring the same event twice: keep the ids of the events you handled, and skip one you have
seen.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs Go 1.26 or newer.

The package's page on pkg.go.dev lists every type and call with its signature, and no
descriptions: the code carries none, and the docs describe it.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/go

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
