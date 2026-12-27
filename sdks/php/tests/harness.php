<?php

declare(strict_types=1);

namespace OpenSend\Tests;

use ErrorException;
use OpenSend\OpenSendException;
use Throwable;

const KEY = 'os_test_key';

error_reporting(E_ALL);
set_error_handler(static function (int $level, string $message, string $file, int $line): bool {
    throw new ErrorException($message, 0, $level, $file, $line);
});

function load(?string $given): void
{
    if ($given !== null && str_ends_with($given, 'autoload.php')) {
        require $given;

        return;
    }
    $source = $given ?? dirname(__DIR__) . '/src';
    spl_autoload_register(static function (string $class) use ($source): void {
        $prefix = 'OpenSend\\';
        if (!str_starts_with($class, $prefix) || str_starts_with($class, __NAMESPACE__)) {
            return;
        }
        $file = $source . '/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
        if (is_file($file)) {
            require $file;
        }
    });
}

function reply(int $status = 200, string $body = '{}', array $headers = [], float $delay = 0): array
{
    return ['status' => $status, 'body' => $body, 'headers' => $headers, 'delay' => $delay];
}

function json(mixed $value, int $status = 200, array $headers = []): array
{
    return reply($status, json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $headers);
}

function closedPort(): string
{
    $probe = stream_socket_server('tcp://127.0.0.1:0');
    $name = (string) stream_socket_get_name($probe, false);
    fclose($probe);

    return 'http://127.0.0.1:' . substr($name, strrpos($name, ':') + 1);
}

function withEnv(array $values, callable $body): void
{
    $saved = [];
    foreach ($values as $name => $value) {
        $saved[$name] = getenv($name);
        putenv($value === null ? $name : "{$name}={$value}");
    }
    try {
        $body();
    } finally {
        foreach ($saved as $name => $value) {
            putenv($value === false ? $name : "{$name}={$value}");
        }
    }
}

function codeOf(callable $body): string
{
    try {
        $body();
    } catch (OpenSendException $error) {
        return $error->getCode();
    }

    return '';
}

function refused(callable $body): OpenSendException
{
    try {
        $body();
    } catch (OpenSendException $error) {
        Suite::count();

        return $error;
    }

    throw new Failure('nothing was refused');
}

final class Failure extends \Exception
{
}

final class Server
{
    public readonly string $url;

    private $process;

    private array $pipes = [];

    private string $replies;

    private string $seen;

    public function __construct(array ...$replies)
    {
        $this->replies = (string) tempnam(sys_get_temp_dir(), 'replies');
        $this->seen = (string) tempnam(sys_get_temp_dir(), 'seen');
        file_put_contents($this->replies, json_encode($replies));
        $this->process = proc_open(
            [PHP_BINARY, __DIR__ . '/server.php', $this->replies, $this->seen],
            [1 => ['pipe', 'w'], 2 => ['file', '/dev/null', 'w']],
            $this->pipes,
        );
        $this->url = 'http://127.0.0.1:' . trim((string) fgets($this->pipes[1]));
    }

    public static function open(array $replies, callable $body): void
    {
        $server = new self(...$replies);
        try {
            $body($server);
        } finally {
            $server->close();
        }
    }

    public function seen(): array
    {
        $lines = array_filter(explode("\n", (string) file_get_contents($this->seen)));

        return array_map(static function (string $line): array {
            $entry = json_decode($line, true);
            $entry['body'] = base64_decode($entry['body']);

            return $entry;
        }, array_values($lines));
    }

    public function close(): void
    {
        proc_terminate($this->process);
        fclose($this->pipes[1]);
        proc_close($this->process);
        unlink($this->replies);
        unlink($this->seen);
    }
}

final class KeepAlive
{
    public readonly string $url;

    private $process;

    private array $pipes = [];

    private string $seen;

    public function __construct(int $answered, int $perConnection)
    {
        $this->seen = (string) tempnam(sys_get_temp_dir(), 'kept');
        $this->process = proc_open(
            [PHP_BINARY, __DIR__ . '/keep_alive.php', (string) $answered, (string) $perConnection, $this->seen],
            [1 => ['pipe', 'w'], 2 => ['file', '/dev/null', 'w']],
            $this->pipes,
        );
        $this->url = 'http://127.0.0.1:' . trim((string) fgets($this->pipes[1]));
    }

    public static function open(callable $body, int $answered = 1000, int $perConnection = 1000): void
    {
        $server = new self($answered, $perConnection);
        try {
            $body($server);
        } finally {
            proc_terminate($server->process);
            fclose($server->pipes[1]);
            proc_close($server->process);
            unlink($server->seen);
        }
    }

    public function requests(): array
    {
        return array_values(array_filter($this->lines(), static fn (string $line): bool => $line !== 'connection'));
    }

    public function connections(): int
    {
        return count($this->lines()) - count($this->requests());
    }

    private function lines(): array
    {
        return array_values(array_filter(explode("\n", (string) file_get_contents($this->seen))));
    }
}

final class Suite
{
    private static int $ran = 0;

    private static int $assertions = 0;

    private static array $failures = [];

    public static function count(): void
    {
        self::$assertions++;
    }

    public static function test(string $name, callable $body): void
    {
        self::$ran++;
        try {
            $body();
        } catch (Throwable $error) {
            $where = basename($error->getFile()) . ':' . $error->getLine();
            self::$failures[] = "{$name}: " . $error::class . ": {$error->getMessage()} ({$where})";
        }
    }

    public static function same(mixed $wanted, mixed $got, string $note = ''): void
    {
        self::count();
        if ($wanted !== $got) {
            $about = $note === '' ? '' : " for {$note}";
            throw new Failure(var_export($got, true) . ' is not ' . var_export($wanted, true) . $about);
        }
    }

    public static function truthy(bool $held, string $note): void
    {
        self::count();
        if (!$held) {
            throw new Failure($note);
        }
    }

    public static function holds(string $part, string $whole): void
    {
        self::truthy(str_contains($whole, $part), var_export($whole, true) . " does not hold {$part}");
    }

    public static function lacks(string $part, string $whole): void
    {
        self::truthy(!str_contains($whole, $part), var_export($whole, true) . " holds {$part}");
    }

    public static function report(): never
    {
        foreach (self::$failures as $failure) {
            echo "FAILED {$failure}\n";
        }
        $failed = count(self::$failures);
        echo self::$ran . ' runs, ' . self::$assertions . " assertions, {$failed} failures\n";
        exit($failed === 0 ? 0 : 1);
    }
}
