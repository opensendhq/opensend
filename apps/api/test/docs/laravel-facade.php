<?php

use OpenSend\Laravel\Facades\OpenSend;

$bounced = OpenSend::emails()->list(['status' => 'bounced', 'limit' => 20]);

$email = OpenSend::emails()->get('em_02');

echo "{$bounced['total']} {$email['status']}\n";
