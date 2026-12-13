<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Broadcasts extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('broadcasts.create', 'POST', '/v1/broadcasts', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('broadcasts.update', 'PATCH', '/v1/broadcasts/:id', $id, $input);
    }

    public function edit(string $id, array $input = []): array
    {
        return $this->transmit('broadcasts.edit', 'POST', '/v1/broadcasts/:id/edit', $id, $input);
    }

    public function send(string $id, array $input = []): array
    {
        return $this->transmit('broadcasts.send', 'POST', '/v1/broadcasts/:id/send', $id, $input);
    }

    public function test(string $id, array $input = []): array
    {
        return $this->transmit('broadcasts.test', 'POST', '/v1/broadcasts/:id/test', $id, $input);
    }

    public function duplicate(string $id, array $input = []): array
    {
        return $this->transmit('broadcasts.duplicate', 'POST', '/v1/broadcasts/:id/duplicate', $id, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('broadcasts.get', 'GET', '/v1/broadcasts/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('broadcasts.list', 'GET', '/v1/broadcasts', null, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('broadcasts.remove', 'DELETE', '/v1/broadcasts/:id', $id, null);
    }
}
