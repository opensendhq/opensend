<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Images extends ResourceGroup
{
    public function add(array $input = []): array
    {
        return $this->transmit('images.add', 'POST', '/v1/images', null, $input);
    }

    public function upload(array $input = []): array
    {
        return $this->transmit('images.upload', 'POST', '/v1/images/upload', null, $input);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('images.list', 'GET', '/v1/images', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('images.get', 'GET', '/v1/images/:id', $id, null);
    }

    public function remove(string $id): array
    {
        return $this->transmit('images.remove', 'DELETE', '/v1/images/:id', $id, null);
    }
}
