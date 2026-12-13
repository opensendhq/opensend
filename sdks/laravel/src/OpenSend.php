<?php

declare(strict_types=1);

namespace OpenSend\Laravel;

use BadMethodCallException;
use OpenSend\Client;
use OpenSend\ResourceGroup;

final class OpenSend
{
    public function __construct(private readonly Client $client)
    {
    }

    public function client(): Client
    {
        return $this->client;
    }

    public function __call(string $name, array $arguments): ResourceGroup
    {
        $resource = get_object_vars($this->client)[$name] ?? null;
        if ($arguments !== [] || !$resource instanceof ResourceGroup) {
            throw new BadMethodCallException(sprintf(
                '%s has no resource named %s. Call one as %s()->list().',
                Client::class,
                $name,
                'emails',
            ));
        }

        return $resource;
    }
}
