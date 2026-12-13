<?php

use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;

$sent = Mail::html('<p>Thanks for your order.</p>', function (Message $message): void {
    $message->to('ada@example.com')->subject('Your receipt for November');
});

echo $sent->getMessageId(), "\n";
