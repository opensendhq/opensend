<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Tests\Unit;

use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use OpenSend\Constants;
use OpenSend\Laravel\Events\WebhookReceived;
use OpenSend\Laravel\OpenSendServiceProvider;
use OpenSend\Laravel\Tests\TestCase;
use OpenSend\Webhook;
use Orchestra\Testbench\Attributes\DefineEnvironment;

final class WebhookTest extends TestCase
{
    private const BODY = '{"id":"evt_1","type":"email.bounced","createdAt":"2026-12-05T09:00:00.000Z","data":{"emailId":"em_10","detail":"The mailbox is full."}}';

    public function test_a_signed_delivery_becomes_one_event(): void
    {
        Event::fake([WebhookReceived::class]);

        $answer = $this->delivered(self::BODY, $this->signed(self::BODY));

        $answer->assertOk();
        $this->assertSame('ok', $answer->getContent());
        Event::assertDispatchedTimes(WebhookReceived::class, 1);
        Event::assertDispatched(WebhookReceived::class, static function (WebhookReceived $event): bool {
            return $event->id === 'evt_1'
                && $event->type === 'email.bounced'
                && $event->data === ['emailId' => 'em_10', 'detail' => 'The mailbox is full.']
                && $event->payload['createdAt'] === '2026-12-05T09:00:00.000Z';
        });
    }

    public function test_a_listener_reads_the_event(): void
    {
        $seen = [];
        Event::listen(static function (WebhookReceived $event) use (&$seen): void {
            $seen[] = "{$event->type} {$event->data['emailId']}";
        });

        $this->delivered(self::BODY, $this->signed(self::BODY))->assertOk();

        $this->assertSame(['email.bounced em_10'], $seen);
    }

    public function test_the_event_survives_a_queue(): void
    {
        $event = new WebhookReceived(json_decode(self::BODY, true));

        $back = unserialize(serialize($event));

        $this->assertInstanceOf(WebhookReceived::class, $back);
        $this->assertSame([$event->id, $event->type, $event->data, $event->payload], [$back->id, $back->type, $back->data, $back->payload]);
    }

    public function test_a_delivery_that_was_changed_is_refused(): void
    {
        Event::fake([WebhookReceived::class]);

        $answer = $this->delivered(self::BODY . ' ', $this->signed(self::BODY));

        $answer->assertStatus(400);
        $this->assertSame(Constants::SIGNATURE_WRONG_MESSAGE, $answer->getContent());
        Event::assertNotDispatched(WebhookReceived::class);
    }

    public function test_a_delivery_with_no_signature_or_another_secret_is_refused(): void
    {
        Event::fake([WebhookReceived::class]);

        $this->delivered(self::BODY, null)->assertStatus(400);
        $this->delivered(self::BODY, $this->signed(self::BODY, null, 'whsec_other'))->assertStatus(400);

        Event::assertNotDispatched(WebhookReceived::class);
    }

    public function test_an_old_delivery_is_refused(): void
    {
        Event::fake([WebhookReceived::class]);
        $late = time() - Constants::TOLERANCE_SECONDS - 60;

        $answer = $this->delivered(self::BODY, $this->signed(self::BODY, $late));

        $answer->assertStatus(400);
        $this->assertSame(Constants::SIGNATURE_OLD_MESSAGE, $answer->getContent());
        Event::assertNotDispatched(WebhookReceived::class);
    }

    public function test_a_longer_tolerance_takes_an_older_delivery(): void
    {
        Event::fake([WebhookReceived::class]);
        $this->app['config']->set('opensend.webhook.tolerance', '900');
        $late = time() - Constants::TOLERANCE_SECONDS - 60;

        $this->delivered(self::BODY, $this->signed(self::BODY, $late))->assertOk();

        Event::assertDispatchedTimes(WebhookReceived::class, 1);
    }

    public function test_no_secret_refuses_every_delivery(): void
    {
        Event::fake([WebhookReceived::class]);
        $this->app['config']->set('opensend.webhook.secret', null);

        $answer = $this->delivered(self::BODY, $this->signed(self::BODY));

        $answer->assertStatus(400);
        $this->assertSame(Constants::NO_SECRET_MESSAGE, $answer->getContent());
        Event::assertNotDispatched(WebhookReceived::class);
    }

    public function test_the_route_takes_posts_only_and_asks_for_no_session(): void
    {
        $route = Route::getRoutes()->getByName(OpenSendServiceProvider::WEBHOOK_ROUTE);

        $this->assertNotNull($route);
        $this->assertSame('opensend/webhook', $route->uri());
        $this->assertSame(['POST'], $route->methods());
        $this->assertSame([], $route->gatherMiddleware());
        $this->get('/opensend/webhook')->assertStatus(405);
    }

    #[DefineEnvironment('movedWebhook')]
    public function test_the_route_can_be_moved(): void
    {
        Event::fake([WebhookReceived::class]);

        $this->call('POST', '/hooks/mail', [], [], [], $this->signature($this->signed(self::BODY)), self::BODY)->assertOk();
        $this->delivered(self::BODY, $this->signed(self::BODY))->assertNotFound();

        Event::assertDispatchedTimes(WebhookReceived::class, 1);
    }

    #[DefineEnvironment('noWebhook')]
    public function test_the_route_can_be_left_out(): void
    {
        $this->assertNull(Route::getRoutes()->getByName(OpenSendServiceProvider::WEBHOOK_ROUTE));
        $this->delivered(self::BODY, $this->signed(self::BODY))->assertNotFound();
    }

    protected function movedWebhook($app): void
    {
        $app['config']->set('opensend.webhook.path', 'hooks/mail');
    }

    protected function noWebhook($app): void
    {
        $app['config']->set('opensend.webhook.path', null);
    }

    private function delivered(string $body, ?string $signature)
    {
        return $this->call('POST', '/opensend/webhook', [], [], [], $this->signature($signature), $body);
    }

    private function signature(?string $signature): array
    {
        if ($signature === null) {
            return ['CONTENT_TYPE' => 'application/json'];
        }

        return [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_' . strtoupper(str_replace('-', '_', Webhook::SIGNATURE_HEADER)) => $signature,
        ];
    }
}
