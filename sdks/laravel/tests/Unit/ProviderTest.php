<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests\Unit;

use BadMethodCallException;
use Illuminate\Support\ServiceProvider;
use OpenSend\Client;
use OpenSend\Constants;
use OpenSend\Laravel\Facades\OpenSend;
use OpenSend\Laravel\OpenSendServiceProvider;
use OpenSend\Laravel\Tests\TestCase;
use OpenSend\OpenSendException;
use OpenSend\Resources\Emails;
use ReflectionClass;

final class ProviderTest extends TestCase
{
    public function test_the_client_is_built_once_from_the_config(): void
    {
        $this->app['config']->set('opensend.url', 'http://127.0.0.1:2222');
        $this->app['config']->set('opensend.timeout', '12.5');

        $client = $this->app->make(Client::class);

        $this->assertSame($client, $this->app->make(Client::class));
        $this->assertSame('http://127.0.0.1:2222', $client->baseUrl);
        $this->assertSame(12.5, $client->timeout);
        $this->assertSame(0, $client->maxRetries);
    }

    public function test_the_retries_come_from_the_config(): void
    {
        $this->app['config']->set('opensend.max_retries', '3');

        $this->assertSame(3, $this->app->make(Client::class)->maxRetries);
    }

    public function test_the_defaults_are_those_of_the_sdk(): void
    {
        $client = $this->app->make(Client::class);

        $this->assertSame(Constants::DEFAULT_URL, $client->baseUrl);
        $this->assertSame(Constants::TIMEOUT_SECONDS, $client->timeout);
        $this->assertSame(Constants::TIMEOUT_SECONDS, $this->app['config']->get('opensend.timeout'));
        $this->assertSame(Constants::TOLERANCE_SECONDS, $this->app['config']->get('opensend.webhook.tolerance'));
        $this->assertSame('opensend/webhook', $this->app['config']->get('opensend.webhook.path'));
    }

    public function test_a_missing_key_says_what_to_set(): void
    {
        $this->app['config']->set('opensend.key', null);
        $saved = getenv(Constants::KEY_ENV);
        putenv(Constants::KEY_ENV);

        try {
            $this->app->make(Client::class);
            $this->fail('A client was built with no key.');
        } catch (OpenSendException $error) {
            $this->assertSame(Constants::MISSING_KEY_CODE, $error->getCode());
            $this->assertStringContainsString(Constants::KEY_ENV, $error->getMessage());
        } finally {
            if ($saved !== false) {
                putenv(Constants::KEY_ENV . "={$saved}");
            }
        }
    }

    public function test_the_facade_gives_each_resource_of_the_client(): void
    {
        $client = $this->app->make(Client::class);

        $this->assertSame($client, OpenSend::client());
        $this->assertInstanceOf(Emails::class, OpenSend::emails());
        $this->assertSame($client->emails, OpenSend::emails());
        $this->assertSame($client->apiKeys, OpenSend::apiKeys());
    }

    public function test_the_facade_refuses_what_is_not_a_resource(): void
    {
        foreach (['nothing', 'baseUrl', 'timeout', 'keys'] as $name) {
            try {
                OpenSend::{$name}();
                $this->fail("{$name} was answered.");
            } catch (BadMethodCallException $error) {
                $this->assertStringContainsString($name, $error->getMessage());
            }
        }

        $this->expectException(BadMethodCallException::class);
        OpenSend::emails('em_1');
    }

    public function test_the_config_can_be_published(): void
    {
        $paths = ServiceProvider::pathsToPublish(
            OpenSendServiceProvider::class,
            OpenSendServiceProvider::CONFIG_TAG,
        );

        $this->assertCount(1, $paths);
        $this->assertSame($this->app->configPath('opensend.php'), array_values($paths)[0]);
        $this->assertSame(
            realpath(dirname((string) (new ReflectionClass(OpenSendServiceProvider::class))->getFileName(), 2) . '/config/opensend.php'),
            realpath(array_keys($paths)[0]),
        );
    }
}
