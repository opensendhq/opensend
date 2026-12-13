<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\Constants;
use OpenSend\OpenSendException;
use OpenSend\Webhook;

use function OpenSend\Tests\load;

require __DIR__ . '/harness.php';

load($argv[1] ?? null);

const WORLD_WAIT = 120;

function difference(mixed $got, mixed $wanted, string $path = ''): string
{
    if (is_array($got) && is_array($wanted)) {
        $listed = array_is_list($got) && array_is_list($wanted) && ($got !== [] || $wanted !== []);
        if ($listed && count($got) !== count($wanted)) {
            return "{$path} holds " . count($got) . ' items, not ' . count($wanted);
        }
        $keys = array_unique(array_merge(array_keys($got), array_keys($wanted)));
        sort($keys);
        foreach ($keys as $key) {
            $place = $listed ? "{$path}[{$key}]" : "{$path}.{$key}";
            if (!array_key_exists($key, $got)) {
                return "{$place} is missing";
            }
            if (!array_key_exists($key, $wanted)) {
                return "{$place} was not expected";
            }
            $found = difference($got[$key], $wanted[$key], $place);
            if ($found !== '') {
                return $found;
            }
        }

        return '';
    }
    $numbers = (is_int($got) || is_float($got)) && (is_int($wanted) || is_float($wanted));
    if ($got === $wanted || ($numbers && $got == $wanted)) {
        return '';
    }

    return ($path === '' ? 'the answer' : $path) . ' is ' . json_encode($got) . ', not ' . json_encode($wanted);
}

function plain(mixed $value): mixed
{
    return json_decode(json_encode($value, JSON_THROW_ON_ERROR), true, flags: JSON_THROW_ON_ERROR);
}

function evaluated(string $code, array $scope): mixed
{
    extract($scope);

    return eval($code);
}

function printedBy(string $code, array $scope): array
{
    ob_start();
    try {
        evaluated($code, $scope);
    } finally {
        $printed = (string) ob_get_clean();
    }

    return $printed === '' ? [] : explode("\n", rtrim($printed, "\n"));
}

$plan = json_decode((string) stream_get_contents(STDIN), false, flags: JSON_THROW_ON_ERROR);
$base = (string) getenv('SDK_E2E_URL');
$failures = [];
$counts = ['methods' => 0, 'examples' => 0, 'snippets' => 0, 'webhooks' => 0];

$world = static function (?string $method) use ($base, $plan): string {
    $handle = curl_init("{$base}{$plan->control}");
    curl_setopt_array($handle, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode(['method' => $method]),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => WORLD_WAIT,
    ]);

    return json_decode((string) curl_exec($handle), true)['key'];
};

$checked = static function (string $name, mixed $answer, mixed $wanted) use (&$failures): void {
    $found = difference(plain($answer), plain($wanted));
    if ($found !== '') {
        $failures[] = "{$name}: {$found}";
    }
};

$autoload = sys_get_temp_dir() . '/opensend-e2e-' . getmypid();
mkdir("{$autoload}/vendor", 0700, true);
file_put_contents("{$autoload}/vendor/autoload.php", "<?php\n");
chdir($autoload);

foreach ($plan->methods as $method) {
    $name = $method->name;
    try {
        $client = new Client($world($name), baseUrl: $base);
        $resource = $client->{$method->namespace};
        $sample = (array) $method->sample;
        if ($method->idOnly) {
            $answer = $resource->{$method->call}($sample['id']);
        } elseif ($method->idFirst) {
            $id = $sample['id'];
            unset($sample['id']);
            $answer = $sample === [] ? $resource->{$method->call}($id) : $resource->{$method->call}($id, $sample);
        } else {
            $answer = $sample === [] ? $resource->{$method->call}() : $resource->{$method->call}($sample);
        }
        $checked($name, $answer, $method->expected);
        $counts['methods']++;
    } catch (Throwable $error) {
        $failures[] = "{$name}: " . $error::class . ": {$error->getMessage()}";
    }
}

foreach ($plan->methods as $method) {
    if ($method->example === null) {
        continue;
    }
    $name = $method->name;
    try {
        $scope = [$plan->client => new Client($world($name), baseUrl: $base)];
        $checked("the example of {$name}", evaluated("return {$method->example};", $scope), $method->expected);
        $counts['examples']++;
    } catch (Throwable $error) {
        $failures[] = "the example of {$name}: " . $error::class . ": {$error->getMessage()}";
    }
}

$delivery = (array) $plan->delivery;
foreach ($plan->snippets as $snippet) {
    $name = $snippet->name;
    try {
        putenv(Constants::KEY_ENV . '=' . $world(null));
        putenv(Constants::URL_ENV . '=' . $base);
        putenv('WEBHOOK_SECRET=' . $delivery['secret']);
        $code = preg_replace('/\A<\?php\s*/', '', $snippet->code) . "\n" . $snippet->tail;
        $lines = printedBy($code, ['delivery' => $delivery]);
        $wanted = $snippet->lines;
        $alike = count($lines) === count($wanted);
        foreach ($wanted as $place => $pattern) {
            $alike = $alike && preg_match('/\A(?:' . str_replace('/', '\/', $pattern) . ')\z/', $lines[$place]) === 1;
        }
        if (!$alike) {
            $failures[] = "{$name} printed " . json_encode($lines) . ', not lines like ' . json_encode($wanted);
        }
        $counts['snippets']++;
    } catch (Throwable $error) {
        $failures[] = "{$name}: " . $error::class . ": {$error->getMessage()}";
    }
}

$event = json_decode($delivery['body'], true)['id'];
foreach ([[$delivery['printed'], $delivery['printedAt']], [$delivery['fresh'], null]] as [$signature, $now]) {
    try {
        $verified = Webhook::verify($delivery['body'], $signature, $delivery['secret'], now: $now);
        if ($verified['id'] !== $event) {
            $failures[] = "the delivery {$signature} gave the event {$verified['id']}";
        }
        $counts['webhooks']++;
    } catch (Throwable $error) {
        $failures[] = "the delivery {$signature}: " . $error::class . ": {$error->getMessage()}";
    }
}
try {
    Webhook::verify("{$delivery['body']} ", $delivery['fresh'], $delivery['secret']);
    $failures[] = 'a changed delivery was taken';
} catch (OpenSendException $error) {
    if ($error->getCode() !== 'invalid_signature') {
        $failures[] = "a changed delivery was refused with {$error->getCode()}";
    }
}
if (Webhook::SIGNATURE_HEADER !== strtolower(Webhook::SIGNATURE_HEADER)) {
    $failures[] = 'the signature header ' . Webhook::SIGNATURE_HEADER . ' is not lower case';
}

unlink("{$autoload}/vendor/autoload.php");
rmdir("{$autoload}/vendor");
rmdir($autoload);

echo json_encode([...$counts, 'failures' => $failures]), "\n";
exit($failures === [] ? 0 : 1);
