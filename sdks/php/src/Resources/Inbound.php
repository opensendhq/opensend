<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Inbound extends ResourceGroup
{
    public function list(array $input = []): array
    {
        return $this->transmit('inbound.list', 'GET', '/v1/inbound', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('inbound.get', 'GET', '/v1/inbound/:id', $id, null);
    }

    public function attachments(string $id): array
    {
        return $this->transmit('inbound.attachments', 'GET', '/v1/inbound/:id/attachments', $id, null);
    }

    public function attachment(string $id, array $input = []): array
    {
        return $this->transmit('inbound.attachment', 'GET', '/v1/inbound/:id/attachments/:attachment', $id, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('inbound.update', 'PATCH', '/v1/inbound/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('inbound.remove', 'DELETE', '/v1/inbound/:id', $id, null);
    }
}
