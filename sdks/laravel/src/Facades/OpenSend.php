<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Facades;

use Illuminate\Support\Facades\Facade;
use OpenSend\Laravel\OpenSend as Root;

final class OpenSend extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return Root::class;
    }
}
