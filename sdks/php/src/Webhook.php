<?php

declare(strict_types=1);

namespace OpenSend;

use DateTimeInterface;
use SensitiveParameter;

final class Webhook
{
    public const SIGNATURE_HEADER = Constants::SIGNATURE_HEADER;

    private const SIGNATURE_TIME = 't';
    private const SIGNATURE_VERSION = 'v1';
    private const SIGNATURE_PART = ',';
    private const SIGNATURE_PAIR = '=';
    private const SIGNATURE_DIGEST = 'sha256';
    private const INVALID_TOLERANCE = 'Give toleranceSeconds as a number of 0 or more, and now as a DateTimeInterface or a number of seconds.';

    public static function verify(
        mixed $payload,
        mixed $signature,
        #[SensitiveParameter] mixed $secret,
        mixed $toleranceSeconds = Constants::TOLERANCE_SECONDS,
        mixed $now = null,
    ): array {
        $moment = $now instanceof DateTimeInterface ? (float) $now->format('U.u') : $now;
        $moment ??= microtime(true);
        if (!self::finite($toleranceSeconds) || $toleranceSeconds < 0 || !self::finite($moment)) {
            throw new OpenSendException(self::INVALID_TOLERANCE, Constants::INVALID_OPTION_CODE);
        }

        $seconds = null;
        $given = [];
        foreach (explode(self::SIGNATURE_PART, is_string($signature) ? $signature : '') as $part) {
            $pair = explode(self::SIGNATURE_PAIR, trim($part));
            $value = $pair[1] ?? '';
            if ($pair[0] === self::SIGNATURE_TIME) {
                $seconds ??= $value;
            }
            if ($pair[0] === self::SIGNATURE_VERSION && $value !== '') {
                $given[] = $value;
            }
        }
        $seconds ??= '';
        $at = is_numeric($seconds) ? (float) $seconds : null;
        if ($at === null || !is_finite($at) || $given === []) {
            throw self::refused(Constants::SIGNATURE_MISSING_MESSAGE);
        }
        if (abs($moment - $at) > $toleranceSeconds) {
            throw self::refused(Constants::SIGNATURE_OLD_MESSAGE);
        }
        if (!is_string($secret) || $secret === '') {
            throw self::refused(Constants::NO_SECRET_MESSAGE);
        }

        $body = is_string($payload) ? $payload : '';
        $expected = hash_hmac(self::SIGNATURE_DIGEST, $seconds . '.' . $body, $secret);
        $matched = false;
        foreach ($given as $value) {
            $matched = hash_equals($expected, $value) || $matched;
        }
        if (!$matched) {
            throw self::refused(Constants::SIGNATURE_WRONG_MESSAGE);
        }

        $event = json_decode($body, true);
        $known = is_array($event) && is_string($event['id'] ?? null) && is_string($event['type'] ?? null);
        if (!$known) {
            throw self::refused(Constants::SIGNATURE_BODY_MESSAGE);
        }

        return $event;
    }

    private static function finite(mixed $value): bool
    {
        return (is_int($value) || is_float($value)) && is_finite((float) $value);
    }

    private static function refused(string $message): OpenSendException
    {
        return new OpenSendException($message, Constants::INVALID_SIGNATURE_CODE);
    }
}
