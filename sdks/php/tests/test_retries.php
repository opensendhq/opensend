<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\Tests\Server;
use OpenSend\Tests\Suite;

use function OpenSend\Tests\codeOf;
use function OpenSend\Tests\json;
use function OpenSend\Tests\refused;

use const OpenSend\Tests\KEY;

function busy(int $status, array $headers = ['Retry-After' => '0']): array
{
    return json(['error' => ['code' => 'busy', 'message' => 'Busy.']], $status, $headers);
}

function verbsOf(Server $server): array
{
    return array_map(static fn (array $seen): string => $seen['verb'], $server->seen());
}

Suite::test('sends a call once unless asked', static function (): void {
    Server::open([busy(503)], static function (Server $server): void {
        $error = refused(static fn () => (new Client(KEY, baseUrl: $server->url))->domains->list());
        Suite::same([503, 1], [$error->status, count($server->seen())]);
    });
});

Suite::test('tries a refusal for going too fast again after the wait it names', static function (): void {
    $list = json(['object' => 'list', 'data' => [], 'total' => 0, 'hasMore' => false]);
    Server::open([busy(429), busy(429), $list], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, maxRetries: 2);
        Suite::same('list', $client->domains->list()['object']);
        Suite::same(['GET', 'GET', 'GET'], verbsOf($server));
    });
});

Suite::test('gives up after the last try with the wait the API named', static function (): void {
    Server::open([busy(429), busy(429), busy(429)], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, maxRetries: 2);
        $error = refused(static fn () => $client->domains->list());
        Suite::same([429, 0, 3], [$error->status, $error->retryAfter, count($server->seen())]);
    });
});

Suite::test('never tries a write again after a server error without an idempotency key', static function (): void {
    Server::open([busy(500)], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, maxRetries: 3);
        $error = refused(static fn () => $client->domains->create(['name' => 'mail.example.com']));
        Suite::same([500, 1], [$error->status, count($server->seen())]);
    });
});

Suite::test('tries a write with an idempotency key again', static function (): void {
    Server::open([busy(500), json(['id' => 'em_1'])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, maxRetries: 3);
        $client->emails->send(['to' => 'b@example.com'], idempotencyKey: 'order-1');
        Suite::same(['POST', 'POST'], verbsOf($server));
        Suite::same(
            ['order-1', 'order-1'],
            array_map(static fn (array $seen): string => $seen['headers']['idempotency-key'], $server->seen()),
        );
    });
    Server::open([busy(502), json(['id' => 'em_1'])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, maxRetries: 1);
        $client->emails->send(['to' => 'b@example.com', 'idempotencyKey' => 'order-2']);
        Suite::same(['POST', 'POST'], verbsOf($server));
    });
});

Suite::test('reads Retry-After as seconds or as a date', static function (): void {
    $later = gmdate('D, d M Y H:i:s \G\M\T', time() + 3600);
    $replies = [busy(429, ['Retry-After' => $later]), busy(503, ['Retry-After' => 'Wed, 21 Oct 2015 07:28:00 GMT']), busy(500, [])];
    Server::open($replies, static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $wait = refused(static fn () => $client->domains->list())->retryAfter;
        Suite::truthy($wait >= 3500 && $wait <= 3600, "a date an hour away gave {$wait}");
        Suite::same(0, refused(static fn () => $client->domains->list())->retryAfter);
        Suite::same(null, refused(static fn () => $client->domains->list())->retryAfter);
    });
});

Suite::test('refuses a number of tries outside 0 to 10', static function (): void {
    foreach ([-1, 11, 1.5, '2', true] as $given) {
        Suite::same('invalid_option', codeOf(static fn () => new Client(KEY, maxRetries: $given)), var_export($given, true));
    }
    Suite::same(
        [0, 10, 0],
        array_map(static fn (?int $given): int => (new Client(KEY, maxRetries: $given))->maxRetries, [0, 10, null]),
    );
});
