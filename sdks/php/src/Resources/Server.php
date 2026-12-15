<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Server extends ResourceGroup
{
    public function get(): array
    {
        return $this->transmit('server.get', 'GET', '/v1/server', null, null);
    }

    public function inspect(): array
    {
        return $this->transmit('server.inspect', 'GET', '/v1/server/sending', null, null);
    }
}
