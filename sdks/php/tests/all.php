<?php

declare(strict_types=1);

require __DIR__ . '/harness.php';

OpenSend\Tests\load($argv[1] ?? null);

$files = glob(__DIR__ . '/test_*.php');
sort($files);
foreach ($files as $file) {
    require $file;
}

OpenSend\Tests\Suite::report();
