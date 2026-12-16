<?php

declare(strict_types=1);

namespace OpenSend\Laravel;

use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Foundation\CachesRoutes;
use Illuminate\Mail\MailManager;
use Illuminate\Support\ServiceProvider;
use OpenSend\Client;
use OpenSend\Laravel\Http\WebhookController;
use OpenSend\Laravel\Mail\OpenSendTransport;

final class OpenSendServiceProvider extends ServiceProvider
{
    public const VERSION = '1.1.0';
    public const NAME = 'opensend';
    public const CONFIG_TAG = 'opensend-config';
    public const WEBHOOK_ROUTE = 'opensend.webhook';

    private const CONFIG_FILE = __DIR__ . '/../config/opensend.php';
    private const MAIL_MANAGER = 'mail.manager';
    private const CLIENT_SETTINGS = ['key', 'url', 'timeout', 'max_retries'];

    public function register(): void
    {
        $this->mergeConfigFrom(self::CONFIG_FILE, self::NAME);
        $this->app->singleton(Client::class, static fn (Application $app): Client => self::clientOf($app, []));
        $this->app->singleton(
            OpenSend::class,
            static fn (Application $app): OpenSend => new OpenSend($app->make(Client::class)),
        );
    }

    public function boot(): void
    {
        $this->publishes([self::CONFIG_FILE => $this->app->configPath(self::NAME . '.php')], self::CONFIG_TAG);
        $this->callAfterResolving(self::MAIL_MANAGER, function (MailManager $mail): void {
            $mail->extend(self::NAME, fn (array $mailer = []): OpenSendTransport => new OpenSendTransport(
                array_intersect_key($mailer, array_flip(self::CLIENT_SETTINGS)) === []
                    ? $this->app->make(Client::class)
                    : self::clientOf($this->app, $mailer),
            ));
        });
        $this->routeWebhook();
    }

    private static function clientOf(Application $app, array $mailer): Client
    {
        $shared = $app->make('config')->get(self::NAME, []);
        $setting = static fn (string $name): mixed => $mailer[$name] ?? $shared[$name] ?? null;

        return new Client(
            self::text($setting('key')),
            self::text($setting('url')),
            self::seconds($setting('timeout')),
            self::whole($setting('max_retries')),
        );
    }

    private static function text(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? $value : null;
    }

    private static function seconds(mixed $value): mixed
    {
        return is_string($value) && is_numeric($value) ? $value + 0 : $value;
    }

    private static function whole(mixed $value): mixed
    {
        return is_string($value) && ctype_digit($value) ? (int) $value : $value;
    }

    private function routeWebhook(): void
    {
        if ($this->app instanceof CachesRoutes && $this->app->routesAreCached()) {
            return;
        }

        $path = $this->app->make('config')->get(self::NAME . '.webhook.path');
        if (is_string($path) && trim($path, '/ ') !== '') {
            $this->app->make('router')->post($path, WebhookController::class)->name(self::WEBHOOK_ROUTE);
        }
    }
}
