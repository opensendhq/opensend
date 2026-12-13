<?php

use Illuminate\Support\Facades\Event;
use OpenSend\Laravel\Events\WebhookReceived;

Event::listen(function (WebhookReceived $event): void {
    if ($event->type === 'email.bounced') {
        echo "{$event->data['emailId']} {$event->data['detail']}\n";
    }
});
