package sh.opensend;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

final class TestServer implements AutoCloseable {
    private final ServerSocket socket;
    private final Deque<Reply> replies = new ArrayDeque<>();
    private final List<Seen> seen = new ArrayList<>();
    private final Thread thread;

    record Reply(int status, String body, Map<String, String> headers, long delayMs) {
    }

    record Seen(String verb, String path, Map<String, String> headers, String body) {
    }

    @FunctionalInterface
    interface Use {
        void with(TestServer server) throws Exception;
    }

    private TestServer(List<Reply> given) throws IOException {
        socket = new ServerSocket(0, 0, InetAddress.getLoopbackAddress());
        replies.addAll(given);
        thread = new Thread(this::serve, "test-server");
        thread.setDaemon(true);
        thread.start();
    }

    static void open(List<Reply> replies, Use body) throws Exception {
        try (TestServer server = new TestServer(replies)) {
            body.with(server);
        }
    }

    static Reply reply(int status, String body) {
        return new Reply(status, body, Map.of(), 0);
    }

    static Reply reply(int status, String body, Map<String, String> headers, long delayMs) {
        return new Reply(status, body, headers, delayMs);
    }

    static Reply json(Object value) {
        return new Reply(200, Json.write(value), Map.of(), 0);
    }

    static Reply json(Object value, int status) {
        return new Reply(status, Json.write(value), Map.of(), 0);
    }

    static String closedPort() throws IOException {
        try (ServerSocket probe = new ServerSocket(0, 0, InetAddress.getLoopbackAddress())) {
            return "http://127.0.0.1:" + probe.getLocalPort();
        }
    }

    String url() {
        return "http://127.0.0.1:" + socket.getLocalPort();
    }

    synchronized List<Seen> seen() {
        return List.copyOf(seen);
    }

    @Override
    public void close() throws IOException {
        socket.close();
    }

    private void serve() {
        while (!socket.isClosed()) {
            try (Socket client = socket.accept()) {
                answer(client);
            } catch (IOException error) {
                if (socket.isClosed()) {
                    return;
                }
            }
        }
    }

    private void answer(Socket client) throws IOException {
        InputStream in = client.getInputStream();
        String line = lineOf(in);
        if (line.isEmpty()) {
            return;
        }
        String[] parts = line.split(" ");
        Map<String, String> headers = new LinkedHashMap<>();
        for (String header = lineOf(in); !header.isEmpty(); header = lineOf(in)) {
            int mark = header.indexOf(':');
            headers.put(header.substring(0, mark).toLowerCase(Locale.ROOT), header.substring(mark + 1).trim());
        }
        int length = Integer.parseInt(headers.getOrDefault("content-length", "0"));
        String body = new String(in.readNBytes(length), StandardCharsets.UTF_8);
        Reply reply;
        synchronized (this) {
            seen.add(new Seen(parts[0], parts[1], headers, body));
            reply = replies.isEmpty() ? reply(200, "{}") : replies.removeFirst();
        }
        if (reply.delayMs() > 0) {
            try {
                Thread.sleep(reply.delayMs());
            } catch (InterruptedException error) {
                Thread.currentThread().interrupt();
                return;
            }
        }
        byte[] payload = reply.body().getBytes(StandardCharsets.UTF_8);
        StringBuilder head = new StringBuilder("HTTP/1.1 " + reply.status() + " Reply\r\n");
        for (Map.Entry<String, String> header : reply.headers().entrySet()) {
            head.append(header.getKey()).append(": ").append(header.getValue()).append("\r\n");
        }
        head.append("Content-Length: ").append(payload.length).append("\r\nConnection: close\r\n\r\n");
        OutputStream out = client.getOutputStream();
        out.write(head.toString().getBytes(StandardCharsets.UTF_8));
        out.write(payload);
        out.flush();
    }

    private static String lineOf(InputStream in) throws IOException {
        ByteArrayOutputStream line = new ByteArrayOutputStream();
        for (int read = in.read(); read >= 0 && read != '\n'; read = in.read()) {
            if (read != '\r') {
                line.write(read);
            }
        }
        return line.toString(StandardCharsets.UTF_8);
    }
}
