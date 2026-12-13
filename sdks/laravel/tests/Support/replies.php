<?php

declare(strict_types=1);

$replies = json_decode((string) file_get_contents($argv[1]), true);
$seen = $argv[2];
$server = stream_socket_server('tcp://127.0.0.1:0');
$name = (string) stream_socket_get_name($server, false);
echo substr($name, strrpos($name, ':') + 1), "\n";

while (true) {
    $socket = @stream_socket_accept($server, 120);
    if ($socket === false) {
        break;
    }
    $line = fgets($socket);
    if ($line === false) {
        fclose($socket);
        continue;
    }
    [$verb, $path] = explode(' ', trim($line));
    $headers = [];
    while (($header = fgets($socket)) !== false && $header !== "\r\n") {
        $pair = explode(':', $header, 2);
        $headers[strtolower($pair[0])] = trim($pair[1] ?? '');
    }
    $length = (int) ($headers['content-length'] ?? 0);
    $body = '';
    while (strlen($body) < $length) {
        $chunk = fread($socket, $length - strlen($body));
        if ($chunk === false || $chunk === '') {
            break;
        }
        $body .= $chunk;
    }
    $entry = ['verb' => $verb, 'path' => $path, 'headers' => $headers, 'body' => base64_encode($body)];
    file_put_contents($seen, json_encode($entry) . "\n", FILE_APPEND);

    $reply = array_shift($replies) ?? ['status' => 200, 'body' => '{}'];
    $size = strlen($reply['body']);
    @fwrite(
        $socket,
        "HTTP/1.1 {$reply['status']} Reply\r\nContent-Type: application/json\r\nContent-Length: {$size}\r\nConnection: close\r\n\r\n{$reply['body']}",
    );
    fclose($socket);
}
