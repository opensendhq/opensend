<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Contacts extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('contacts.create', 'POST', '/v1/contacts', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('contacts.list', 'GET', '/v1/contacts', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('contacts.get', 'GET', '/v1/contacts/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('contacts.update', 'PATCH', '/v1/contacts/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('contacts.remove', 'DELETE', '/v1/contacts/:id', $id, null);
    }
}
