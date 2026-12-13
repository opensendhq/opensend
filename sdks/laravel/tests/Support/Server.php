<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests\Support;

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
            [PHP_BINARY, __DIR__ . '/replies.php', $this->replies, $this->seen],
            [1 => ['pipe', 'w'], 2 => ['file', '/dev/null', 'w']],
            $this->pipes,
        );
        $this->url = 'http://127.0.0.1:' . trim((string) fgets($this->pipes[1]));
    }

    public static function answer(mixed $value, int $status = 200): array
    {
        return [
            'status' => $status,
            'body' => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ];
    }

    public function seen(): array
    {
        $lines = array_filter(explode("\n", (string) file_get_contents($this->seen)));

        return array_map(static function (string $line): array {
            $entry = json_decode($line, true);
            $entry['body'] = json_decode(base64_decode($entry['body']), true);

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
