<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Ask extends ResourceGroup
{
    public function send(array $input = []): array
    {
        return $this->transmit('ask.send', 'POST', '/v1/ask', null, $input);
    }
}
