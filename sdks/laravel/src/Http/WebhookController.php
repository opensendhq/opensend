<?php

declare(strict_types=1);

namespace OpenSend\Laravel\Http;

use Illuminate\Contracts\Config\Repository;
use Illuminate\Contracts\Events\Dispatcher;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use OpenSend\Constants;
use OpenSend\Laravel\Events\WebhookReceived;
use OpenSend\Laravel\OpenSendServiceProvider;
use OpenSend\OpenSendException;
use OpenSend\Webhook;

final class WebhookController
{
    private const ACCEPTED = 'ok';
    private const REFUSED = 400;
    private const PLAIN = ['Content-Type' => 'text/plain; charset=UTF-8'];

    public function __invoke(Request $request, Repository $config, Dispatcher $events): Response
    {
        $settings = $config->get(OpenSendServiceProvider::NAME . '.webhook');
        $settings = is_array($settings) ? $settings : [];
        $tolerance = $settings['tolerance'] ?? Constants::TOLERANCE_SECONDS;

        try {
            $payload = Webhook::verify(
                payload: $request->getContent(),
                signature: $request->headers->get(Webhook::SIGNATURE_HEADER),
                secret: $settings['secret'] ?? null,
                toleranceSeconds: is_string($tolerance) && is_numeric($tolerance) ? $tolerance + 0 : $tolerance,
            );
        } catch (OpenSendException $error) {
            return new Response($error->getMessage(), self::REFUSED, self::PLAIN);
        }

        $events->dispatch(new WebhookReceived($payload));

        return new Response(self::ACCEPTED, Response::HTTP_OK, self::PLAIN);
    }
}
