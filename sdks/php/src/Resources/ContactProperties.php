<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class ContactProperties extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('contactProperties.create', 'POST', '/v1/contact-properties', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('contactProperties.list', 'GET', '/v1/contact-properties', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('contactProperties.get', 'GET', '/v1/contact-properties/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('contactProperties.update', 'PATCH', '/v1/contact-properties/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('contactProperties.remove', 'DELETE', '/v1/contact-properties/:id', $id, null);
    }
}
