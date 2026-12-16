<?php

declare(strict_types=1);

namespace OpenSend;

use Exception;
use Throwable;

final class OpenSendException extends Exception
{
    public function __construct(
        string $message,
        string $code,
        public readonly ?int $status = null,
        public readonly ?string $type = null,
        public readonly ?string $requestId = null,
        ?Throwable $previous = null,
        public readonly ?int $retryAfter = null,
    ) {
        parent::__construct($message, 0, $previous);
        $this->code = $code;
    }
}
