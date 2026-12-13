<?php

declare(strict_types=1);

namespace OpenSend;

use Closure;

abstract class ResourceGroup
{
    public function __construct(private readonly Closure $send)
    {
    }

    protected function transmit(
        string $name,
        string $verb,
        string $path,
        ?string $id,
        ?array $input,
        ?string $idempotencyKey = null,
    ): mixed {
        return ($this->send)($name, $verb, $path, $id, $input, $idempotencyKey);
    }
}
