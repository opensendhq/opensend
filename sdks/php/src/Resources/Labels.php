<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Labels extends ResourceGroup
{
    public function create(string $id, array $input = []): array
    {
        return $this->transmit('labels.create', 'POST', '/v1/inboxes/:id/labels', $id, $input);
    }

    public function update(string $id, array $input = []): array
    {
        return $this->transmit('labels.update', 'PATCH', '/v1/inboxes/:id/labels/:label', $id, $input);
    }

    public function remove(string $id, array $input = []): array
    {
        return $this->transmit('labels.remove', 'DELETE', '/v1/inboxes/:id/labels/:label', $id, $input);
    }
}
