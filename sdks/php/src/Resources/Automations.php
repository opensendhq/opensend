<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Automations extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('automations.create', 'POST', '/v1/automations', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('automations.update', 'PATCH', '/v1/automations/:id', $id, $input);
    }

    public function publish(string $id): array
    {
        return $this->transmit('automations.publish', 'POST', '/v1/automations/:id/publish', $id, null);
    }

    public function pause(string $id, array $input = []): array
    {
        return $this->transmit('automations.pause', 'POST', '/v1/automations/:id/pause', $id, $input);
    }

    public function resume(string $id): array
    {
        return $this->transmit('automations.resume', 'POST', '/v1/automations/:id/resume', $id, null);
    }

    public function test(string $id, array $input = []): array
    {
        return $this->transmit('automations.test', 'POST', '/v1/automations/:id/test', $id, $input);
    }

    public function enroll(string $id, array $input = []): array
    {
        return $this->transmit('automations.enroll', 'POST', '/v1/automations/:id/enroll', $id, $input);
    }

    public function duplicate(string $id, array $input = []): array
    {
        return $this->transmit('automations.duplicate', 'POST', '/v1/automations/:id/duplicate', $id, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('automations.get', 'GET', '/v1/automations/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('automations.list', 'GET', '/v1/automations', null, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('automations.remove', 'DELETE', '/v1/automations/:id', $id, null);
    }

    public function versions(string $id, array $input = []): array
    {
        return $this->transmit('automations.versions', 'GET', '/v1/automations/:id/versions', $id, $input);
    }

    public function version(string $id, array $input = []): array
    {
        return $this->transmit('automations.version', 'GET', '/v1/automations/:id/versions/:version', $id, $input);
    }

    public function restore(string $id, array $input = []): array
    {
        return $this->transmit(
            'automations.restore',
            'POST',
            '/v1/automations/:id/versions/:version/restore',
            $id,
            $input,
        );
    }

    public function backfill(string $id): array
    {
        return $this->transmit('automations.backfill', 'POST', '/v1/automations/:id/backfill', $id, null);
    }
}
