<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Imports extends ResourceGroup
{
    public function inspect(array $input = []): array
    {
        return $this->transmit('imports.inspect', 'POST', '/v1/imports/inspect', null, $input);
    }

    public function create(array $input = []): array
    {
        return $this->transmit('imports.create', 'POST', '/v1/imports', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('imports.get', 'GET', '/v1/imports/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('imports.list', 'GET', '/v1/imports', null, $input);
    }

    public function cancel(string $id): array
    {
        return $this->transmit('imports.cancel', 'POST', '/v1/imports/:id/cancel', $id, null);
    }
}
