<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests\EndToEnd;

use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Mail;
use OpenSend\Constants;
use OpenSend\Laravel\Events\WebhookReceived;
use OpenSend\Laravel\Facades\OpenSend;
use OpenSend\Laravel\Tests\TestCase;
use OpenSend\OpenSendException;
use OpenSend\Webhook;
use RuntimeException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

final class EndToEndTest extends TestCase
{
    private const URL_ENV = 'SDK_E2E_URL';
    private const PLAN_ENV = 'SDK_E2E_PLAN';
    private const BOUNCED = '{"id":"evt_90","type":"email.bounced","createdAt":"2026-12-05T09:00:00.000Z","data":{"emailId":"em_10","detail":"The mailbox is full."}}';

    private array $plan = [];

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $url = (string) getenv(self::URL_ENV);
        $this->plan = json_decode((string) file_get_contents((string) getenv(self::PLAN_ENV)), true, 512, JSON_THROW_ON_ERROR);
        $app['config']->set('opensend.url', $url);
        $app['config']->set('opensend.key', self::world($url . $this->plan['control']));
        $app['config']->set('opensend.webhook.secret', $this->plan['delivery']['secret']);
    }

    public function test_a_mailable_reaches_the_api_as_it_was_written(): void
    {
        $sent = Mail::to('ada@example.com')->cc('grace@example.com')->send(new class extends Mailable {
            public function envelope(): Envelope
            {
                return new Envelope(
                    replyTo: [new Address('support@example.com', 'Support')],
                    subject: 'Your receipt for November',
                    metadata: ['category' => 'receipt'],
                );
            }

            public function content(): Content
            {
                return new Content(htmlString: '<p>Thanks for your order.</p>');
            }

            public function headers(): Headers
            {
                return new Headers(text: ['X-Order' => '1234']);
            }

            public function attachments(): array
            {
                return [Attachment::fromData(static fn (): string => 'total: 12', 'receipt.txt')->withMime('text/plain')];
            }
        });

        $id = $sent->getMessageId();
        $this->assertMatchesRegularExpression('/\Aem_\w+\z/', $id);

        $email = OpenSend::emails()->get($id);
        $written = [
            'cc' => ['grace@example.com'],
            'from' => 'Acme <hello@mail.example.com>',
            'headers' => ['X-Order' => '1234'],
            'html' => '<p>Thanks for your order.</p>',
            'replyTo' => 'support@example.com',
            'subject' => 'Your receipt for November',
            'tags' => ['category' => 'receipt'],
            'to' => ['ada@example.com'],
        ];
        $stored = array_intersect_key($email, $written);
        ksort($stored);
        $this->assertSame($written, $stored);
        $this->assertSame(['receipt.txt'], array_column($email['attachments'], 'filename'));
    }

    public function test_the_same_idempotency_key_sends_once(): void
    {
        $send = static fn (): string => Mail::raw('Thanks for your order.', static function (Message $message): void {
            $message->to('ada@example.com')->subject('Your receipt for November');
            $message->getHeaders()->addTextHeader('Idempotency-Key', 'receipt-2026-11-ada');
        })->getMessageId();

        $first = $send();

        $this->assertSame($first, $send());
        $this->assertArrayNotHasKey(Constants::IDEMPOTENCY_HEADER, array_change_key_case(OpenSend::emails()->get($first)['headers']));
    }

    public function test_a_refusal_of_the_api_keeps_its_code(): void
    {
        try {
            Mail::raw('Thanks for your order.', static function (Message $message): void {
                $message->from('hello@unverified.example')->to('ada@example.com')->subject('Your receipt');
            });
            $this->fail('An email from a domain nobody verified was reported as sent.');
        } catch (TransportExceptionInterface $error) {
            $refusal = $error->getPrevious();
            $this->assertInstanceOf(OpenSendException::class, $refusal);
            $this->assertSame('email_domain_missing', $refusal->getCode());
            $this->assertSame($refusal->getMessage(), $error->getMessage());
            $this->assertNotNull($refusal->requestId);
        }
    }

    public function test_the_delivery_the_docs_print_becomes_an_event(): void
    {
        Event::fake([WebhookReceived::class]);
        $delivery = $this->plan['delivery'];

        $this->delivered($delivery['body'], $delivery['fresh'])->assertOk();
        $this->delivered($delivery['body'] . ' ', $delivery['fresh'])->assertStatus(400);
        $this->delivered($delivery['body'], $delivery['printed'])->assertStatus(400);
        $this->app['config']->set('opensend.webhook.tolerance', time() - $delivery['printedAt'] + 60);
        $this->delivered($delivery['body'], $delivery['printed'])->assertOk();

        $expected = json_decode($delivery['body'], true);
        Event::assertDispatchedTimes(WebhookReceived::class, 2);
        Event::assertDispatched(WebhookReceived::class, static function (WebhookReceived $event) use ($expected): bool {
            return $event->payload === $expected && $event->id === $expected['id'] && $event->type === $expected['type'];
        });
    }

    public function test_the_snippets_the_docs_print_run(): void
    {
        $snippets = $this->plan['snippets'];

        $mail = $this->ran($snippets['laravelMailer'])[0];
        $this->assertSame(['transport' => 'opensend'], $mail['mailers']['opensend']);
        $this->assertSame('opensend', $mail['default']);
        $this->app['config']->set('mail.default', $mail['default']);
        $this->app['config']->set('mail.mailers', $mail['mailers']);
        Mail::purge();

        $sent = $this->ran($snippets['laravelSend'])[1];
        $this->assertMatchesRegularExpression('/\Aem_\w+\n\z/', $sent);
        $this->assertSame('Your receipt for November', OpenSend::emails()->get(trim($sent))['subject']);

        $this->assertMatchesRegularExpression('/\A\d+ \w+\n\z/', $this->ran($snippets['laravelFacade'])[1]);

        $this->assertSame('', $this->ran($snippets['laravelWebhook'])[1]);
        ob_start();
        $this->delivered($this->plan['delivery']['body'], $this->plan['delivery']['fresh'])->assertOk();
        $this->delivered(self::BOUNCED, $this->signed(self::BOUNCED, null, $this->plan['delivery']['secret']))->assertOk();
        $this->assertSame("em_10 The mailbox is full.\n", ob_get_clean());
    }

    private static function world(string $url): string
    {
        $request = curl_init($url);
        curl_setopt_array($request, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => '{}',
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 30,
        ]);
        $answer = json_decode((string) curl_exec($request), true);
        if (!is_array($answer) || !is_string($answer['key'] ?? null)) {
            throw new RuntimeException("No docs world came back from {$url}.");
        }

        return $answer['key'];
    }

    private function ran(string $code): array
    {
        $file = (string) tempnam(sys_get_temp_dir(), 'snippet');
        file_put_contents($file, $code);
        ob_start();
        try {
            $returned = require $file;
        } finally {
            $printed = (string) ob_get_clean();
            unlink($file);
        }

        return [$returned, $printed];
    }

    private function delivered(string $body, string $signature)
    {
        return $this->call('POST', '/opensend/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_' . strtoupper(str_replace('-', '_', Webhook::SIGNATURE_HEADER)) => $signature,
        ], $body);
    }
}
