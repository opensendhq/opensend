<?php

namespace App\Controller;

use OpenSend\Client;
use OpenSend\OpenSendException;
use OpenSend\Webhook;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class EmailController
{
    #[Route('/api/send', methods: ['POST'])]
    public function send(Client $opensend): JsonResponse
    {
        $email = $opensend->emails->send([
            'from' => 'Acme <hello@mail.example.com>',
            'to' => 'ada@example.com',
            'subject' => 'Your receipt for November',
            'html' => '<p>Thanks for your order.</p>',
        ]);

        return new JsonResponse(['id' => $email['id'], 'status' => $email['status']]);
    }

    #[Route('/api/webhooks/email', methods: ['POST'])]
    public function webhook(
        Request $request,
        LoggerInterface $logger,
        #[Autowire('%env(WEBHOOK_SECRET)%')] string $secret,
    ): Response {
        try {
            $event = Webhook::verify(
                payload: $request->getContent(),
                signature: $request->headers->get(Webhook::SIGNATURE_HEADER),
                secret: $secret,
            );
        } catch (OpenSendException $error) {
            return new Response($error->getMessage(), 400);
        }
        if ($event['type'] === 'email.bounced') {
            $logger->info("{$event['data']['emailId']} {$event['data']['detail']}");
        }

        return new Response('ok');
    }
}
