<?php

require 'vendor/autoload.php';

$opensend = new OpenSend\Client(
    getenv('OPENSEND_API_KEY'),
    baseUrl: 'http://localhost:2222',
    timeout: 10,
);
