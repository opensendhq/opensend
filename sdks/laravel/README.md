<p align="center">
  <a href="https://opensend.sh"><img src="https://opensend.sh/favicon.svg" alt="OpenSend" width="68"></a>
</p>

# opensend/laravel

OpenSend for Laravel 12 and 13. It sends your application's mail through OpenSend, the open
source email platform, puts the whole API behind a facade, and turns the webhooks OpenSend posts
into Laravel events. It sits on the PHP SDK, `opensend/sdk`, and needs PHP 8.2 or newer.

## Install

```bash
composer require opensend/laravel
```

Laravel finds the package by itself. Put your API key in `.env`:

```dotenv
OPENSEND_API_KEY=os_...
```

## Send your mail through OpenSend

Add the mailer to `config/mail.php` and make it the default, or set `MAIL_MAILER=opensend` in
`.env`:

```php
'default' => env('MAIL_MAILER', 'opensend'),

'mailers' => [
    'opensend' => [
        'transport' => 'opensend',
    ],
],
```

Every mailable, notification and `Mail::` call you already have now goes out through the API,
from the address in `MAIL_FROM_ADDRESS`, which must be on a domain you verified:

```php
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;

$sent = Mail::html('<p>Thanks for your order.</p>', function (Message $message): void {
    $message->to('ada@example.com')->subject('Your receipt for November');
});

echo $sent->getMessageId(), "\n";
```

`getMessageId()` is the id of the email at OpenSend, such as `em_...`: the dashboard, the API
and the webhooks name the email by it.

| In Laravel | At OpenSend |
| --- | --- |
| From, with its name | `from` |
| To, Cc and Bcc | `to`, `cc` and `bcc`: the addresses, without their names |
| The first Reply-To | `replyTo` |
| The subject, the HTML and the plain text | `subject`, `html` and `text` |
| Attachments | `attachments`, with their names and types |
| `metadata` of the envelope | `tags`, which come back on the email and in webhooks |
| Every other header, a `tag` of the envelope among them (`X-Tag`) | `headers` |
| An `Idempotency-Key` header | The idempotency key of the send: a repeat with the same key sends nothing twice |

Three things to know:

- The service writes `Message-ID`, `Date` and the MIME headers itself, so one you set is left
  out.
- A picture embedded in a message, with `$message->embed()` or `embedData()`, stays in place:
  the service sends it with the content id the HTML names it by after `cid:`.
- A template of OpenSend, a topic and a send at a later time are not mail settings of Laravel.
  Call the API for those, as below.

When the API refuses an email, the mailer throws Symfony's `TransportException` with the
sentence of the API, and `getPrevious()` is the `OpenSend\OpenSendException` that carries its
code:

```php
use OpenSend\OpenSendException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

try {
    Mail::to('ada@example.com')->send(new Receipt($order));
} catch (TransportExceptionInterface $error) {
    $refusal = $error->getPrevious();
    if (!$refusal instanceof OpenSendException || $refusal->getCode() !== 'email_domain_missing') {
        throw $error;
    }
}
```

A second mailer can send with a key of its own, such as one limited to another domain:

```php
'marketing' => [
    'transport' => 'opensend',
    'key' => env('OPENSEND_MARKETING_KEY'),
],
```

## Call the API

The facade gives each group of the API as a method:

```php
use OpenSend\Laravel\Facades\OpenSend;

$bounced = OpenSend::emails()->list(['status' => 'bounced', 'limit' => 20]);

$email = OpenSend::emails()->get('em_02');
```

`OpenSend\Client` is bound once, so it can be injected wherever Laravel resolves a class:

```php
use OpenSend\Client;

final class EmailController
{
    public function show(string $id, Client $opensend): array
    {
        return $opensend->emails->get($id);
    }
}
```

The calls, their fields and their errors are those of the PHP SDK:
https://opensend.sh/docs/sdk.

## Receive webhooks

Add an endpoint in the dashboard, under Webhooks, with the address
`https://your-app.example/opensend/webhook`, and put its signing secret in `.env`:

```dotenv
OPENSEND_WEBHOOK_SECRET=whsec_...
```

The package checks the signature of every delivery, answers one that is wrong or more than five
minutes old with a 400, and hands the others to your listeners as one event:

```php
use Illuminate\Support\Facades\Event;
use OpenSend\Laravel\Events\WebhookReceived;

Event::listen(function (WebhookReceived $event): void {
    if ($event->type === 'email.bounced') {
        echo "{$event->data['emailId']} {$event->data['detail']}\n";
    }
});
```

`$event->type` is the name of the event, `$event->id` its id, `$event->data` what happened and
`$event->payload` the whole delivery. A listener class works the same way and may be queued,
which is the place for slow work: OpenSend waits only a few seconds for the answer. Anything but
a 2xx answer is tried again later, so a listener that throws gets the event again, and a retry
can bring an event you already handled: keep the ids you have seen and skip a repeat.

The route takes no session and no CSRF token.

## Settings

`php artisan vendor:publish --tag=opensend-config` copies `config/opensend.php` into your
application.

| Setting | `.env` | What it sets |
| --- | --- | --- |
| `key` | `OPENSEND_API_KEY` | The API key. Make one in the dashboard, under API keys |
| `url` | `OPENSEND_API_URL` | The address of the API: `https://api.opensend.sh` unless you host OpenSend yourself |
| `timeout` | | How long a call may take in all, in seconds: 30 |
| `max_retries` | | How many times a call is tried again, from 0 to 10: 0. A refusal for going too fast is tried again after the wait the API names, and a failure on the way or on the server only for a read or a call with an idempotency key |
| `webhook.secret` | `OPENSEND_WEBHOOK_SECRET` | The signing secret of your endpoint |
| `webhook.path` | | Where deliveries are posted: `opensend/webhook`. With `null` there is no route |
| `webhook.tolerance` | | How old a delivery may be, in seconds: 300 |

When you host OpenSend yourself, `OPENSEND_API_URL` is the address people open your dashboard
at, and the key comes from that server's dashboard.

## Versions

The package follows semantic versioning. A minor version adds to it and carries fixes too, and a
major version is the only one that removes or changes something, or drops a version of Laravel
or PHP. It runs on Laravel 12 and 13 with PHP 8.2 or newer.

- Docs: https://opensend.sh/docs/sdk
- Changelog: https://opensend.sh/changelog/laravel

## Security

Report a vulnerability privately to support@opensend.sh, not in a public issue.
https://opensend.sh/.well-known/security.txt says the same, and https://opensend.sh/security
describes how keys, sign-in and webhooks are protected.

## Support

Questions and problems: https://opensend.sh/contact, or support@opensend.sh.
