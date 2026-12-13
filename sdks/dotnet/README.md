<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# OpenSend

The .NET SDK of OpenSend, the open source email platform: send and receive email, and manage
broadcasts, contacts, templates, automations and webhooks from .NET 8 or newer. It has no
dependency.

It runs on a server, where your API key stays out of reach of the people who open your pages.

## Install

```bash
dotnet add package OpenSend
```

## Send an email

```csharp
using OpenSend;

var opensend = new OpenSendClient("os_...");

var email = await opensend.Emails.SendAsync(
    new Body
    {
        ["from"] = "Acme <hello@mail.example.com>",
        ["to"] = "ada@example.com",
        ["subject"] = "Your receipt for November",
        ["html"] = "<p>Thanks for your order.</p>",
    },
    idempotencyKey: "order-1042");

Console.WriteLine($"{email["id"]} {email["status"]}");
```

Every call returns what the API answered, as a `JsonObject` with the field names of the API as
keys, and throws `OpenSendException` when the API refuses or the call fails.

## Settings

| Variable | Option | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `new OpenSendClient(key)`, or `ApiKey` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `BaseUrl` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `Timeout` | How long a call may take in all, as a `TimeSpan`: 30 seconds unless you change it |

`new OpenSendClient()` reads both from the environment, and what you give in
`new OpenSendOptions { ... }` wins over it. A client keeps nothing between calls, so build one
and share it.

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```csharp
var opensend = new OpenSendClient(new OpenSendOptions
{
    ApiKey = "os_...",
    BaseUrl = "https://mail.example.com",
});
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com dotnet run
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `opensend.<Group>.<Action>Async(...)`, such as `opensend.Contacts.CreateAsync(...)`. The words
  are those of the method list, in the case C# writes them: `opensend.ApiKeys.ListAsync()`.
- A call takes one `Body`, or any `IReadOnlyDictionary<string, object?>`, with the field names
  of the API, such as `from`, `replyTo` and `scheduledAt`, so the JSON it sends is what the API
  documents. A `Body` keeps the order you write it in. A `DateTimeOffset` and a `DateTime` are
  sent as an ISO 8601 date, and a `byte[]` as Base64.
- An answer is a `JsonObject` of `System.Text.Json.Nodes`: `email["id"]` is a node, and
  `(string?)email["id"]` or `email["id"]!.GetValue<string>()` its value.
- A method whose address holds an id takes the id first: `opensend.Emails.GetAsync("em_...")`,
  or `opensend.Runs.GetAsync("run_...", new Body { ["automationId"] = "auto_..." })` when it
  needs more.
- `Emails.SendAsync`, `Emails.BatchAsync` and `Events.SendAsync` also take `idempotencyKey:`: a
  repeat with the same key answers with the first result and sends nothing twice.
- Every call takes a `CancellationToken` last.
- Each call is one request on a connection of its own, and the client never retries it:
  `opensend.Emails.SendAsync` is `POST /v1/emails`. The docs show every method over REST, in
  every SDK, as a command and as an MCP tool.
- The client never prints its key: `ToString()` shows the address and the timeout alone.

## Errors

`OpenSendException` carries `Code`, `Status`, `Type` and `RequestId`, with the sentence in
`Message`, and `InnerException` holds what failed underneath. The code is the API's own when it
answered, such as `validation_error` or `not_found`, and otherwise one of these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `invalid_option` | An address that is not `https`, a timeout that is not a time span above 0, or a key with a character a header cannot carry |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `InnerException` holds what failed |
| `timeout` | The API did not answer in time |
| `aborted` | The cancellation token was cancelled before the API answered |
| `unexpected_response` | The API answered with something that is not a JSON object, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```csharp
try
{
    await opensend.Domains.CreateAsync(new Body { ["name"] = "mail.example.com" });
}
catch (OpenSendException error) when (error.Code == "domain_taken")
{
    Console.WriteLine($"{error.Message} {error.Status} {error.RequestId}");
}
```

## Webhooks

```csharp
var received = Webhook.Verify(body, signature, Environment.GetEnvironmentVariable("WEBHOOK_SECRET"));
```

Give it the raw body and the `opensend-signature` header, whose name is
`Webhook.SignatureHeader`. It checks the body against the signing secret of your endpoint,
refuses a delivery more than five minutes old, and returns the event as a `JsonObject`. A retry
can bring the same event twice: keep the ids of the events you handled, and skip one you have
seen.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs .NET 8 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/dotnet

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
