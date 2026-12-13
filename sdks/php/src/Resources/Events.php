<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Events extends ResourceGroup
{
    public function send(array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('events.send', 'POST', '/v1/events/send', null, $input, $idempotencyKey);
    }

    public function create(array $input = []): array
    {
        return $this->transmit('events.create', 'POST', '/v1/events', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('events.list', 'GET', '/v1/events', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('events.get', 'GET', '/v1/events/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('events.update', 'PATCH', '/v1/events/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('events.remove', 'DELETE', '/v1/events/:id', $id, null);
    }
}
