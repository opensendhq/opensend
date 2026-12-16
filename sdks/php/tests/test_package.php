<?php

declare(strict_types=1);

use OpenSend\Client;
use OpenSend\Constants;
use OpenSend\OpenSendException;
use OpenSend\ResourceGroup;
use OpenSend\Tests\Suite;
use OpenSend\Webhook;

const PACKAGE_ROOT = __DIR__ . '/..';
const PACKAGE_OWN = ['baseUrl', 'timeout', 'maxRetries'];

function packageManifest(): array
{
    return json_decode((string) file_get_contents(PACKAGE_ROOT . '/composer.json'), true);
}

function packageGroups(Client $client): array
{
    $names = array_map(
        static fn (ReflectionProperty $property): string => $property->getName(),
        (new ReflectionClass($client))->getProperties(ReflectionProperty::IS_PUBLIC),
    );

    return array_values(array_diff($names, PACKAGE_OWN));
}

function packageCalls(object $group): array
{
    $class = new ReflectionClass($group);
    $calls = array_filter(
        $class->getMethods(ReflectionMethod::IS_PUBLIC),
        static fn (ReflectionMethod $method): bool => $method->getDeclaringClass()->getName() === $class->getName(),
    );

    return array_map(static fn (ReflectionMethod $method): string => $method->getName(), array_values($calls));
}

Suite::test('the manifest names the package, its PHP and nothing else to install', static function (): void {
    $manifest = packageManifest();
    Suite::same('opensend/sdk', $manifest['name']);
    Suite::same('library', $manifest['type']);
    Suite::same('MIT', $manifest['license']);
    Suite::same(['php' => '>=8.2', 'ext-curl' => '*', 'ext-json' => '*'], $manifest['require']);
    Suite::truthy(!isset($manifest['require-dev']), 'the manifest asks for packages to develop with');
    Suite::truthy(!isset($manifest['version']), 'the manifest names a version, which the tag does');
    Suite::same(['psr-4' => ['OpenSend\\' => 'src/']], $manifest['autoload']);
    Suite::same(1, preg_match('/\A\d+\.\d+\.\d+\z/', Constants::VERSION));
});

Suite::test('runs on the PHP it names', static function (): void {
    $floor = ltrim(packageManifest()['require']['php'], '>=');
    Suite::truthy(version_compare(PHP_VERSION, $floor, '>='), 'this PHP is older than the manifest allows');
});

Suite::test('holds what it names', static function (): void {
    foreach ([Client::class, Constants::class, OpenSendException::class, ResourceGroup::class, Webhook::class] as $class) {
        Suite::truthy(class_exists($class), "{$class} is missing");
    }
    $parameters = array_map(
        static fn (ReflectionParameter $parameter): string => $parameter->getName(),
        (new ReflectionMethod(Webhook::class, 'verify'))->getParameters(),
    );
    Suite::same(['payload', 'signature', 'secret', 'toleranceSeconds', 'now'], $parameters);
});

Suite::test('every group is a property of the client and every call a method of its group', static function (): void {
    $client = new Client('os_test_key', baseUrl: 'https://mail.example.com');
    $groups = packageGroups($client);
    Suite::truthy(count($groups) > 20, 'the client holds ' . count($groups) . ' groups');
    $calls = 0;
    foreach ($groups as $group) {
        Suite::truthy($client->{$group} instanceof ResourceGroup, "{$group} is not a group");
        $calls += count(packageCalls($client->{$group}));
    }
    Suite::truthy($calls > 100, "the groups hold {$calls} calls");
});

Suite::test('every file under src is one class that PHP loads by its name', static function (): void {
    $source = realpath(PACKAGE_ROOT . '/src');
    $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($source, FilesystemIterator::SKIP_DOTS));
    $seen = 0;
    foreach ($files as $file) {
        $relative = substr($file->getPathname(), strlen($source) + 1, -strlen('.php'));
        $class = 'OpenSend\\' . str_replace('/', '\\', $relative);
        Suite::truthy(
            class_exists($class) || trait_exists($class),
            "{$file->getPathname()} does not declare {$class}",
        );
        Suite::holds('declare(strict_types=1);', (string) file_get_contents($file->getPathname()));
        $seen++;
    }
    Suite::truthy($seen > 30, "src holds {$seen} files");
});

Suite::test('loads without a warning', static function (): void {
    $code = 'spl_autoload_register(function ($class) use ($argv) { $file = $argv[1] . "/" . str_replace("\\\\", "/", substr($class, 9)) . ".php"; if (is_file($file)) require $file; });'
        . ' $client = new OpenSend\Client("os_test_key"); echo OpenSend\Constants::VERSION;';
    $pipes = [];
    $process = proc_open(
        [PHP_BINARY, '-d', 'error_reporting=-1', '-d', 'display_errors=stderr', '-r', $code, realpath(PACKAGE_ROOT . '/src')],
        [1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
        $pipes,
    );
    $printed = stream_get_contents($pipes[1]);
    $warned = stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    Suite::same([0, Constants::VERSION, ''], [proc_close($process), $printed, $warned]);
});
