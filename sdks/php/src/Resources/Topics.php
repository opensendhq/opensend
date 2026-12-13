<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Topics extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('topics.create', 'POST', '/v1/topics', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('topics.list', 'GET', '/v1/topics', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('topics.get', 'GET', '/v1/topics/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('topics.update', 'PATCH', '/v1/topics/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('topics.remove', 'DELETE', '/v1/topics/:id', $id, null);
    }
}
