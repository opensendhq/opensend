<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# opensend/sdk

The PHP SDK of OpenSend, the open source email platform: send and receive email, and manage
inboxes, broadcasts, contacts, templates, automations and webhooks from PHP 8.2 or newer.
It installs no other package: it needs only the `curl` and `json` extensions, which PHP ships.

It runs on a server, where your API key stays out of reach of the people who open your pages.

## Install

```bash
composer require opensend/sdk
```

Laravel, Symfony and every project that loads Composer's autoloader find the classes by
themselves. In a plain script, load it first: `require 'vendor/autoload.php';`.

## Send an email

```php
<?php

require 'vendor/autoload.php';

$opensend = new OpenSend\Client('os_...');

$email = $opensend->emails->send(
    [
        'from' => 'Acme <hello@mail.example.com>',
        'to' => 'ada@example.com',
        'subject' => 'Your receipt for November',
        'html' => '<p>Thanks for your order.</p>',
    ],
    idempotencyKey: 'order-1042',
);

echo $email['id'], ' ', $email['status'], "\n";
```

Every call returns what the API answered, as arrays with the field names of the API as keys,
and throws `OpenSend\OpenSendException` when the API refuses or the call fails.

## Settings

| Variable | Argument | What it sets |
| --- | --- | --- |
| `OPENSEND_API_KEY` | `new OpenSend\Client($key)` | The API key. Make one in the dashboard, under API keys |
| `OPENSEND_API_URL` | `baseUrl:` | The address of the API: `https://api.opensend.sh` unless you name your own server |
| | `timeout:` | How long a call may take in all, in seconds: 30 unless you change it |
| | `maxRetries:` | How many times a call is tried again, from 0 to 10: 0 unless you change it |

What you pass to `new OpenSend\Client` wins over the environment.

## Retries

With `maxRetries:`, a call that was refused for going too fast (`429`) is tried again after the
wait the API names in `Retry-After`. A call that failed on the way or on the server (`500`,
`502`, `503`, `504`, no answer) is tried again only when a second try cannot do it twice: a
read, or a write that carries an idempotency key. Without `Retry-After` the waits grow from
half a second, up to 30 seconds. The error of the last try is thrown, with `retryAfter` in
seconds when the API gave one.

```php
$opensend = new OpenSend\Client('os_...', maxRetries: 3);
```

## Every page of a list

`OpenSend\Client::each()` walks a list page by page and hands you one item at a time, for as
long as the loop asks. It takes a list call of the client and its input. For a list whose
address holds an id, pass a function that adds it:
`fn (array $input) => $opensend->templates->versions('tpl_...', $input)`.

```php
use OpenSend\Client;

$opensend = new Client();
foreach (Client::each($opensend->contacts->list(...), ['limit' => 100]) as $contact) {
    echo $contact['email'], PHP_EOL;
}
```

## Your own server

When you host OpenSend yourself, point the SDK at your server: the address people open your
dashboard at. The SDK adds `/v1` itself.

```php
$opensend = new OpenSend\Client('os_...', baseUrl: 'https://mail.example.com');
```

Or keep it out of the code:

```bash
OPENSEND_API_KEY=os_... OPENSEND_API_URL=https://mail.example.com php app.php
```

Make the key in your server's dashboard: a key of our cloud does not work on your server, and
the other way round. The address must be `https`, or plain `http` on this computer
(`localhost`, `127.0.0.1` or `[::1]`).

## Calls

- There is one call for each method an API key may call, written
  `$opensend-><group>-><action>`, such as `$opensend->contacts->create([...])`. A group of two
  words keeps the name of the method list: `$opensend->apiKeys->list()`.
- A call takes one array with the field names of the API, such as `from`, `replyTo` and
  `scheduledAt`, so the JSON it sends is what the API documents. A `DateTimeInterface` is sent
  as an ISO 8601 date, and an empty JSON object is written `(object) []`.
- A method whose address holds an id takes the id first: `$opensend->emails->get('em_...')`, or
  `$opensend->runs->get('run_...', ['automationId' => 'auto_...'])` when it needs more.
- `emails->send`, `emails->batch`, `events->send`, `threads->reply`, `threads->forward`,
  `drafts->create` and `drafts->send` also take `idempotencyKey:`: a repeat with the same key
  answers with the first result and does nothing twice.
- Each call is one request, and it is sent again only when you turn retries on (see Retries): `$opensend->emails->send` is
  `POST /v1/emails`. The docs show every method over REST, in every SDK, as a
  command and as an MCP tool.
- The calls of a script or a queue worker share connections, which stay open for 30 seconds after
  a call, so only the first call waits for a new one. From PHP 8.5 on, web requests share them
  too. When a connection drops, cURL may ask for a read again, and a call that changes something
  is never sent twice. After a `pcntl_fork`, the parent and the child each open a new one.
- The key is kept outside the object, so `var_dump`, `print_r`, `var_export` and a cast to an
  array never show it, and a client cannot be serialized.

## Errors

`OpenSend\OpenSendException` carries `status`, `type`, `requestId` and `retryAfter`, with the code in
`getCode()` and the sentence in `getMessage()`, and `getPrevious()` holds what failed
underneath. The code is the API's own when it answered, such as `validation_error` or
`not_found`, and otherwise one of these:

| Code | When |
| --- | --- |
| `missing_api_key` | No key was given, and none is in the environment |
| `invalid_option` | An address that is not `https`, a timeout that is not a number of seconds above 0, a `maxRetries` outside 0 to 10, or a key with a character a header cannot carry. `Client::each()` says the same when it is given something that is not a list call of the client, or a list input with `before` |
| `missing_parameter` | A value the address needs, such as an id, is missing |
| `network_error` | The API could not be reached. `getPrevious()` holds what failed |
| `timeout` | The API did not answer in time |
| `unexpected_response` | The API answered with something that is not JSON, or with a redirect, which the SDK does not follow so that your key never goes to another address |
| `invalid_signature` | A webhook's signature is missing, too old or wrong |

```php
use OpenSend\OpenSendException;

try {
    $opensend->domains->create(['name' => 'mail.example.com']);
} catch (OpenSendException $error) {
    if ($error->getCode() !== 'domain_taken') {
        throw $error;
    }

    echo $error->getMessage(), ' ', $error->status, ' ', $error->requestId, "\n";
}
```

## Webhooks

```php
use OpenSend\Webhook;

$event = Webhook::verify(
    payload: file_get_contents('php://input'),
    signature: $_SERVER['HTTP_OPENSEND_SIGNATURE'] ?? null,
    secret: getenv('WEBHOOK_SECRET'),
);
```

It checks the raw body against the signing secret of your endpoint, refuses a delivery more
than five minutes old, and returns the event as an array. In Laravel that is
`$request->getContent()` and `$request->header(Webhook::SIGNATURE_HEADER)`. A retry can bring
the same event twice: keep the ids of the events you handled, and skip one you have seen.

## Versions

The SDK follows semantic versioning. A minor version adds methods, optional fields or error
codes, and carries fixes too, and a major version is the only one that removes or changes
them. The hosted API keeps every 1.x version working. It needs PHP 8.2 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/php

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.

## License

MIT
