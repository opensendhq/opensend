<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Mail;

use OpenSend\Client;
use OpenSend\Constants;
use OpenSend\OpenSendException;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\Header\MetadataHeader;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\Header\UnstructuredHeader;
use Symfony\Component\Mime\MessageConverter;
use Symfony\Component\Mime\Part\DataPart;

final class OpenSendTransport extends AbstractTransport
{
    public const NAME = 'opensend';

    public const RESERVED_HEADERS = [
        'from',
        'to',
        'cc',
        'bcc',
        'subject',
        'reply-to',
        'date',
        'message-id',
        'content-type',
        'content-transfer-encoding',
        'mime-version',
        'dkim-signature',
        'return-path',
        'received',
    ];

    private const PLAIN_NAME = '/\A[^()<>\[\]:;@\\\\,"\r\n]+\z/u';
    private const QUOTED = '"\\';

    public function __construct(private readonly Client $client)
    {
        parent::__construct();
    }

    public function __toString(): string
    {
        return self::NAME;
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());
        [$headers, $tags, $idempotencyKey] = self::headersOf($email);
        $input = self::filled([
            'from' => self::sender($email->getFrom()[0] ?? $message->getEnvelope()->getSender()),
            'to' => self::addresses($email->getTo()),
            'cc' => self::addresses($email->getCc()),
            'bcc' => self::addresses($email->getBcc()),
            'replyTo' => ($email->getReplyTo()[0] ?? null)?->getAddress(),
            'subject' => $email->getSubject(),
            'html' => self::text($email->getHtmlBody()),
            'text' => self::text($email->getTextBody()),
            'headers' => $headers,
            'tags' => $tags,
            'attachments' => array_map(self::attachment(...), $email->getAttachments()),
        ]);

        try {
            $answer = $this->client->emails->send($input, $idempotencyKey);
        } catch (OpenSendException $error) {
            throw new TransportException($error->getMessage(), 0, $error);
        }

        $id = $answer['id'] ?? null;
        if (is_string($id) && $id !== '') {
            $message->setMessageId($id);
        }
    }

    private static function headersOf(Email $email): array
    {
        $headers = [];
        $tags = [];
        $idempotencyKey = null;
        foreach ($email->getHeaders()->all() as $header) {
            $name = strtolower($header->getName());
            $value = $header instanceof UnstructuredHeader ? $header->getValue() : $header->getBodyAsString();
            if ($header instanceof MetadataHeader) {
                $tags[$header->getKey()] = $value;
            } elseif ($name === strtolower(Constants::IDEMPOTENCY_HEADER)) {
                $idempotencyKey = $value;
            } elseif (!in_array($name, self::RESERVED_HEADERS, true)) {
                $headers[$header->getName()] = $value;
            }
        }

        return [$headers, $tags, $idempotencyKey];
    }

    private static function filled(array $input): array
    {
        return array_filter(
            $input,
            static fn (mixed $value): bool => $value !== null && $value !== '' && $value !== [],
        );
    }

    private static function sender(Address $address): string
    {
        $name = trim($address->getName());
        if ($name === '') {
            return $address->getAddress();
        }

        $shown = preg_match(self::PLAIN_NAME, $name) === 1
            ? $name
            : '"' . addcslashes($name, self::QUOTED) . '"';

        return "{$shown} <{$address->getAddress()}>";
    }

    private static function addresses(array $addresses): array
    {
        return array_values(array_map(
            static fn (Address $address): string => $address->getAddress(),
            $addresses,
        ));
    }

    private static function text(mixed $body): ?string
    {
        if (!is_resource($body)) {
            return is_string($body) ? $body : null;
        }
        if (stream_get_meta_data($body)['seekable'] ?? false) {
            rewind($body);
        }
        $read = stream_get_contents($body);

        return $read === false ? null : $read;
    }

    private static function attachment(DataPart $part): array
    {
        $fields = [
            'filename' => (string) $part->getFilename(),
            'content' => base64_encode($part->getBody()),
            'contentType' => $part->getContentType(),
        ];
        if ($part->hasContentId()) {
            $fields['contentId'] = $part->getContentId();
        }

        return $fields;
    }
}
