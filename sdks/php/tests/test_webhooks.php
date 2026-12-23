<?php

declare(strict_types=1);

use OpenSend\Constants;
use OpenSend\OpenSendException;
use OpenSend\Tests\Suite;
use OpenSend\Webhook;

const WEBHOOK_SECRET = 'whsec_a_signing_secret';
const WEBHOOK_EVENT = [
    'id' => 'evt_1',
    'type' => 'email.delivered',
    'createdAt' => '2026-11-26T10:00:00.000Z',
    'data' => ['emailId' => 'em_1', 'subject' => 'Café'],
];

function webhookPayload(): string
{
    return json_encode(WEBHOOK_EVENT, JSON_UNESCAPED_UNICODE);
}

function webhookSigned(string $payload, string $secret = WEBHOOK_SECRET, ?int $at = null): string
{
    $at ??= time();

    return "t={$at},v1=" . hash_hmac('sha256', "{$at}.{$payload}", $secret);
}

function webhookRefusal(array $given = []): string
{
    $payload = array_key_exists('payload', $given) ? $given['payload'] : webhookPayload();
    $arguments = [
        'payload' => $payload,
        'signature' => array_key_exists('signature', $given) ? $given['signature'] : webhookSigned(webhookPayload()),
        'secret' => array_key_exists('secret', $given) ? $given['secret'] : WEBHOOK_SECRET,
    ];
    foreach (['toleranceSeconds', 'now'] as $name) {
        if (array_key_exists($name, $given)) {
            $arguments[$name] = $given[$name];
        }
    }
    try {
        Webhook::verify(...$arguments);
    } catch (OpenSendException $error) {
        return "{$error->getCode()}: {$error->getMessage()}";
    }

    return 'accepted';
}

Suite::test('leaves the secret out of the trace of a refusal', static function (): void {
    $saved = ini_set('zend.exception_ignore_args', '0');
    try {
        Webhook::verify(webhookPayload(), 't=1,v1=ab', WEBHOOK_SECRET);
        $shown = 'nothing was refused';
    } catch (OpenSendException $error) {
        $shown = print_r($error->getTrace(), true);
    } finally {
        ini_set('zend.exception_ignore_args', (string) $saved);
    }
    Suite::holds('verify', $shown);
    Suite::lacks(WEBHOOK_SECRET, $shown);
});

Suite::test('returns the event of a delivery the API signed', static function (): void {
    $payload = webhookPayload();
    Suite::same(WEBHOOK_EVENT, Webhook::verify($payload, webhookSigned($payload), WEBHOOK_SECRET));
    Suite::same(
        WEBHOOK_EVENT,
        Webhook::verify(payload: $payload, signature: webhookSigned($payload), secret: WEBHOOK_SECRET),
    );
    Suite::same('opensend-signature', Constants::SIGNATURE_HEADER);
});

Suite::test('takes any one of several signatures', static function (): void {
    $payload = webhookPayload();
    [$time, $right] = explode(',', webhookSigned($payload));
    $event = Webhook::verify($payload, "{$time},v1=00ff,{$right}", WEBHOOK_SECRET);
    Suite::same('evt_1', $event['id']);
});

Suite::test('refuses a changed body, a wrong secret and an old delivery', static function (): void {
    $now = microtime(true);
    Suite::holds('does not match', webhookRefusal(['payload' => str_replace('em_1', 'em_2', webhookPayload())]));
    Suite::holds('invalid_signature', webhookRefusal(['secret' => 'whsec_another']));
    Suite::holds('too old', webhookRefusal(['now' => $now + 3600]));
    Suite::same('accepted', webhookRefusal(['now' => $now + 3600, 'toleranceSeconds' => 7200]));
});

Suite::test('takes the clock as a date or as seconds', static function (): void {
    $at = time() - 10;
    $signature = webhookSigned(webhookPayload(), WEBHOOK_SECRET, $at);
    $moment = new DateTimeImmutable("@{$at}");
    Suite::same('accepted', webhookRefusal(['signature' => $signature, 'now' => $moment]));
    Suite::same('accepted', webhookRefusal(['signature' => $signature, 'now' => $at]));
    Suite::holds('too old', webhookRefusal(['signature' => $signature, 'now' => $moment->modify('+1 hour')]));
});

Suite::test('refuses a missing or unreadable signature', static function (): void {
    $now = time();
    foreach ([null, 't=abc,v1=00', "t={$now}", "t={$now},v1=", 12] as $signature) {
        Suite::holds('no signature', webhookRefusal(['signature' => $signature]));
    }
});

Suite::test('says a webhook cannot be checked without its secret', static function (): void {
    foreach ([null, ''] as $secret) {
        $checked = webhookRefusal(['secret' => $secret]);
        Suite::truthy(str_starts_with($checked, 'invalid_signature'), $checked);
        Suite::holds('signing secret', $checked);
    }
});

Suite::test('refuses a body that is not an event', static function (): void {
    foreach (['[]', '{', "\xff", '{"id":1,"type":"x"}'] as $payload) {
        $checked = webhookRefusal(['payload' => $payload, 'signature' => webhookSigned($payload)]);
        Suite::holds('not the JSON of an event', $checked);
    }
});

Suite::test('refuses a tolerance or a clock that would turn the age check off', static function (): void {
    $given = [
        ['toleranceSeconds' => NAN],
        ['toleranceSeconds' => -1],
        ['toleranceSeconds' => true],
        ['toleranceSeconds' => '300'],
        ['now' => NAN],
        ['now' => 'now'],
    ];
    foreach ($given as $arguments) {
        $checked = webhookRefusal($arguments);
        Suite::truthy(str_starts_with($checked, 'invalid_option'), $checked);
    }
});
