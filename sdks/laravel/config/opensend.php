<?php

declare(strict_types=1);

return [
    'key' => env('OPENSEND_API_KEY'),
    'url' => env('OPENSEND_API_URL'),
    'timeout' => 30,
    'max_retries' => 0,
    'webhook' => [
        'secret' => env('OPENSEND_WEBHOOK_SECRET'),
        'path' => 'opensend/webhook',
        'tolerance' => 300,
    ],
];
