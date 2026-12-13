<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class ApiKeys extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('apiKeys.create', 'POST', '/v1/api-keys', null, $input);
    }

    public function enroll(array $input = []): array
    {
        return $this->transmit('apiKeys.enroll', 'POST', '/v1/api-keys/enroll', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('apiKeys.list', 'GET', '/v1/api-keys', null, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('apiKeys.remove', 'DELETE', '/v1/api-keys/:id', $id, null);
    }
}
