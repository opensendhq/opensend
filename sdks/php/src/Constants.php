<?php

declare(strict_types=1);

namespace OpenSend;

final class Constants
{
    public const VERSION = '1.0.0';
    public const SIGNATURE_HEADER = 'opensend-signature';
    public const NAME = 'OpenSend';
    public const AGENT = 'opensend-php/1.0.0';
    public const DEFAULT_URL = 'https://api.opensend.sh';
    public const KEY_ENV = 'OPENSEND_API_KEY';
    public const URL_ENV = 'OPENSEND_API_URL';
    public const REQUEST_ID_HEADER = 'x-request-id';
    public const IDEMPOTENCY_HEADER = 'idempotency-key';
    public const TIMEOUT_SECONDS = 30;
    public const TOLERANCE_SECONDS = 300;
    public const MISSING_KEY_CODE = 'missing_api_key';
    public const MISSING_PARAMETER_CODE = 'missing_parameter';
    public const NETWORK_CODE = 'network_error';
    public const TIMEOUT_CODE = 'timeout';
    public const UNEXPECTED_CODE = 'unexpected_response';
    public const INVALID_SIGNATURE_CODE = 'invalid_signature';
    public const INVALID_OPTION_CODE = 'invalid_option';
    public const NETWORK_MESSAGE = 'The API could not be reached.';
    public const TIMEOUT_MESSAGE = 'The API did not answer in time.';
    public const UNEXPECTED_MESSAGE = 'The API answered with something unexpected.';
    public const INVALID_ADDRESS_MESSAGE = 'Give the API an address that starts with https://, or http:// on this computer.';
    public const INVALID_KEY_MESSAGE = 'The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.';
    public const NO_SECRET_MESSAGE = 'No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.';
    public const SIGNATURE_MISSING_MESSAGE = 'The webhook has no signature, or one that cannot be read.';
    public const SIGNATURE_OLD_MESSAGE = 'The webhook is too old, or the clocks are too far apart.';
    public const SIGNATURE_WRONG_MESSAGE = 'The signature does not match: the secret is wrong or the body was changed.';
    public const SIGNATURE_BODY_MESSAGE = 'The webhook body is not the JSON of an event.';
}
