<?php

declare(strict_types=1);

namespace OpenSend;

use DateTimeImmutable;
use DateTimeInterface;
use DateTimeZone;
use Generator;
use JsonException;
use RuntimeException;
use SensitiveParameter;
use stdClass;
use WeakMap;

final class Client
{
    use ClientResources;

    private const KEY_PATTERN = '/\A[\x21-\x7e]+\z/';
    private const PATH_PARAM = '/:([A-Za-z][A-Za-z0-9]*)/';
    private const UNSAFE = '/[\x00-\x20\x7f]/';
    private const CONTROL = '/[\x00-\x1f\x7f]/';
    private const VALID_TEXT = '//u';
    private const LOOPBACK = ['localhost', '127.0.0.1', '::1'];
    private const BODY_VERBS = ['POST', 'PATCH', 'PUT'];
    private const REMOVAL = 'DELETE';
    private const REDIRECTS = [301, 302, 303, 307, 308];
    private const DOT_SEGMENTS = ['.', '..'];
    private const SEGMENT_KEPT = ['%21' => '!', '%2A' => '*', '%27' => "'", '%28' => '(', '%29' => ')'];
    private const QUERY_KEPT = ['%2A' => '*'];
    private const HTTPS = 'https';
    private const HTTP = 'http';
    private const JSON_TYPE = 'application/json';
    private const ID = 'id';
    private const IDEMPOTENCY_FIELD = 'idempotencyKey';
    private const LIMIT = 'limit';
    private const OFFSET = 'offset';
    private const AFTER = 'after';
    private const BEFORE = 'before';
    private const CURSOR = 'cursor';
    private const ITEMS = 'data';
    private const MORE = 'hasMore';
    private const FOLLOWING = 'next';
    private const SECONDS = '/\A[0-9]+\z/';
    private const HTTP_DATE = 'D, d M Y H:i:s \G\M\T';
    private const UNIX_TIME = 'U.u';
    private const US_PER_MS = 1000;
    private const UTC = 'UTC';
    private const TIME_FORMAT = 'Y-m-d\TH:i:s.v\Z';
    private const TIMEOUT_MAX = 2147483.647;
    private const PORT_MAX = 65535;
    private const MS_PER_SECOND = 1000;
    private const SUCCESS_FROM = 200;
    private const SUCCESS_TO = 299;
    private const PLAIN_DIGITS = 21;
    private const SMALL_POWER = -6;
    private const SHORTEST_DIGITS = 17;
    private const JSON_FLAGS = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR;
    private const MISSING_KEY = 'Give an API key: new ' . self::class . '($key), or set ' . Constants::KEY_ENV . '.';
    private const INVALID_TIMEOUT = 'Give timeout as a number of seconds, above 0 and up to 2147483.647.';
    private const INVALID_RETRIES = 'Give maxRetries as a whole number from 0 to ' . Constants::RETRIES_MAX . '.';
    private const INVALID_IDEMPOTENCY = 'Give idempotencyKey without a line break or any other control character.';
    private const NOT_A_LIST = 'Client::each() takes a list call of the client, such as $client->contacts->list(...), without before.';
    private const REDIRECTED = 'The API answered with a redirect, which the client does not follow, so the key never goes to another address. Check baseUrl or ' . Constants::URL_ENV . '.';

    private static ?WeakMap $keys = null;

    private static ?array $listing = null;

    public readonly string $baseUrl;

    public readonly int|float $timeout;

    public readonly int $maxRetries;

    public function __construct(
        #[SensitiveParameter] ?string $apiKey = null,
        ?string $baseUrl = null,
        mixed $timeout = null,
        mixed $maxRetries = null,
    ) {
        $key = trim($apiKey ?? self::environment(Constants::KEY_ENV));
        if ($key === '') {
            throw new OpenSendException(self::MISSING_KEY, Constants::MISSING_KEY_CODE);
        }
        if (preg_match(self::KEY_PATTERN, $key) !== 1) {
            throw self::invalid(Constants::INVALID_KEY_MESSAGE);
        }

        $given = trim($baseUrl ?? self::environment(Constants::URL_ENV));
        $this->baseUrl = self::address(rtrim($given, '/'));
        $this->timeout = self::seconds($timeout);
        $this->maxRetries = self::retries($maxRetries);
        self::$keys ??= new WeakMap();
        self::$keys[$this] = $key;
        $this->bindResources($this->transmit(...));
    }

    private static function environment(string $name): string
    {
        $value = getenv($name);

        return is_string($value) ? $value : '';
    }

    private static function invalid(string $message): OpenSendException
    {
        return new OpenSendException($message, Constants::INVALID_OPTION_CODE);
    }

    private static function address(string $given): string
    {
        if ($given === '') {
            return Constants::DEFAULT_URL;
        }
        if (preg_match(self::VALID_TEXT, $given) !== 1 || preg_match(self::UNSAFE, $given) === 1) {
            throw self::invalid(Constants::INVALID_ADDRESS_MESSAGE);
        }

        $parts = parse_url($given);
        $scheme = strtolower(is_array($parts) ? ($parts['scheme'] ?? '') : '');
        $host = trim(is_array($parts) ? ($parts['host'] ?? '') : '', '[]');
        $port = is_array($parts) ? ($parts['port'] ?? 1) : 0;
        $secure = $scheme === self::HTTPS
            || ($scheme === self::HTTP && in_array(strtolower($host), self::LOOPBACK, true));
        if (!$secure || $host === '' || $port < 1 || $port > self::PORT_MAX) {
            throw self::invalid(Constants::INVALID_ADDRESS_MESSAGE);
        }

        return $given;
    }

    private static function seconds(mixed $value): int|float
    {
        if ($value === null) {
            return Constants::TIMEOUT_SECONDS;
        }
        $valid = (is_int($value) || is_float($value))
            && is_finite((float) $value)
            && $value > 0
            && $value <= self::TIMEOUT_MAX;
        if (!$valid) {
            throw self::invalid(self::INVALID_TIMEOUT);
        }

        return $value;
    }

    private static function retries(mixed $value): int
    {
        if ($value === null) {
            return 0;
        }
        if (!is_int($value) || $value < 0 || $value > Constants::RETRIES_MAX) {
            throw self::invalid(self::INVALID_RETRIES);
        }

        return $value;
    }

    public static function each(callable $call, array $input = []): Generator
    {
        if (($input[self::BEFORE] ?? null) !== null) {
            throw self::invalid(self::NOT_A_LIST);
        }
        $input[self::LIMIT] ??= Constants::PAGE_LIMIT;
        $offset = $input[self::OFFSET] ?? 0;
        [$page, $fields] = self::first($call, $input);
        while (true) {
            $items = is_array($page) && is_array($page[self::ITEMS] ?? null) ? array_values($page[self::ITEMS]) : [];
            foreach ($items as $item) {
                yield $item;
            }
            if ($items === []) {
                return;
            }
            $last = $items[count($items) - 1];
            $id = is_array($last) && is_string($last[self::ID] ?? null) ? $last[self::ID] : null;
            if (in_array(self::CURSOR, $fields, true)) {
                $following = $page[self::FOLLOWING] ?? null;
                if ($following === null || $following === '' || $following === false) {
                    return;
                }
                $input[self::CURSOR] = $following;
            } elseif (($page[self::MORE] ?? null) === false) {
                return;
            } elseif ($id !== null && in_array(self::AFTER, $fields, true)) {
                $input[self::AFTER] = $id;
                unset($input[self::OFFSET]);
            } elseif (in_array(self::OFFSET, $fields, true)) {
                $offset = (int) $offset + count($items);
                $input[self::OFFSET] = $offset;
            } else {
                return;
            }
            $page = $call($input);
        }
    }

    private static function first(callable $call, array $input): array
    {
        $saved = self::$listing;
        self::$listing = [];
        try {
            $page = $call($input);
            $found = self::$listing;
        } finally {
            self::$listing = $saved;
        }
        if ($found === []) {
            throw self::invalid(self::NOT_A_LIST);
        }

        return [$page, $found[0]];
    }

    private static function listed(string $name): void
    {
        if (self::$listing !== []) {
            return;
        }
        $fields = Constants::LISTS[$name] ?? null;
        if ($fields === null) {
            throw self::invalid(self::NOT_A_LIST);
        }
        self::$listing = [$fields];
    }

    private static function keyed(array $input): bool
    {
        $key = $input[self::IDEMPOTENCY_FIELD] ?? null;

        return is_string($key) && $key !== '';
    }

    private static function retryable(OpenSendException $error, string $verb, bool $keyed): bool
    {
        if ($error->status === Constants::RATE_LIMITED) {
            return true;
        }
        if (!in_array($verb, Constants::SAFE_VERBS, true) && !$keyed) {
            return false;
        }
        if ($error->status === null) {
            return in_array($error->getCode(), [Constants::NETWORK_CODE, Constants::TIMEOUT_CODE], true);
        }

        return in_array($error->status, Constants::RETRY_STATUSES, true);
    }

    private static function waitOf(OpenSendException $error, int $attempt): int
    {
        if ($error->retryAfter !== null) {
            return (int) min($error->retryAfter * self::MS_PER_SECOND, Constants::RETRY_WAIT_MAX_MS) * self::US_PER_MS;
        }
        $grown = min(Constants::RETRY_BASE_MS * 2 ** $attempt, Constants::RETRY_WAIT_MAX_MS);

        return (int) (($grown / 2 + mt_rand() / mt_getrandmax() * ($grown / 2)) * self::US_PER_MS);
    }

    private static function retryAfterOf(?string $given): ?int
    {
        $given = trim($given ?? '');
        if (preg_match(self::SECONDS, $given) === 1) {
            return (int) $given;
        }
        $at = DateTimeImmutable::createFromFormat(self::HTTP_DATE, $given, new DateTimeZone(self::UTC));
        if ($at === false) {
            return null;
        }

        return max(0, (int) ceil((float) $at->format(self::UNIX_TIME) - microtime(true)));
    }

    private function transmit(
        string $name,
        string $verb,
        string $path,
        ?string $id,
        ?array $input,
        ?string $idempotencyKey = null,
    ): mixed {
        self::listed($name);
        if (preg_match(self::CONTROL, $idempotencyKey ?? '') === 1) {
            throw self::invalid(self::INVALID_IDEMPOTENCY);
        }
        [$target, $body] = self::requestOf($name, $verb, $path, $id, $input ?? []);
        $headers = [
            'Authorization: Bearer ' . (self::$keys[$this] ?? ''),
            'Accept: ' . self::JSON_TYPE,
            'User-Agent: ' . Constants::AGENT,
            'Expect:',
        ];
        if ($body !== null) {
            $headers[] = 'Content-Type: ' . self::JSON_TYPE;
        }
        if ($idempotencyKey !== null && $idempotencyKey !== '') {
            $headers[] = Constants::IDEMPOTENCY_HEADER . ': ' . $idempotencyKey;
        }

        $keyed = ($idempotencyKey !== null && $idempotencyKey !== '') || self::keyed($input ?? []);
        for ($attempt = 0; ; $attempt++) {
            try {
                return self::answered(...$this->exchange($verb, $this->baseUrl . $target, $headers, $body));
            } catch (OpenSendException $error) {
                if ($attempt >= $this->maxRetries || !self::retryable($error, $verb, $keyed)) {
                    throw $error;
                }
                usleep(self::waitOf($error, $attempt));
            }
        }
    }

    private static function requestOf(string $name, string $verb, string $path, ?string $id, array $input): array
    {
        if ($id !== null) {
            $input[self::ID] = $id;
        }
        $target = preg_replace_callback(
            self::PATH_PARAM,
            static function (array $found) use ($name, &$input): string {
                return self::segment($name, $found[1], $input);
            },
            $path,
        );
        if (in_array($verb, self::BODY_VERBS, true)) {
            return [$target, json_encode((object) self::jsonable($input), self::JSON_FLAGS)];
        }

        return [$target . self::query($input), null];
    }

    private static function segment(string $name, string $param, array &$input): string
    {
        $value = $input[$param] ?? null;
        if ($value === null || $value === '') {
            throw new OpenSendException("{$name} needs {$param}.", Constants::MISSING_PARAMETER_CODE);
        }

        $text = self::textOf($value);
        if (in_array($text, self::DOT_SEGMENTS, true)) {
            throw new OpenSendException(
                "{$name} cannot take . or .. as {$param}.",
                Constants::MISSING_PARAMETER_CODE,
            );
        }

        unset($input[$param]);

        return strtr(rawurlencode($text), self::SEGMENT_KEPT);
    }

    private static function query(array $input): string
    {
        $pairs = [];
        foreach ($input as $name => $value) {
            if ($value === null) {
                continue;
            }
            $items = is_array($value) && array_is_list($value) ? $value : [$value];
            foreach ($items as $item) {
                $pairs[] = self::formText((string) $name) . '=' . self::formText(self::textOf($item));
            }
        }

        return $pairs === [] ? '' : '?' . implode('&', $pairs);
    }

    private static function formText(string $text): string
    {
        return strtr(urlencode($text), self::QUERY_KEPT);
    }

    private static function textOf(mixed $value): string
    {
        return match (true) {
            is_string($value) => $value,
            $value === null => 'null',
            is_bool($value) => $value ? 'true' : 'false',
            is_int($value) => (string) $value,
            is_float($value) => self::numberText($value),
            $value instanceof DateTimeInterface => self::moment($value),
            default => json_encode(self::jsonable($value), self::JSON_FLAGS),
        };
    }

    private static function numberText(float $value): string
    {
        if (is_nan($value)) {
            return 'NaN';
        }
        if (is_infinite($value)) {
            return $value > 0 ? 'Infinity' : '-Infinity';
        }
        if ($value === floor($value) && abs($value) < 10 ** self::PLAIN_DIGITS) {
            return number_format($value, 0, '', '');
        }

        [$digits, $power] = self::decimal(abs($value));

        return ($value < 0 ? '-' : '') . self::written($digits, $power);
    }

    private static function decimal(float $value): array
    {
        $shortest = sprintf('%.' . (self::SHORTEST_DIGITS - 1) . 'e', $value);
        for ($digits = 1; $digits < self::SHORTEST_DIGITS; $digits++) {
            $tried = sprintf('%.' . ($digits - 1) . 'e', $value);
            if ((float) $tried === $value) {
                $shortest = $tried;
                break;
            }
        }
        [$mantissa, $exponent] = explode('e', $shortest);

        return [rtrim(str_replace('.', '', $mantissa), '0'), (int) $exponent + 1];
    }

    private static function written(string $digits, int $power): string
    {
        $size = strlen($digits);
        if ($size <= $power && $power <= self::PLAIN_DIGITS) {
            return $digits . str_repeat('0', $power - $size);
        }
        if ($power > 0 && $power <= self::PLAIN_DIGITS) {
            return substr($digits, 0, $power) . '.' . substr($digits, $power);
        }
        if ($power > self::SMALL_POWER && $power <= 0) {
            return '0.' . str_repeat('0', -$power) . $digits;
        }
        $head = $size === 1 ? $digits : $digits[0] . '.' . substr($digits, 1);

        return $head . 'e' . ($power > 0 ? '+' : '-') . abs($power - 1);
    }

    private static function jsonable(mixed $value): mixed
    {
        if ($value instanceof DateTimeInterface) {
            return self::moment($value);
        }
        if (is_array($value)) {
            return array_map(self::jsonable(...), $value);
        }
        if ($value instanceof stdClass) {
            return (object) array_map(self::jsonable(...), get_object_vars($value));
        }

        return $value;
    }

    private static function moment(DateTimeInterface $time): string
    {
        return DateTimeImmutable::createFromInterface($time)
            ->setTimezone(new DateTimeZone(self::UTC))
            ->format(self::TIME_FORMAT);
    }

    private function exchange(
        string $verb,
        string $url,
        #[SensitiveParameter] array $headers,
        ?string $body,
    ): array {
        $requestId = null;
        $retryAfter = null;
        $milliseconds = (int) ceil($this->timeout * self::MS_PER_SECOND);
        $handle = curl_init();
        curl_setopt_array($handle, [
            CURLOPT_URL => $url,
            CURLOPT_CUSTOMREQUEST => $verb,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_NOSIGNAL => true,
            CURLOPT_TIMEOUT_MS => $milliseconds,
            CURLOPT_CONNECTTIMEOUT_MS => $milliseconds,
            CURLOPT_HEADERFUNCTION => static function ($handle, string $line) use (&$requestId, &$retryAfter): int {
                $pair = explode(':', $line, 2);
                if (count($pair) === 2 && strtolower(trim($pair[0])) === Constants::REQUEST_ID_HEADER) {
                    $requestId = trim($pair[1]);
                }
                if (count($pair) === 2 && strtolower(trim($pair[0])) === Constants::RETRY_AFTER_HEADER) {
                    $retryAfter = trim($pair[1]);
                }

                return strlen($line);
            },
        ]);
        if ($body !== null) {
            curl_setopt_array($handle, self::sentOnce($body));
        }
        if ($verb !== self::REMOVAL) {
            Connections::join($handle);
        }

        $text = curl_exec($handle);
        $failed = curl_errno($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        if ($failed !== 0 || !is_string($text)) {
            $cause = new RuntimeException(curl_error($handle), $failed);
            if ($failed === CURLE_OPERATION_TIMEDOUT) {
                throw new OpenSendException(
                    Constants::TIMEOUT_MESSAGE,
                    Constants::TIMEOUT_CODE,
                    previous: $cause,
                );
            }
            if ($status === 0) {
                throw new OpenSendException(
                    Constants::NETWORK_MESSAGE,
                    Constants::NETWORK_CODE,
                    previous: $cause,
                );
            }

            throw new OpenSendException(
                Constants::UNEXPECTED_MESSAGE,
                Constants::UNEXPECTED_CODE,
                $status,
                null,
                $requestId,
                $cause,
            );
        }

        return [$status, $text, $requestId, self::retryAfterOf($retryAfter)];
    }

    private static function sentOnce(string $body): array
    {
        $sent = 0;

        return [
            CURLOPT_UPLOAD => true,
            CURLOPT_INFILESIZE => strlen($body),
            CURLOPT_READFUNCTION => static function ($handle, $file, int $most) use ($body, &$sent): string {
                $part = substr($body, $sent, $most);
                $sent += strlen($part);

                return $part;
            },
        ];
    }

    private static function answered(int $status, string $text, ?string $requestId, ?int $retryAfter): mixed
    {
        if (in_array($status, self::REDIRECTS, true)) {
            throw new OpenSendException(
                self::REDIRECTED,
                Constants::UNEXPECTED_CODE,
                $status,
                null,
                $requestId,
            );
        }
        if ($status < self::SUCCESS_FROM || $status > self::SUCCESS_TO) {
            throw self::refusal($text, $status, $requestId, $retryAfter);
        }

        try {
            return json_decode($text, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException $error) {
            throw new OpenSendException(
                Constants::UNEXPECTED_MESSAGE,
                Constants::UNEXPECTED_CODE,
                $status,
                null,
                $requestId,
                $error,
            );
        }
    }

    private static function refusal(string $text, int $status, ?string $requestId, ?int $retryAfter): OpenSendException
    {
        $parsed = json_decode($text, true);
        $error = is_array($parsed) ? ($parsed['error'] ?? null) : null;
        $detail = is_array($error) ? $error : [];

        return new OpenSendException(
            self::textual($detail['message'] ?? null) ?? Constants::UNEXPECTED_MESSAGE,
            self::textual($detail['code'] ?? null) ?? Constants::UNEXPECTED_CODE,
            $status,
            self::textual($detail['type'] ?? null),
            self::textual($detail['requestId'] ?? null) ?? $requestId,
            retryAfter: $retryAfter,
        );
    }

    private static function textual(mixed $value): ?string
    {
        return is_string($value) && $value !== '' ? $value : null;
    }
}
