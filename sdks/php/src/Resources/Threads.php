<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Threads extends ResourceGroup
{
    public function list(array $input = []): array
    {
        return $this->transmit('threads.list', 'GET', '/v1/threads', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('threads.get', 'GET', '/v1/threads/:id', $id, null);
    }

    public function emails(string $id, array $input = []): array
    {
        return $this->transmit('threads.emails', 'GET', '/v1/threads/:id/emails', $id, $input);
    }

    public function reply(string $id, array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('threads.reply', 'POST', '/v1/threads/:id/reply', $id, $input, $idempotencyKey);
    }

    public function forward(string $id, array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('threads.forward', 'POST', '/v1/threads/:id/forward', $id, $input, $idempotencyKey);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('threads.update', 'PATCH', '/v1/threads/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('threads.remove', 'DELETE', '/v1/threads/:id', $id, null);
    }
}
