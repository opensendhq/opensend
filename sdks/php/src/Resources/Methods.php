<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Methods extends ResourceGroup
{
    public function list(array $input = []): array
    {
        return $this->transmit('methods.list', 'GET', '/v1/methods', null, $input);
    }
}
