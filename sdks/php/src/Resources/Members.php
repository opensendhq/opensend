<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Members extends ResourceGroup
{
    public function invite(array $input = []): array
    {
        return $this->transmit('members.invite', 'POST', '/v1/members', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('members.list', 'GET', '/v1/members', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('members.update', 'PATCH', '/v1/members/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('members.remove', 'DELETE', '/v1/members/:id', $id, null);
    }
}
