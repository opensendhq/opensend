<?php

declare(strict_types=1);

namespace OpenSend;

use CurlHandle;

final class Connections
{
    private const KEPT_SECONDS = 30;
    private const SHARED = [CURL_LOCK_DATA_CONNECT, CURL_LOCK_DATA_DNS, CURL_LOCK_DATA_SSL_SESSION];
    private const COMMAND_LINES = ['cli', 'phpdbg'];
    private const WITHOUT_FORKS = 'Windows';
    private const LEFT = '1';

    private static array $shares = [];
    private static array $pairs = [];

    public static function join(CurlHandle $handle): void
    {
        $process = (int) getmypid();
        if (self::onACommandLine() && self::hasForked($process)) {
            unset(self::$shares[$process]);
        }
        curl_setopt($handle, CURLOPT_SHARE, self::$shares[$process] ??= self::share());
        if (defined('CURLOPT_MAXAGE_CONN')) {
            curl_setopt($handle, CURLOPT_MAXAGE_CONN, self::KEPT_SECONDS);
        }
    }

    private static function share(): object
    {
        if (function_exists('curl_share_init_persistent') && !self::onACommandLine()) {
            return curl_share_init_persistent(self::SHARED);
        }
        $share = curl_share_init();
        foreach (self::SHARED as $kind) {
            curl_share_setopt($share, CURLSHOPT_SHARE, $kind);
        }

        return $share;
    }

    private static function onACommandLine(): bool
    {
        return in_array(PHP_SAPI, self::COMMAND_LINES, true);
    }

    private static function hasForked(int $process): bool
    {
        if (PHP_OS_FAMILY === self::WITHOUT_FORKS) {
            return false;
        }
        if (!isset(self::$pairs[$process])) {
            register_shutdown_function(static fn () => self::quietly(static fn () => self::leave($process)));
        }

        return self::quietly(static function () use ($process): bool {
            [$mine, $copied] = self::$pairs[$process] ?? [null, null];
            self::$pairs[$process] = self::pair();
            if (!is_resource($mine) || !is_resource($copied)) {
                return true;
            }
            fclose($copied);

            return !self::isClosedAcross($mine);
        });
    }

    private static function pair(): array
    {
        $made = function_exists('stream_socket_pair')
            ? stream_socket_pair(STREAM_PF_UNIX, STREAM_SOCK_STREAM, 0)
            : false;

        return $made === false ? [null, null] : $made;
    }

    private static function leave(int $parent): void
    {
        $copied = self::$pairs[$parent][1];
        if ((int) getmypid() !== $parent && is_resource($copied) && !self::isClosedAcross($copied)) {
            fwrite($copied, self::LEFT);
        }
    }

    private static function isClosedAcross($end): bool
    {
        stream_set_blocking($end, false);

        return fread($end, 1) === '' && stream_get_meta_data($end)['eof'];
    }

    private static function quietly(callable $body): mixed
    {
        set_error_handler(static fn (): bool => true);
        try {
            return $body();
        } finally {
            restore_error_handler();
        }
    }
}
