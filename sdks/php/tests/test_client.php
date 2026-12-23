<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\OpenSendException;
use OpenSend\Tests\Server;
use OpenSend\Tests\Suite;

use function OpenSend\Tests\closedPort;
use function OpenSend\Tests\codeOf;
use function OpenSend\Tests\json;
use function OpenSend\Tests\refused;
use function OpenSend\Tests\reply;
use function OpenSend\Tests\withEnv;

use const OpenSend\Tests\KEY;

Suite::test('reads the key and the address from the environment', static function (): void {
    Server::open([json(['object' => 'account'])], static function (Server $server): void {
        withEnv(
            ['OPENSEND_API_KEY' => 'os_from_env', 'OPENSEND_API_URL' => "{$server->url}/"],
            static function () use ($server): void {
                $client = new Client();
                Suite::same($server->url, $client->baseUrl);
                Suite::same(['object' => 'account'], $client->account->get());
            },
        );
        Suite::same('Bearer os_from_env', $server->seen()[0]['headers']['authorization']);
    });
});

Suite::test('calls the cloud when no address is given', static function (): void {
    withEnv(['OPENSEND_API_URL' => ''], static function (): void {
        Suite::same('https://api.opensend.sh', (new Client(KEY))->baseUrl);
        Suite::same('https://api.opensend.sh', (new Client(KEY, baseUrl: ''))->baseUrl);
    });
});

Suite::test('what is passed wins over the environment', static function (): void {
    withEnv(
        ['OPENSEND_API_KEY' => 'os_env', 'OPENSEND_API_URL' => 'https://env.example.com'],
        static function (): void {
            $client = new Client(KEY, baseUrl: 'https://mail.example.com');
            Suite::same('https://mail.example.com', $client->baseUrl);
        },
    );
});

Suite::test('refuses a missing key', static function (): void {
    withEnv(['OPENSEND_API_KEY' => null], static function (): void {
        $error = refused(static fn () => new Client());
        Suite::same('missing_api_key', $error->getCode());
        Suite::holds('OPENSEND_API_KEY', $error->getMessage());
        Suite::same('missing_api_key', codeOf(static fn () => new Client('  ')));
    });
});

Suite::test('refuses a key a header cannot carry and never repeats it', static function (): void {
    $keys = [
        "os_live_first\nos_live_second",
        "os_live_key\u{200B}",
        'os live key',
        'os_live_kéy',
        "os_live_\xff",
    ];
    foreach ($keys as $key) {
        $error = refused(static fn () => new Client($key));
        Suite::same('invalid_option', $error->getCode());
        Suite::lacks('os_live', $error->getMessage());
        Suite::same(null, $error->getPrevious());
    }
});

Suite::test('refuses an address that is not https unless it is this computer', static function (): void {
    $refusedAddresses = [
        'api.opensend.sh',
        'http://api.opensend.sh',
        'ftp://api.opensend.sh',
        'https://',
        'https://exa mple.com',
        'https://example.com:99999',
        'https://example.com:0',
        'http://localhost.example.com',
    ];
    foreach ($refusedAddresses as $address) {
        Suite::same('invalid_option', codeOf(static fn () => new Client(KEY, baseUrl: $address)), $address);
    }
    $taken = [
        'http://localhost:2222',
        'http://127.0.0.1',
        'http://[::1]:8080',
        'https://mail.example.com',
        'HTTPS://Mail.Example.com/api',
    ];
    foreach ($taken as $address) {
        Suite::same('', codeOf(static fn () => new Client(KEY, baseUrl: $address)), $address);
    }
    Suite::same('https://mail.example.com', (new Client(KEY, baseUrl: 'https://mail.example.com//'))->baseUrl);
});

Suite::test('refuses a timeout that is not seconds above zero', static function (): void {
    foreach ([0, -1, INF, NAN, true, '30', 2147484] as $timeout) {
        $code = codeOf(static fn () => new Client(KEY, timeout: $timeout));
        Suite::same('invalid_option', $code, var_export($timeout, true));
    }
    foreach ([0.5, 30, 2147483.647] as $timeout) {
        Suite::same($timeout, (new Client(KEY, timeout: $timeout))->timeout);
    }
    Suite::same(30, (new Client(KEY))->timeout);
});

Suite::test('refuses a setting that is not text', static function (): void {
    $thrown = null;
    try {
        new Client(123);
    } catch (TypeError $error) {
        $thrown = $error;
    }
    Suite::truthy($thrown !== null, 'a key that is a number was taken');
});

Suite::test('never shows the key', static function (): void {
    $client = new Client('os_secret_value', baseUrl: 'https://mail.example.com');
    ob_start();
    var_dump($client, $client->emails);
    $shown = [
        ob_get_clean(),
        print_r($client, true),
        var_export($client, true),
        json_encode($client),
        print_r((array) $client, true),
        print_r(clone $client, true),
    ];
    foreach ($shown as $text) {
        Suite::lacks('os_secret_value', (string) $text);
    }
    $kept = null;
    try {
        serialize($client);
    } catch (Throwable $error) {
        $kept = $error;
    }
    Suite::truthy($kept !== null, 'a client was written out with serialize');
});

Suite::test('leaves the key out of the trace of an error', static function (): void {
    $saved = ini_set('zend.exception_ignore_args', '0');
    try {
        $client = new Client('os_secret_value', baseUrl: closedPort());
        $error = refused(static fn () => $client->emails->send(['to' => 'b@example.com']));
        Suite::same('network_error', $error->getCode());
        Suite::lacks('os_secret_value', print_r($error->getTrace(), true));
        $error = refused(static fn () => new Client("os_secret_value\nmore"));
        Suite::lacks('os_secret_value', print_r($error->getTrace(), true));
    } finally {
        ini_set('zend.exception_ignore_args', (string) $saved);
    }
});

Suite::test('sends a call as one request with its idempotency key', static function (): void {
    Server::open([json(['object' => 'email', 'id' => 'em_1'])], static function (Server $server): void {
        $input = ['from' => 'Acme <a@example.com>', 'to' => 'b@example.com', 'subject' => 'Café'];
        $email = (new Client(KEY, baseUrl: $server->url))->emails->send($input, idempotencyKey: 'order-1042');
        Suite::same(['object' => 'email', 'id' => 'em_1'], $email);
        $seen = $server->seen()[0];
        Suite::same(['POST', '/v1/emails'], [$seen['verb'], $seen['path']]);
        Suite::same($input, json_decode($seen['body'], true));
        Suite::holds('Café', $seen['body']);
        Suite::same('Bearer ' . KEY, $seen['headers']['authorization']);
        Suite::same('application/json', $seen['headers']['accept']);
        Suite::same('application/json', $seen['headers']['content-type']);
        Suite::same('order-1042', $seen['headers']['idempotency-key']);
        Suite::same(1, preg_match('#\Aopensend-php/\d+\.\d+\.\d+\z#', $seen['headers']['user-agent']));
        Suite::truthy(!isset($seen['headers']['expect']), 'the request asked the server to wait');
    });
});

Suite::test('refuses an idempotency key that would end its header, and sends nothing', static function (): void {
    $body = '{"to":"eve@example.net"}';
    $keys = [
        "order\r\nContent-Length: 24\r\n\r\n{$body}",
        "order\nX-Other: 1",
        "order\rX-Other: 1",
        "order-1042\n",
        "order\0",
        "order\x7f",
    ];
    Server::open([json([]), json([])], static function (Server $server) use ($keys): void {
        $emails = (new Client(KEY, baseUrl: $server->url, maxRetries: 1))->emails;
        foreach ($keys as $key) {
            $error = refused(static fn () => $emails->send(['to' => 'b@example.com'], idempotencyKey: $key));
            Suite::same('invalid_option', $error->getCode());
            Suite::lacks('order', $error->getMessage());
        }
        Suite::same([], $server->seen());
    });
});

Suite::test('sends no idempotency header when none is given', static function (): void {
    Server::open([json([])], static function (Server $server): void {
        (new Client(KEY, baseUrl: $server->url))->emails->send(['to' => 'b@example.com']);
        Suite::truthy(!isset($server->seen()[0]['headers']['idempotency-key']), 'a key was sent');
    });
});

Suite::test('sends an empty input as an object and keeps an empty object inside one', static function (): void {
    Server::open([json([]), json([])], static function (Server $server): void {
        $emails = (new Client(KEY, baseUrl: $server->url))->emails;
        $emails->send();
        $emails->send(['tags' => [], 'data' => new stdClass(), 'nested' => ['held' => (object) []]]);
        Suite::same('{}', $server->seen()[0]['body']);
        Suite::same('{"tags":[],"data":{},"nested":{"held":{}}}', $server->seen()[1]['body']);
    });
});

Suite::test('reads by id with no query and no body', static function (): void {
    Server::open([json(['id' => 'em_1'])], static function (Server $server): void {
        (new Client(KEY, baseUrl: $server->url))->emails->get('em_1');
        $seen = $server->seen()[0];
        Suite::same(['GET', '/v1/emails/em_1', ''], [$seen['verb'], $seen['path'], $seen['body']]);
        Suite::truthy(!isset($seen['headers']['content-type']), 'a read named a content type');
    });
});

Suite::test('fills every path parameter and encodes it', static function (): void {
    Server::open([json([]), json([]), json([])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $client->audiences->leave('aud 1', ['contact' => 'ada@example.com']);
        $client->runs->get('run_1', ['automationId' => 'auto/1']);
        $client->emails->update('em_1', ['scheduledAt' => '2026-12-05T09:00:00Z']);
        $seen = $server->seen();
        Suite::same('DELETE', $seen[0]['verb']);
        Suite::same('/v1/audiences/aud%201/contacts/ada%40example.com', $seen[0]['path']);
        Suite::same('/v1/automations/auto%2F1/runs/run_1', $seen[1]['path']);
        Suite::same('/v1/emails/em_1', $seen[2]['path']);
        Suite::same(['scheduledAt' => '2026-12-05T09:00:00Z'], json_decode($seen[2]['body'], true));
    });
});

Suite::test('puts the input of a read in the query as the TypeScript SDK does', static function (): void {
    Server::open([json([])], static function (Server $server): void {
        (new Client(KEY, baseUrl: $server->url))->emails->list([
            'limit' => 2,
            'q' => 'a b~*',
            'tags' => ['x', 'y'],
            'skip' => null,
            'deep' => ['a' => 1],
            'on' => true,
            'ratio' => 2.0,
        ]);
        Suite::same(
            '/v1/emails?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2',
            $server->seen()[0]['path'],
        );
    });
});

Suite::test('writes a number in a query as JavaScript does', static function (): void {
    $numbers = [0.1, 123.456, 0.000001, 1.5e-7, 1e21, 2.5e300, -0.0, -3.0, 7, 1e15, 0.1 + 0.2, 1e-7];
    Server::open([json([])], static function (Server $server) use ($numbers): void {
        (new Client(KEY, baseUrl: $server->url))->emails->list(['n' => $numbers]);
        $query = explode('?', $server->seen()[0]['path'], 2)[1];
        $written = array_map(
            static fn (string $pair): string => urldecode(explode('=', $pair, 2)[1]),
            explode('&', $query),
        );
        Suite::same(
            [
                '0.1',
                '123.456',
                '0.000001',
                '1.5e-7',
                '1e+21',
                '2.5e+300',
                '0',
                '-3',
                '7',
                '1000000000000000',
                '0.30000000000000004',
                '1e-7',
            ],
            $written,
        );
    });
});

Suite::test('sends a time as an ISO date', static function (): void {
    Server::open([json([])], static function (Server $server): void {
        $at = new DateTimeImmutable('2026-12-05T10:00:00+01:00');
        (new Client(KEY, baseUrl: $server->url))->emails->update('em_9', ['scheduledAt' => $at]);
        Suite::same('{"scheduledAt":"2026-12-05T09:00:00.000Z"}', $server->seen()[0]['body']);
    });
});

Suite::test('refuses a missing parameter and a dot segment', static function (): void {
    $client = new Client(KEY, baseUrl: 'https://mail.example.com');
    $error = refused(static fn () => $client->emails->get(''));
    Suite::same(['missing_parameter', 'emails.get needs id.'], [$error->getCode(), $error->getMessage()]);
    $error = refused(static fn () => $client->runs->get('run_1'));
    Suite::same('runs.get needs automationId.', $error->getMessage());
    foreach (['.', '..'] as $given) {
        $error = refused(static fn () => $client->apiKeys->remove($given));
        Suite::same(
            ['missing_parameter', 'apiKeys.remove cannot take . or .. as id.'],
            [$error->getCode(), $error->getMessage()],
        );
    }
});

Suite::test('keeps the code, the type, the status and the request id the API gave', static function (): void {
    $refusal = [
        'error' => [
            'type' => 'not_found_error',
            'code' => 'not_found',
            'message' => 'No such email.',
            'requestId' => 'req_1',
        ],
    ];
    Server::open([json($refusal, 404)], static function (Server $server): void {
        $error = refused(static fn () => (new Client(KEY, baseUrl: $server->url))->emails->get('em_0'));
        Suite::same(
            [404, 'not_found', 'not_found_error', 'req_1', 'No such email.'],
            [$error->status, $error->getCode(), $error->type, $error->requestId, $error->getMessage()],
        );
        Suite::same(null, $error->getPrevious());
    });
});

Suite::test('turns any error answer into its error whatever its body', static function (): void {
    foreach (['null', '[]', '{"error":null}', '{"error":{"code":7,"message":["x"]}}', 'oops', ''] as $body) {
        $answer = reply(500, $body, ['x-request-id' => 'req_9']);
        Server::open([$answer], static function (Server $server) use ($body): void {
            $error = refused(static fn () => (new Client(KEY, baseUrl: $server->url))->emails->get('em_1'));
            Suite::same(
                ['unexpected_response', 500, 'req_9'],
                [$error->getCode(), $error->status, $error->requestId],
                $body,
            );
        });
    }
});

Suite::test('follows no redirect so the key never reaches another address', static function (): void {
    $moved = reply(302, '', ['Location' => 'https://elsewhere.example/v1/emails']);
    Server::open([$moved, json([])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $error = refused(static fn () => $client->emails->send(['to' => 'b@example.com']));
        Suite::same(1, count($server->seen()));
        Suite::same(['unexpected_response', 302], [$error->getCode(), $error->status]);
        Suite::holds('redirect', $error->getMessage());
    });
});

Suite::test('says when an answer is not JSON', static function (): void {
    Server::open([reply(200, '<html>', ['x-request-id' => 'req_2'])], static function (Server $server): void {
        $error = refused(static fn () => (new Client(KEY, baseUrl: $server->url))->emails->get('em_1'));
        Suite::same(
            ['unexpected_response', 200, 'req_2'],
            [$error->getCode(), $error->status, $error->requestId],
        );
        Suite::truthy($error->getPrevious() !== null, 'the cause was dropped');
    });
});

Suite::test('answers with arrays whose keys are the names of the API', static function (): void {
    $answer = ['object' => 'email', 'id' => 'em_1', 'to' => ['a@example.com'], 'tags' => [['name' => 'x']]];
    Server::open([json($answer)], static function (Server $server) use ($answer): void {
        Suite::same($answer, (new Client(KEY, baseUrl: $server->url))->emails->get('em_1'));
    });
});

Suite::test('tells a timeout from a lost network and keeps the cause', static function (): void {
    Server::open([reply(200, '{}', [], 0.8)], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, timeout: 0.2);
        $late = refused(static fn () => $client->emails->get('em_1'));
        Suite::same('timeout', $late->getCode());
        Suite::truthy($late->getPrevious() !== null, 'the cause of the timeout was dropped');
    });
    $lost = refused(static fn () => (new Client(KEY, baseUrl: closedPort()))->emails->get('em_1'));
    Suite::same(['network_error', null], [$lost->getCode(), $lost->status]);
    Suite::truthy($lost->getPrevious() !== null, 'the cause of the lost network was dropped');
});

Suite::test('never tries a call again', static function (): void {
    Server::open([reply(200, '{}', [], 0.5), json([])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url, timeout: 0.2);
        refused(static fn () => $client->emails->get('em_1'));
        usleep(900000);
        Suite::same(1, count($server->seen()));
    });
});

Suite::test('an error carries what it was made with', static function (): void {
    $error = new OpenSendException('No.', 'not_found', 404, 'not_found_error', 'req_1');
    Suite::same(
        ['No.', 'not_found', 404, 'not_found_error', 'req_1'],
        [$error->getMessage(), $error->getCode(), $error->status, $error->type, $error->requestId],
    );
    Suite::truthy($error instanceof Exception, 'the error is not an exception');
});
