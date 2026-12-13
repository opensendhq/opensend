<?php

return [
    'default' => env('MAIL_MAILER', 'opensend'),

    'mailers' => [
        'opensend' => [
            'transport' => 'opensend',
        ],
    ],
];
