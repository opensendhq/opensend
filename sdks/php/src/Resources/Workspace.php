<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Workspace extends ResourceGroup
{
    public function get(): array
    {
        return $this->transmit('workspace.get', 'GET', '/v1/workspace', null, null);
    }

    public function update(array $input = []): array
    {
        return $this->transmit('workspace.update', 'PATCH', '/v1/workspace', null, $input);
    }
}
