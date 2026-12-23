<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests\Unit;

use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;
use OpenSend\Constants;
use OpenSend\Laravel\Mail\OpenSendTransport;
use OpenSend\Laravel\Tests\Support\Server;
use OpenSend\Laravel\Tests\TestCase;
use OpenSend\OpenSendException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

final class TransportTest extends TestCase
{
    public function test_a_mailable_becomes_one_send(): void
    {
        $server = $this->served(Server::answer(['id' => 'em_10', 'status' => 'queued']));

        $sent = Mail::to('ada@example.com')
            ->cc('grace@example.com')
            ->bcc('audit@example.com')
            ->send(new class extends Mailable {
                public function envelope(): Envelope
                {
                    return new Envelope(
                        from: new Address('billing@mail.example.com', 'Acme, Inc.'),
                        replyTo: [new Address('support@example.com', 'Support')],
                        subject: 'Your receipt',
                        tags: ['receipts'],
                        metadata: ['order' => '1234'],
                    );
                }

                public function content(): Content
                {
                    return new Content(htmlString: '<p>Thank you.</p>');
                }

                public function headers(): Headers
                {
                    return new Headers(
                        messageId: 'kept-out@example.com',
                        references: ['thread@example.com'],
                        text: ['X-Order' => '1234', 'Idempotency-Key' => 'receipt-1234'],
                    );
                }

                public function attachments(): array
                {
                    return [Attachment::fromData(static fn (): string => 'total: 12', 'receipt.txt')->withMime('text/plain')];
                }
            });

        $requests = $server->seen();
        $this->assertCount(1, $requests);
        $this->assertSame('POST', $requests[0]['verb']);
        $this->assertSame('/v1/emails', $requests[0]['path']);
        $this->assertSame('Bearer ' . self::KEY, $requests[0]['headers']['authorization']);
        $this->assertSame('receipt-1234', $requests[0]['headers'][Constants::IDEMPOTENCY_HEADER]);
        $this->assertSame(
            [
                'from' => '"Acme, Inc." <billing@mail.example.com>',
                'to' => ['ada@example.com'],
                'cc' => ['grace@example.com'],
                'bcc' => ['audit@example.com'],
                'replyTo' => 'support@example.com',
                'subject' => 'Your receipt',
                'html' => '<p>Thank you.</p>',
                'headers' => ['X-Tag' => 'receipts', 'References' => '<thread@example.com>', 'X-Order' => '1234'],
                'tags' => ['order' => '1234'],
                'attachments' => [
                    ['filename' => 'receipt.txt', 'content' => base64_encode('total: 12'), 'contentType' => 'text/plain'],
                ],
            ],
            $requests[0]['body'],
        );
        $this->assertSame('em_10', $sent->getMessageId());
    }

    public function test_a_plain_message_sends_the_sender_of_the_config(): void
    {
        $server = $this->served(Server::answer(['id' => 'em_11', 'status' => 'queued']));

        $sent = Mail::raw('Welcome aboard.', static function (Message $message): void {
            $message->to('ada@example.com', 'Ada Lovelace')->subject('Welcome');
        });

        $this->assertSame(
            [
                'from' => 'Acme <hello@mail.example.com>',
                'to' => ['ada@example.com'],
                'subject' => 'Welcome',
                'text' => 'Welcome aboard.',
            ],
            $server->seen()[0]['body'],
        );
        $this->assertArrayNotHasKey(Constants::IDEMPOTENCY_HEADER, $server->seen()[0]['headers']);
        $this->assertSame('em_11', $sent->getMessageId());
    }

    public function test_an_embedded_picture_keeps_the_content_id_the_html_names_it_by(): void
    {
        $server = $this->served(Server::answer(['id' => 'em_13', 'status' => 'queued']));
        $embedded = '';

        Mail::html('<p>Hello.</p>', static function (Message $message) use (&$embedded): void {
            $message->to('ada@example.com')->subject('Hello');
            $embedded = $message->embedData('picture', 'logo.png', 'image/png');
        });

        $this->assertStringStartsWith('cid:', $embedded);
        $this->assertSame(
            [[
                'filename' => 'logo.png',
                'content' => base64_encode('picture'),
                'contentType' => 'image/png',
                'contentId' => substr($embedded, strlen('cid:')),
            ]],
            $server->seen()[0]['body']['attachments'],
        );
    }

    public function test_a_refusal_is_a_transport_error_that_keeps_the_code(): void
    {
        $server = $this->served(Server::answer(
            ['error' => ['type' => 'refused', 'code' => 'email_domain_missing', 'message' => 'Send from a verified domain.', 'requestId' => 'req_1']],
            422,
        ));

        try {
            Mail::raw('Welcome aboard.', static function (Message $message): void {
                $message->to('ada@example.com')->subject('Welcome');
            });
            $this->fail('A refused email was reported as sent.');
        } catch (TransportExceptionInterface $error) {
            $refusal = $error->getPrevious();
            $this->assertSame('Send from a verified domain.', $error->getMessage());
            $this->assertInstanceOf(OpenSendException::class, $refusal);
            $this->assertSame('email_domain_missing', $refusal->getCode());
            $this->assertSame(422, $refusal->status);
            $this->assertSame('req_1', $refusal->requestId);
        }

        $this->assertCount(1, $server->seen());
    }

    public function test_an_idempotency_key_that_holds_a_line_break_sends_nothing(): void
    {
        $server = $this->served(Server::answer(['id' => 'em_14', 'status' => 'queued']));

        try {
            Mail::raw('Your order.', static function (Message $message): void {
                $message->to('ada@example.com')->subject('Order');
                $message->getHeaders()->addTextHeader('Idempotency-Key', "order-7\r\nX-Workspace: ws_other");
            });
            $this->fail('A key that writes a header of its own was sent.');
        } catch (TransportExceptionInterface $error) {
            $refusal = $error->getPrevious();
            $this->assertInstanceOf(OpenSendException::class, $refusal);
            $this->assertSame('invalid_option', $refusal->getCode());
        }

        $this->assertSame([], $server->seen());
    }

    public function test_a_mailer_can_carry_a_key_of_its_own(): void
    {
        $server = $this->served(Server::answer(['id' => 'em_12', 'status' => 'queued']));
        $this->app['config']->set('mail.mailers.marketing', ['transport' => 'opensend', 'key' => 'os_other_key']);

        Mail::mailer('marketing')->raw('News.', static function (Message $message): void {
            $message->to('ada@example.com')->subject('News');
        });

        $this->assertSame('Bearer os_other_key', $server->seen()[0]['headers']['authorization']);
    }

    public function test_the_transport_is_named_and_keeps_out_what_the_service_writes(): void
    {
        $transport = Mail::mailer('opensend')->getSymfonyTransport();

        $this->assertInstanceOf(OpenSendTransport::class, $transport);
        $this->assertSame('opensend', (string) $transport);
        $this->assertContains('message-id', OpenSendTransport::RESERVED_HEADERS);
        $this->assertSame(
            array_map(strtolower(...), OpenSendTransport::RESERVED_HEADERS),
            OpenSendTransport::RESERVED_HEADERS,
        );
    }
}
