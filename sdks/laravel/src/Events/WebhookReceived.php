<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Events;

final class WebhookReceived
{
    public readonly string $id;

    public readonly string $type;

    public readonly array $data;

    public function __construct(public readonly array $payload)
    {
        $data = $payload['data'] ?? null;
        $this->id = (string) ($payload['id'] ?? '');
        $this->type = (string) ($payload['type'] ?? '');
        $this->data = is_array($data) ? $data : [];
    }
}
