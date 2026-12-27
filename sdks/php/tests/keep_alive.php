<?php

declare(strict_types=1);

[, $answered, $perConnection, $seen] = $argv;
$listener = stream_socket_server('tcp://127.0.0.1:0');
$name = (string) stream_socket_get_name($listener, false);
echo substr($name, strrpos($name, ':') + 1), "\n";

$sockets = [];
$held = [];
$served = [];
$requests = 0;

$close = static function (int $id) use (&$sockets): void {
    fclose($sockets[$id]);
    unset($sockets[$id]);
};

while (true) {
    $ready = [$listener, ...array_values($sockets)];
    $none = null;
    if (stream_select($ready, $none, $none, 120) === 0) {
        break;
    }
    foreach ($ready as $socket) {
        if ($socket === $listener) {
            $opened = stream_socket_accept($listener, 1);
            $id = get_resource_id($opened);
            [$sockets[$id], $held[$id], $served[$id]] = [$opened, '', 0];
            file_put_contents($seen, "connection\n", FILE_APPEND);
            continue;
        }
        $id = get_resource_id($socket);
        $chunk = @fread($socket, 65536);
        if ($chunk === false || $chunk === '') {
            $close($id);
            continue;
        }
        $held[$id] .= $chunk;
        $end = strpos($held[$id], "\r\n\r\n");
        if ($end === false) {
            continue;
        }
        $head = substr($held[$id], 0, $end);
        $length = preg_match('/^content-length: (\d+)/mi', $head, $found) === 1 ? (int) $found[1] : 0;
        if (strlen($held[$id]) < $end + 4 + $length) {
            continue;
        }
        [$verb, $path] = explode(' ', $head);
        $body = substr($held[$id], $end + 4, $length);
        $held[$id] = substr($held[$id], $end + 4 + $length);
        file_put_contents($seen, "{$verb} {$path}\n", FILE_APPEND);
        if (++$requests > (int) $answered) {
            $close($id);
            continue;
        }
        $answer = json_encode(['path' => $path, 'length' => $length, 'hash' => md5($body)], JSON_UNESCAPED_SLASHES);
        fwrite($socket, 'HTTP/1.1 200 OK' . "\r\nContent-Length: " . strlen($answer) . "\r\n\r\n{$answer}");
        if (++$served[$id] >= (int) $perConnection) {
            $close($id);
        }
    }
}
