<?php

require 'vendor/autoload.php';

$opensend = new OpenSend\Client();

$email = $opensend->emails->send([
    'from' => 'Acme <hello@mail.example.com>',
    'to' => 'ada@example.com',
    'subject' => 'Your receipt for November',
    'html' => '<p>Thanks for your order.</p>',
]);

echo "{$email['id']} {$email['status']}\n";
