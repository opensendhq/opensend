<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Audiences extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('audiences.create', 'POST', '/v1/audiences', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('audiences.list', 'GET', '/v1/audiences', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('audiences.get', 'GET', '/v1/audiences/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('audiences.update', 'PATCH', '/v1/audiences/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('audiences.remove', 'DELETE', '/v1/audiences/:id', $id, null);
    }

    public function join(string $id, array $input = []): array
    {
        return $this->transmit('audiences.join', 'POST', '/v1/audiences/:id/contacts/:contact', $id, $input);
    }

    public function leave(string $id, array $input = []): array
    {
        return $this->transmit('audiences.leave', 'DELETE', '/v1/audiences/:id/contacts/:contact', $id, $input);
    }
}
