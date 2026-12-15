<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Webhooks extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('webhooks.create', 'POST', '/v1/webhooks', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('webhooks.list', 'GET', '/v1/webhooks', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('webhooks.update', 'PATCH', '/v1/webhooks/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('webhooks.remove', 'DELETE', '/v1/webhooks/:id', $id, null);
    }

    public function test(string $id): array
    {
        return $this->transmit('webhooks.test', 'POST', '/v1/webhooks/:id/test', $id, null);
    }

    public function deliveries(string $id, array $input = []): array
    {
        return $this->transmit('webhooks.deliveries', 'GET', '/v1/webhooks/:id/deliveries', $id, $input);
    }

    public function redeliver(string $id, array $input = []): array
    {
        return $this->transmit(
            'webhooks.redeliver',
            'POST',
            '/v1/webhooks/:id/deliveries/:deliveryId/redeliver',
            $id,
            $input,
        );
    }
}
