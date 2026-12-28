<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Drafts extends ResourceGroup
{
    public function create(array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('drafts.create', 'POST', '/v1/drafts', null, $input, $idempotencyKey);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('drafts.list', 'GET', '/v1/drafts', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('drafts.get', 'GET', '/v1/drafts/:id', $id, null);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('drafts.update', 'PATCH', '/v1/drafts/:id', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('drafts.remove', 'DELETE', '/v1/drafts/:id', $id, null);
    }

    public function send(string $id, array $input = [], ?string $idempotencyKey = null): array
    {
        return $this->transmit('drafts.send', 'POST', '/v1/drafts/:id/send', $id, $input, $idempotencyKey);
    }

    public function write(array $input = []): array
    {
        return $this->transmit('drafts.write', 'POST', '/v1/drafts/write', null, $input);
    }
}
