<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Suppressions extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('suppressions.create', 'POST', '/v1/suppressions', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('suppressions.list', 'GET', '/v1/suppressions', null, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('suppressions.remove', 'DELETE', '/v1/suppressions/:id', $id, null);
    }
}
