<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Billing extends ResourceGroup
{
    public function plans(): array
    {
        return $this->transmit('billing.plans', 'GET', '/v1/billing/plans', null, null);
    }

    public function checkout(array $input = []): array
    {
        return $this->transmit('billing.checkout', 'POST', '/v1/billing/checkout', null, $input);
    }

    public function portal(): array
    {
        return $this->transmit('billing.portal', 'POST', '/v1/billing/portal', null, null);
    }

    public function invoices(): array
    {
        return $this->transmit('billing.invoices', 'GET', '/v1/billing/invoices', null, null);
    }
}
