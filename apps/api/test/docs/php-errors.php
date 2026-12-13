<?php

require 'vendor/autoload.php';

use OpenSend\OpenSendException;

$opensend = new OpenSend\Client();

try {
    $opensend->domains->create(['name' => 'mail.example.com']);
} catch (OpenSendException $error) {
    if ($error->getCode() !== 'domain_taken') {
        throw $error;
    }

    echo "{$error->getMessage()} {$error->status} {$error->requestId}\n";
}
