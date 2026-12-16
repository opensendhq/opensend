<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\Tests\Server;
use OpenSend\Tests\Suite;

use function OpenSend\Tests\codeOf;
use function OpenSend\Tests\json;

use const OpenSend\Tests\KEY;

function pageOf(array $ids, array $more = []): array
{
    $data = array_map(static fn (string $id): array => ['object' => 'contact', 'id' => $id], $ids);

    return json(['object' => 'list', 'data' => $data, ...$more]);
}

function pathsOf(Server $server): array
{
    return array_map(static fn (array $seen): string => $seen['path'], $server->seen());
}

function idsOf(iterable $items): array
{
    $ids = [];
    foreach ($items as $item) {
        $ids[] = $item['id'];
    }

    return $ids;
}

Suite::test('each walks a list by the id of the last item', static function (): void {
    Server::open([pageOf(['ct_1', 'ct_2'], ['hasMore' => true]), pageOf(['ct_3'], ['hasMore' => false])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        Suite::same(['ct_1', 'ct_2', 'ct_3'], idsOf(Client::each($client->contacts->list(...), ['limit' => 2, 'q' => 'ada'])));
        Suite::same(['/v1/contacts?limit=2&q=ada', '/v1/contacts?limit=2&q=ada&after=ct_2'], pathsOf($server));
    });
});

Suite::test('each starts at an offset once and goes on by the id of the last item', static function (): void {
    Server::open([pageOf(['ct_3', 'ct_4'], ['hasMore' => true]), pageOf(['ct_5'], ['hasMore' => false])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        Suite::same(['ct_3', 'ct_4', 'ct_5'], idsOf(Client::each($client->contacts->list(...), ['limit' => 2, 'offset' => 2])));
        Suite::same(['/v1/contacts?limit=2&offset=2', '/v1/contacts?limit=2&after=ct_4'], pathsOf($server));
    });
});

Suite::test('each walks the suppressions by the cursor each page names', static function (): void {
    $pages = [pageOf(['sup_1'], ['hasMore' => true, 'next' => 'n1']), pageOf(['sup_2'], ['hasMore' => false, 'next' => null])];
    Server::open($pages, static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        Suite::same(['sup_1', 'sup_2'], idsOf(Client::each($client->suppressions->list(...))));
        Suite::same(['/v1/suppressions?limit=100', '/v1/suppressions?limit=100&cursor=n1'], pathsOf($server));
    });
});

Suite::test('each walks a list with no cursor by offset', static function (): void {
    $pages = [pageOf(['v_1', 'v_2'], ['hasMore' => true]), pageOf(['v_3'], ['hasMore' => true]), pageOf([])];
    Server::open($pages, static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $versions = static fn (array $input): array => $client->templates->versions('tpl_1', $input);
        Suite::same(['v_1', 'v_2', 'v_3'], idsOf(Client::each($versions, ['limit' => 2])));
        Suite::same([
            '/v1/templates/tpl_1/versions?limit=2',
            '/v1/templates/tpl_1/versions?limit=2&offset=2',
            '/v1/templates/tpl_1/versions?limit=2&offset=3',
        ], pathsOf($server));
    });
});

Suite::test('each asks for the next page only when the loop gets there', static function (): void {
    Server::open([pageOf(['ct_1', 'ct_2'], ['hasMore' => true]), pageOf(['ct_3'], ['hasMore' => false])], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $pages = Client::each($client->contacts->list(...));
        Suite::same([], pathsOf($server));
        foreach ($pages as $contact) {
            Suite::same('ct_1', $contact['id']);
            break;
        }
        Suite::same(['/v1/contacts?limit=100'], pathsOf($server));
    });
});

Suite::test('each refuses what is not a list and sends nothing', static function (): void {
    Server::open([], static function (Server $server): void {
        $client = new Client(KEY, baseUrl: $server->url);
        $walk = static function (iterable $items): void {
            foreach ($items as $item) {
                Suite::truthy(false, 'an item came back');
            }
        };
        Suite::same('invalid_option', codeOf(static fn () => $walk(Client::each($client->domains->create(...), ['name' => 'mail.example.com']))));
        Suite::same('invalid_option', codeOf(static fn () => $walk(Client::each($client->contacts->list(...), ['before' => 'ct_9']))));
        Suite::same('invalid_option', codeOf(static fn () => $walk(Client::each(static fn (array $input): array => ['data' => []]))));
        Suite::same([], pathsOf($server));
    });
});
