<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Notes extends ResourceGroup
{
    public function create(string $id, array $input = []): array
    {
        return $this->transmit('notes.create', 'POST', '/v1/threads/:id/notes', $id, $input);
    }

    public function remove(string $id, array $input = []): array
    {
        return $this->transmit('notes.remove', 'DELETE', '/v1/threads/:id/notes/:note', $id, $input);
    }
}
