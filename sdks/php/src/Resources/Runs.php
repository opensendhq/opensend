<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Runs extends ResourceGroup
{
    public function list(array $input = []): array
    {
        return $this->transmit('runs.list', 'GET', '/v1/automations/:automationId/runs', null, $input);
    }

    public function get(string $id, array $input = []): array
    {
        return $this->transmit('runs.get', 'GET', '/v1/automations/:automationId/runs/:id', $id, $input);
    }

    public function cancel(string $id, array $input = []): array
    {
        return $this->transmit('runs.cancel', 'POST', '/v1/automations/:automationId/runs/:id/cancel', $id, $input);
    }

    public function retry(string $id, array $input = []): array
    {
        return $this->transmit('runs.retry', 'POST', '/v1/automations/:automationId/runs/:id/retry', $id, $input);
    }
}
