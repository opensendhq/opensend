<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# @open-send/sdk

The TypeScript SDK of OpenSend, the open source email platform: send and receive email, and
manage inboxes, broadcasts, contacts, templates, automations and webhooks from Node.js, Bun, Deno
and edge runtimes. It has no dependencies.

It runs on a server. In a web page it refuses to start, because anyone who opens the page could
read your API key: call your own server from the page, and the SDK from there.

## Install

```bash
npm install @open-send/sdk
```

`bun add @open-send/sdk`, `pnpm add @open-send/sdk` and
`deno add npm:@open-send/sdk` work the same way.

## Send an email

```ts
import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend('os_...')

const email = await opensend.emails.send(
  {
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  },
  { idempotencyKey: 'order-1042' },
)

console.log(email.id, email.status)
```

Every call returns what the API answered, and throws `OpenSendError` when the API refuses or
the call fails.

## Settings

| Variable | Option | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `new OpenSend(key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `baseUrl` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `timeoutMs` | How long a call may take: 30 seconds unless you change it |
| | `maxRetries` | How many times a call is tried again, from 0 to 10: 0 unless you change it |
| | `fetch` | A fetch of your own, for tests or a proxy. It must honour `init.signal`, or a timeout cannot stop it |

What you pass to `new OpenSend()` wins over the environment.

## Retries

With `maxRetries`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an `idempotencyKey`. Without `Retry-After` the waits grow from
half a second, and a `signal` you pass stops the wait. The error of the last try is thrown,
with `retryAfter` in seconds when the API gave one.

```ts
const client = new OpenSend(process.env.OPENSEND_API_KEY, { maxRetries: 3 })
```

## Every page of a list

`each()` walks a list page by page and hands you one item at a time, for as long as you
keep asking.

```ts
import { OpenSend, each } from '@open-send/sdk'

const client = new OpenSend()
for await (const contact of each(client.contacts.list, { limit: 100 })) {
  console.log(contact.email)
}
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```ts
const opensend = new OpenSend('os_...', { baseUrl: 'https://mail.example.com' })
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com node app.js
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`). The command line, `@open-send/cli`, takes the same
address with `opensend login --api-url https://mail.example.com` and reads the same two
variables.

## Calls

- There is one call for each method an API key may call, written `opensend.<group>.<action>`,
  such as `opensend.contacts.create(...)`. The inputs and the answers are typed from the API's
  own schemas, and your editor shows the description of every field.
- Each call is one request: `opensend.emails.send()` is `POST /v1/emails`. Your editor shows
  the request of every call and links its page in the docs, where the same method is also
  shown over REST, as a command and as an MCP tool.
- A method whose address holds an id takes the id first: `opensend.emails.get('em_...')`, or
  `opensend.runs.get('run_...', { automationId: 'auto_...' })` when it needs more.
- Every call takes `{ signal, timeoutMs }` as its last argument: an `AbortSignal` can give it
  up, and `timeoutMs` sets how long this one call may take, in place of the client's.
  `emails.send`, `emails.batch`, `events.send`, `threads.reply`, `threads.forward`,
  `drafts.create` and `drafts.send` also take `{ idempotencyKey }`: a repeat with the same key
  answers with the first result and does nothing twice.

## Errors

`OpenSendError` carries `status`, `code`, `type`, `requestId` and `cause`. The code is the
API's own when it answered, such as `validation_error` or `not_found`, and otherwise one of
these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `browser_refused` | The client was made in a web page. It runs on a server only |
| `invalid_option` | An address that is not `https`, a timeout that is not whole milliseconds, or a key with a character a header cannot carry |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `cause` holds what failed |
| `timeout` | The API did not answer in time |
| `aborted` | Your signal gave the call up |
| `unexpected_response` | The API answered with something that is not JSON, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

## Webhooks

```ts
import { OPENSEND_SIGNATURE_HEADER, verifyWebhook } from '@open-send/sdk'

const event = await verifyWebhook({
  payload: rawBody,
  signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),
  secret: process.env.OPENSEND_WEBHOOK_SECRET ?? '',
})
```

It checks the raw body against the signing secret of your endpoint, refuses a delivery more
than five minutes old, and answers with the event. A retry can bring the same event twice:
keep the ids of the events you handled, and skip one you have seen.

## Types

`OpenSendInputs` and `OpenSendOutputs` name the input and the answer of every call, such as
`OpenSendInputs['emails']['send']`, and `OpenSend` is the type of a client. The types use the
fetch types (`Request`, `Response`, `AbortSignal`): TypeScript's `DOM` library has them, and so
does `@types/node` 20.10 or newer.

An app that loads both the ES module and the CommonJS build has two `OpenSendError` classes:
check `error.name === 'OpenSendError'` there instead of `instanceof`.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes them. The hosted API keeps
every 1.x version working. It needs Node.js 20.3 or newer, and ships as ES modules and
CommonJS.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/sdk

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
