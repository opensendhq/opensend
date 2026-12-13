<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests;

use OpenSend\Laravel\OpenSendServiceProvider;
use OpenSend\Laravel\Tests\Support\Server;
use Orchestra\Testbench\TestCase as Testbench;

abstract class TestCase extends Testbench
{
    protected const KEY = 'os_test_key';
    protected const SECRET = 'whsec_test_secret';

    private array $servers = [];

    protected function getPackageProviders($app): array
    {
        return [OpenSendServiceProvider::class];
    }

    protected function defineEnvironment($app): void
    {
        $app['config']->set('opensend.key', self::KEY);
        $app['config']->set('opensend.webhook.secret', self::SECRET);
        $app['config']->set('mail.default', 'opensend');
        $app['config']->set('mail.mailers.opensend', ['transport' => 'opensend']);
        $app['config']->set('mail.from', ['address' => 'hello@mail.example.com', 'name' => 'Acme']);
    }

    protected function tearDown(): void
    {
        foreach ($this->servers as $server) {
            $server->close();
        }
        $this->servers = [];
        parent::tearDown();
    }

    protected function served(array ...$replies): Server
    {
        $server = new Server(...$replies);
        $this->servers[] = $server;
        $this->app['config']->set('opensend.url', $server->url);

        return $server;
    }

    protected function signed(string $body, ?int $at = null, string $secret = self::SECRET): string
    {
        $at ??= time();

        return "t={$at},v1=" . hash_hmac('sha256', "{$at}.{$body}", $secret);
    }
}
