<?php

declare(strict_types=1);

namespace OpenSend\Resources;

use OpenSend\ResourceGroup;

final class Metrics extends ResourceGroup
{
    public function get(array $input = []): array
    {
        return $this->transmit('metrics.get', 'GET', '/v1/metrics', null, $input);
    }

    public function inspect(array $input = []): array
    {
        return $this->transmit('metrics.inspect', 'GET', '/v1/metrics/statistics', null, $input);
    }
}
