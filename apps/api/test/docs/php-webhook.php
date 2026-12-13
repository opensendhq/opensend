<?php

require 'vendor/autoload.php';

use OpenSend\OpenSendException;
use OpenSend\Webhook;

function handle(string $body, array $headers): array
{
    try {
        $event = Webhook::verify(
            payload: $body,
            signature: $headers[Webhook::SIGNATURE_HEADER] ?? null,
            secret: getenv('WEBHOOK_SECRET'),
        );
    } catch (OpenSendException $error) {
        return [400, $error->getMessage()];
    }
    if ($event['type'] === 'email.bounced') {
        echo "{$event['data']['emailId']} {$event['data']['detail']}\n";
    }

    return [200, 'ok'];
}
