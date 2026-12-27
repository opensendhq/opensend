<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\Tests\KeepAlive;
use OpenSend\Tests\Suite;

use function OpenSend\Tests\closedPort;
use function OpenSend\Tests\codeOf;

use const OpenSend\Tests\KEY;

const MAIL = ['from' => 'a@example.com', 'to' => 'b@example.com', 'subject' => 'Hi'];

function callsWithABody(): array
{
    return [
        'a send' => static fn (Client $client): array => $client->emails->send(MAIL),
        'a send with a key' => static fn (Client $client): array => $client->emails->send(MAIL, idempotencyKey: 'once'),
        'a change' => static fn (Client $client): array => $client->webhooks->update('wh_1', ['enabled' => false]),
    ];
}

function answeredByAWebRequest(string $page): string
{
    for ($tried = 0; $tried < 100; $tried++) {
        try {
            return (string) file_get_contents($page);
        } catch (ErrorException) {
            usleep(30000);
        }
    }

    return '';
}

Suite::test('every client shares one connection', static function (): void {
    KeepAlive::open(static function (KeepAlive $server): void {
        for ($made = 0; $made < 3; $made++) {
            $client = new Client(KEY, baseUrl: $server->url);
            $client->emails->get('em_1');
            foreach (callsWithABody() as $call) {
                $call($client);
            }
        }
        Suite::same([12, 1], [count($server->requests()), $server->connections()]);
    });
});

Suite::test('a write on a connection that drops is never sent again', static function (): void {
    foreach (callsWithABody() as $name => $call) {
        KeepAlive::open(static function (KeepAlive $server) use ($name, $call): void {
            $client = new Client(KEY, baseUrl: $server->url);
            $client->workspace->get();
            Suite::same('network_error', codeOf(static fn () => $call($client)), $name);
            Suite::same([2, 1], [count($server->requests()), $server->connections()], $name);
        }, answered: 1);
    }
});

Suite::test('a removal opens a connection of its own, which cURL never repeats', static function (): void {
    KeepAlive::open(static function (KeepAlive $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $client->workspace->get();
        Suite::same('network_error', codeOf(static fn () => $client->webhooks->remove('wh_1')));
        Suite::same(['GET /v1/workspace', 'DELETE /v1/webhooks/wh_1'], $server->requests());
        Suite::same(2, $server->connections());
    }, answered: 1);
});

Suite::test('a connection the server closed is not used again', static function (): void {
    KeepAlive::open(static function (KeepAlive $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        foreach (callsWithABody() as $call) {
            $call($client);
            usleep(20000);
        }
        Suite::same([3, 3], [count($server->requests()), $server->connections()]);
    }, perConnection: 1);
});

Suite::test('a fork leaves neither process on a connection of the other', static function (): void {
    if (!function_exists('pcntl_fork')) {
        return;
    }
    KeepAlive::open(static function (KeepAlive $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $client->emails->get('before');
        $gone = pcntl_fork();
        if ($gone === 0) {
            exit(0);
        }
        pcntl_waitpid($gone, $status);
        $client->emails->get('after');
        $client->emails->get('after');
        Suite::same([3, 2], [count($server->requests()), $server->connections()], 'a child that is gone');
        $alive = pcntl_fork();
        if ($alive === 0) {
            $client->emails->get('child');
            usleep(300000);
            exit(0);
        }
        $client->emails->get('beside');
        $client->emails->get('beside');
        pcntl_waitpid($alive, $status);
        $client->emails->get('beside');
        Suite::same(0, pcntl_wexitstatus($status), 'the child ends without an error');
        Suite::same([7, 4], [count($server->requests()), $server->connections()], 'a child that is alive');
    });
});

Suite::test('a long body arrives whole', static function (): void {
    KeepAlive::open(static function (KeepAlive $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        foreach ([1, 65536, 3000000] as $size) {
            $body = json_encode(['html' => str_repeat('é', $size)], JSON_UNESCAPED_UNICODE);
            $answer = $client->emails->send(['html' => str_repeat('é', $size)]);
            Suite::same([strlen($body), md5($body)], [$answer['length'], $answer['hash']]);
        }
    });
});

Suite::test('web requests share a connection where PHP can keep one', static function (): void {
    KeepAlive::open(static function (KeepAlive $server): void {
        $page = tempnam(sys_get_temp_dir(), 'page') . '.php';
        $lines = [
            '<?php',
            'require ' . var_export(__DIR__ . '/harness.php', true) . ';',
            'OpenSend\Tests\load(null);',
            '$client = new OpenSend\Client("os_key", baseUrl: ' . var_export($server->url, true) . ');',
            'echo $client->emails->send(["subject" => "Hi"])["path"];',
        ];
        file_put_contents($page, implode("\n", $lines));
        $address = substr(closedPort(), strlen('http://'));
        $web = proc_open([PHP_BINARY, '-S', $address, $page], [2 => ['file', '/dev/null', 'w']], $pipes);
        try {
            for ($asked = 0; $asked < 3; $asked++) {
                Suite::same('/v1/emails', answeredByAWebRequest("http://{$address}/"));
            }
            $kept = function_exists('curl_share_init_persistent') ? 1 : 3;
            Suite::same([3, $kept], [count($server->requests()), $server->connections()]);
        } finally {
            proc_terminate($web);
            proc_close($web);
            unlink($page);
        }
    });
});
