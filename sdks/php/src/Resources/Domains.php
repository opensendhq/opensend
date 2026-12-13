<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Domains extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('domains.create', 'POST', '/v1/domains', null, $input);
    }

    public function verify(string $id): array
    {
        return $this->transmit('domains.verify', 'POST', '/v1/domains/:id/verify', $id, null);
    }

    public function connections(): array
    {
        return $this->transmit('domains.connections', 'GET', '/v1/domains/connections', null, null);
    }

    public function connect(): array
    {
        return $this->transmit('domains.connect', 'POST', '/v1/domains/connections', null, null);
    }

    public function disconnect(string $id): array
    {
        return $this->transmit('domains.disconnect', 'DELETE', '/v1/domains/connections/:id', $id, null);
    }

    public function get(string $id): array
    {
        return $this->transmit('domains.get', 'GET', '/v1/domains/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('domains.list', 'GET', '/v1/domains', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('domains.update', 'PATCH', '/v1/domains/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('domains.remove', 'DELETE', '/v1/domains/:id', $id, null);
    }

    public function dns(string $id): array
    {
        return $this->transmit('domains.dns', 'GET', '/v1/domains/:id/dns', $id, null);
    }

    public function publish(string $id, array $input = []): array
    {
        return $this->transmit('domains.publish', 'POST', '/v1/domains/:id/publish', $id, $input);
    }
}
