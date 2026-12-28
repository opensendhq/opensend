<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Inboxes extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('inboxes.create', 'POST', '/v1/inboxes', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('inboxes.list', 'GET', '/v1/inboxes', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('inboxes.get', 'GET', '/v1/inboxes/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('inboxes.update', 'PATCH', '/v1/inboxes/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('inboxes.remove', 'DELETE', '/v1/inboxes/:id', $id, null);
    }
}
