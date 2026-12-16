package sh.opensend;

import static sh.opensend.Suite.codeOf;
import static sh.opensend.Suite.refused;
import static sh.opensend.Suite.same;
import static sh.opensend.Suite.test;
import static sh.opensend.Suite.truthy;
import static sh.opensend.TestServer.json;
import static sh.opensend.TestServer.reply;

import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

final class RetriesTest {
    private static final String BUSY = "{\"error\":{\"code\":\"busy\",\"message\":\"Busy.\"}}";

    private RetriesTest() {
    }

    private static TestServer.Reply busy(int status) {
        return reply(status, BUSY, Map.of("Retry-After", "0"), 0);
    }

    private static TestServer.Reply busy(int status, Map<String, String> headers) {
        return reply(status, BUSY, headers, 0);
    }

    private static OpenSend client(TestServer server, int maxRetries) {
        return OpenSend.builder().apiKey(ClientTest.KEY).baseUrl(server.url()).maxRetries(maxRetries).build();
    }

    private static List<String> verbsOf(TestServer server) {
        List<String> verbs = new ArrayList<>();
        for (TestServer.Seen seen : server.seen()) {
            verbs.add(seen.verb());
        }
        return verbs;
    }

    static void register() {
        test("sends a call once unless asked", () ->
            TestServer.open(List.of(busy(503)), server -> {
                OpenSend plain = OpenSend.builder().apiKey(ClientTest.KEY).baseUrl(server.url()).build();
                OpenSendException error = refused(() -> plain.domains().list());
                same(List.of(503, 1), List.of(error.status(), server.seen().size()));
            }));

        test("tries a refusal for going too fast again after the wait it names", () -> {
            TestServer.Reply list = json(Body.of("object", "list", "data", List.of(), "total", 0, "hasMore", false));
            TestServer.open(List.of(busy(429), busy(429), list), server -> {
                same("list", client(server, 2).domains().list().get("object"));
                same(List.of("GET", "GET", "GET"), verbsOf(server));
            });
        });

        test("gives up after the last try with the wait the API named", () ->
            TestServer.open(List.of(busy(429), busy(429), busy(429)), server -> {
                OpenSendException error = refused(() -> client(server, 2).domains().list());
                same(List.of(429, 0, 3), List.of(error.status(), error.retryAfter(), server.seen().size()));
            }));

        test("never tries a write again after a server error without an idempotency key", () ->
            TestServer.open(List.of(busy(500)), server -> {
                OpenSendException error = refused(() ->
                    client(server, 3).domains().create(Body.of("name", "mail.example.com")));
                same(List.of(500, 1), List.of(error.status(), server.seen().size()));
            }));

        test("tries a write with an idempotency key again", () -> {
            TestServer.open(List.of(busy(500), json(Body.of("id", "em_1"))), server -> {
                client(server, 3).emails().send(Body.of("to", "b@example.com"), "order-1");
                same(List.of("POST", "POST"), verbsOf(server));
                same("order-1", server.seen().get(1).headers().get("idempotency-key"));
            });
            TestServer.open(List.of(busy(502), json(Body.of("id", "em_1"))), server -> {
                client(server, 1).emails().send(Body.of("to", "b@example.com", "idempotencyKey", "order-2"));
                same(List.of("POST", "POST"), verbsOf(server));
            });
        });

        test("stops the wait when the thread is interrupted", () ->
            TestServer.open(List.of(busy(429, Map.of("Retry-After", "60"))), server -> {
                Thread caller = Thread.currentThread();
                Thread stopper = new Thread(() -> {
                    try {
                        Thread.sleep(50);
                    } catch (InterruptedException error) {
                        return;
                    }
                    caller.interrupt();
                });
                long started = System.nanoTime();
                stopper.start();
                String code = codeOf(() -> client(server, 1).domains().list());
                boolean interrupted = Thread.interrupted();
                stopper.join();
                same("aborted", code);
                truthy(interrupted, "the interrupt was swallowed");
                truthy(System.nanoTime() - started < 5_000_000_000L, "the wait was not stopped");
            }));

        test("reads Retry-After as seconds or as a date", () -> {
            String later = DateTimeFormatter.RFC_1123_DATE_TIME.format(ZonedDateTime.now(ZoneOffset.UTC).plusHours(1));
            List<TestServer.Reply> replies = List.of(
                busy(429, Map.of("Retry-After", later)),
                busy(503, Map.of("Retry-After", "Wed, 21 Oct 2015 07:28:00 GMT")),
                busy(500, Map.of())
            );
            TestServer.open(replies, server -> {
                OpenSend plain = OpenSend.builder().apiKey(ClientTest.KEY).baseUrl(server.url()).build();
                Integer wait = refused(() -> plain.domains().list()).retryAfter();
                truthy(wait != null && wait >= 3500 && wait <= 3600, "a date an hour away gave " + wait);
                same(0, refused(() -> plain.domains().list()).retryAfter());
                same(null, refused(() -> plain.domains().list()).retryAfter());
            });
        });

        test("refuses a number of tries outside 0 to 10", () -> {
            for (int given : new int[] {-1, 11}) {
                same("invalid_option", codeOf(() -> OpenSend.builder().apiKey(ClientTest.KEY).maxRetries(given).build()));
            }
            same(0, OpenSend.builder().apiKey(ClientTest.KEY).maxRetries(0).build().maxRetries());
            same(10, OpenSend.builder().apiKey(ClientTest.KEY).maxRetries(10).build().maxRetries());
            same(0, new OpenSend(ClientTest.KEY).maxRetries());
        });
    }
}
