<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Account extends ResourceGroup
{
    public function get(): array
    {
        return $this->transmit('account.get', 'GET', '/v1/account', null, null);
    }
}
