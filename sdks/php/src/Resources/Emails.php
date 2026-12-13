<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Emails extends ResourceGroup
{
    public function send(array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('emails.send', 'POST', '/v1/emails', null, $input, $idempotencyKey);
    }

    public function batch(array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('emails.batch', 'POST', '/v1/emails/batch', null, $input, $idempotencyKey);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('emails.update', 'PATCH', '/v1/emails/:id', $id, $input);
    }

    public function cancel(string $id): array
    {
        return $this->transmit('emails.cancel', 'POST', '/v1/emails/:id/cancel', $id, null);
    }

    public function get(string $id): array
    {
        return $this->transmit('emails.get', 'GET', '/v1/emails/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('emails.list', 'GET', '/v1/emails', null, $input);
    }
}
