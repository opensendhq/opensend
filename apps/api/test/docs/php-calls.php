<?php

require 'vendor/autoload.php';

$opensend = new OpenSend\Client();

$bounced = $opensend->emails->list(['status' => 'bounced', 'limit' => 20]);

$email = $opensend->emails->get('em_02');

$moved = $opensend->emails->update('em_09', ['scheduledAt' => '2026-12-05T09:00:00Z']);

$sent = $opensend->emails->send(
    [
        'from' => 'Acme <hello@mail.example.com>',
        'to' => 'ada@example.com',
        'subject' => 'Your receipt for November',
        'text' => 'Thanks for your order.',
    ],
    idempotencyKey: 'receipt-2026-11-ada',
);

echo implode(' ', [$bounced['total'], $email['status'], $moved['scheduledAt'], $sent['id']]), "\n";
