<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Templates extends ResourceGroup
{
    public function create(array $input = []): array
    {
        return $this->transmit('templates.create', 'POST', '/v1/templates', null, $input);
    }

    public function get(string $id): array
    {
        return $this->transmit('templates.get', 'GET', '/v1/templates/:id', $id, null);
    }

    public function list(array $input = []): array
    {
        return $this->transmit('templates.list', 'GET', '/v1/templates', null, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('templates.update', 'PATCH', '/v1/templates/:id', $id, $input);
    }

    public function edit(string $id, array $input = []): array
    {
        return $this->transmit('templates.edit', 'POST', '/v1/templates/:id/edit', $id, $input);
    }

    public function publish(string $id): array
    {
        return $this->transmit('templates.publish', 'POST', '/v1/templates/:id/publish', $id, null);
    }

    public function test(string $id, array $input = []): array
    {
        return $this->transmit('templates.test', 'POST', '/v1/templates/:id/test', $id, $input);
    }

    public function render(array $input = []): array
    {
        return $this->transmit('templates.render', 'POST', '/v1/templates/render', null, $input);
    }

    public function duplicate(string $id, array $input = []): array
    {
        return $this->transmit('templates.duplicate', 'POST', '/v1/templates/:id/duplicate', $id, $input);
    }

    public function versions(string $id, array $input = []): array
    {
        return $this->transmit('templates.versions', 'GET', '/v1/templates/:id/versions', $id, $input);
    }

    public function version(string $id, array $input = []): array
    {
        return $this->transmit('templates.version', 'GET', '/v1/templates/:id/versions/:version', $id, $input);
    }

    public function restore(string $id, array $input = []): array
    {
        return $this->transmit('templates.restore', 'POST', '/v1/templates/:id/versions/:version/restore', $id, $input);
    }

    public function remove(string $id): array
    {
        return $this->transmit('templates.remove', 'DELETE', '/v1/templates/:id', $id, null);
    }

    public function starters(array $input = []): array
    {
        return $this->transmit('templates.starters', 'GET', '/v1/template-starters', null, $input);
    }

    public function starter(string $id, array $input = []): array
    {
        return $this->transmit('templates.starter', 'GET', '/v1/template-starters/:id', $id, $input);
    }
}
