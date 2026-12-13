<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Logs extends ResourceGroup
{
    public function list(array $input = []): array
    {
        return $this->transmit('logs.list', 'GET', '/v1/logs', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('logs.get', 'GET', '/v1/logs/:id', $id, null);
    }
}
