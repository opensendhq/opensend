package sh.opensend;

import static sh.opensend.Suite.codeOf;
import static sh.opensend.Suite.holds;
import static sh.opensend.Suite.lacks;
import static sh.opensend.Suite.refused;
import static sh.opensend.Suite.same;
import static sh.opensend.Suite.test;
import static sh.opensend.Suite.truthy;
import static sh.opensend.TestServer.json;
import static sh.opensend.TestServer.reply;

import java.io.Serializable;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

final class ClientTest {
    static final String KEY = "os_test_key";

    private ClientTest() {
    }

    private static OpenSend client(String baseUrl) {
        return OpenSend.builder().apiKey(KEY).baseUrl(baseUrl).build();
    }

    private static OpenSend.Builder with(Map<String, String> environment) {
        return OpenSend.builder().environment(environment::get);
    }

    static void register() {
        test("reads the key and the address from the environment", () ->
            TestServer.open(List.of(json(Body.of("object", "account"))), server -> {
                OpenSend client = with(Map.of(
                    "OPENSEND_API_KEY", "os_from_env",
                    "OPENSEND_API_URL", server.url() + "/"
                )).build();
                same(server.url(), client.baseUrl());
                same(Body.of("object", "account"), client.account().get());
                same("Bearer os_from_env", server.seen().get(0).headers().get("authorization"));
            }));

        test("calls the cloud when no address is given", () -> {
            Map<String, String> empty = Map.of("OPENSEND_API_URL", "");
            same("https://api.opensend.sh", with(empty).apiKey(KEY).build().baseUrl());
            same("https://api.opensend.sh", with(empty).apiKey(KEY).baseUrl("").build().baseUrl());
            same("https://api.opensend.sh", with(Map.of()).apiKey(KEY).build().baseUrl());
        });

        test("what is passed wins over the environment", () -> {
            Map<String, String> set = Map.of("OPENSEND_API_KEY", "os_env", "OPENSEND_API_URL", "https://env.example.com");
            OpenSend client = with(set).apiKey(KEY).baseUrl("https://mail.example.com").build();
            same("https://mail.example.com", client.baseUrl());
            same("https://env.example.com", with(set).build().baseUrl());
        });

        test("refuses a missing key", () -> {
            OpenSendException error = refused(() -> with(Map.of()).build());
            same("missing_api_key", error.code());
            holds("OPENSEND_API_KEY", error.getMessage());
            same("missing_api_key", codeOf(() -> with(Map.of("OPENSEND_API_KEY", "os_env")).apiKey("  ").build()));
        });

        test("refuses a key a header cannot carry and never repeats it", () -> {
            List<String> keys = List.of(
                "os_live_first\nos_live_second",
                "os_live_key\u200B",
                "os live key",
                "os_live_k\u00e9y",
                "os_live_\u00ff"
            );
            for (String key : keys) {
                OpenSendException error = refused(() -> new OpenSend(key));
                same("invalid_option", error.code());
                lacks("os_live", error.getMessage());
                same(null, error.getCause());
            }
        });

        test("refuses an address that is not https unless it is this computer", () -> {
            List<String> refusedAddresses = List.of(
                "api.opensend.sh",
                "http://api.opensend.sh",
                "ftp://api.opensend.sh",
                "https://",
                "https://exa mple.com",
                "https://example.com:99999",
                "https://example.com:0",
                "http://localhost.example.com"
            );
            for (String address : refusedAddresses) {
                same("invalid_option", codeOf(() -> client(address)), address);
            }
            List<String> taken = List.of(
                "http://localhost:2222",
                "http://127.0.0.1",
                "http://[::1]:8080",
                "https://mail.example.com",
                "HTTPS://Mail.Example.com/api"
            );
            for (String address : taken) {
                same("", codeOf(() -> client(address)), address);
            }
            same("https://mail.example.com", client("https://mail.example.com//").baseUrl());
        });

        test("refuses a timeout that is not a duration above zero", () -> {
            for (Duration timeout : List.of(Duration.ZERO, Duration.ofSeconds(-1), Duration.ofMillis(2147483648L))) {
                String code = codeOf(() -> OpenSend.builder().apiKey(KEY).timeout(timeout).build());
                same("invalid_option", code, timeout.toString());
            }
            for (Duration timeout : List.of(Duration.ofMillis(500), Duration.ofSeconds(30), Duration.ofMillis(2147483647L))) {
                same(timeout, OpenSend.builder().apiKey(KEY).timeout(timeout).build().timeout());
            }
            same(Duration.ofSeconds(30), new OpenSend(KEY).timeout());
        });

        test("never shows the key", () -> {
            OpenSend client = OpenSend.builder().apiKey("os_secret_value").baseUrl("https://mail.example.com").build();
            for (Object shown : List.of(client, client.emails(), client.account())) {
                lacks("os_secret_value", String.valueOf(shown));
            }
            holds("https://mail.example.com", client.toString());
            truthy(!(((Object) client) instanceof Serializable), "a client can be written out");
        });

        test("sends a call as one request with its idempotency key", () ->
            TestServer.open(List.of(json(Body.of("object", "email", "id", "em_1"))), server -> {
                Map<String, Object> input =
                    Body.of("from", "Acme <a@example.com>", "to", "b@example.com", "subject", "Caf\u00e9");
                Map<String, Object> email = client(server.url()).emails().send(input, "order-1042");
                same(Body.of("object", "email", "id", "em_1"), email);
                TestServer.Seen seen = server.seen().get(0);
                same(List.of("POST", "/v1/emails"), List.of(seen.verb(), seen.path()));
                same(input, Json.parse(seen.body()));
                holds("Caf\u00e9", seen.body());
                same("Bearer " + KEY, seen.headers().get("authorization"));
                same("application/json", seen.headers().get("accept"));
                same("application/json", seen.headers().get("content-type"));
                same("order-1042", seen.headers().get("idempotency-key"));
                truthy(seen.headers().get("user-agent").matches("opensend-java/\\d+\\.\\d+\\.\\d+"), "the agent is not named");
                truthy(!seen.headers().containsKey("expect"), "the request asked the server to wait");
                truthy(!seen.headers().containsKey("upgrade"), "the request asked for another protocol");
            }));

        test("sends no idempotency header when none is given", () ->
            TestServer.open(List.of(json(Body.of())), server -> {
                client(server.url()).emails().send(Body.of("to", "b@example.com"));
                client(server.url()).emails().send(Body.of("to", "b@example.com"), "");
                for (TestServer.Seen seen : server.seen()) {
                    truthy(!seen.headers().containsKey("idempotency-key"), "a key was sent");
                }
            }));

        test("sends an empty input as an object and keeps an empty object inside one", () ->
            TestServer.open(List.of(json(Body.of()), json(Body.of()), json(Body.of())), server -> {
                OpenSend client = client(server.url());
                client.emails().send(Body.of());
                client.emails().send(Body.of("tags", List.of(), "data", Body.of(), "nested", Body.of("held", Body.of())));
                client.emails().send(null);
                same("{}", server.seen().get(0).body());
                same("{\"tags\":[],\"data\":{},\"nested\":{\"held\":{}}}", server.seen().get(1).body());
                same("{}", server.seen().get(2).body());
            }));

        test("reads by id with no query and no body", () ->
            TestServer.open(List.of(json(Body.of("id", "em_1"))), server -> {
                client(server.url()).emails().get("em_1");
                TestServer.Seen seen = server.seen().get(0);
                same(List.of("GET", "/v1/emails/em_1", ""), List.of(seen.verb(), seen.path(), seen.body()));
                truthy(!seen.headers().containsKey("content-type"), "a read named a content type");
            }));

        test("fills every path parameter and encodes it", () ->
            TestServer.open(List.of(json(Body.of()), json(Body.of()), json(Body.of()), json(Body.of())), server -> {
                OpenSend client = client(server.url());
                client.audiences().leave("aud 1", Body.of("contact", "ada@example.com"));
                client.runs().get("run_1", Body.of("automationId", "auto/1"));
                client.emails().update("em_1", Body.of("scheduledAt", "2026-12-05T09:00:00Z"));
                client.emails().get("a!b~c*d'(e)");
                List<TestServer.Seen> seen = server.seen();
                same("DELETE", seen.get(0).verb());
                same("/v1/audiences/aud%201/contacts/ada%40example.com", seen.get(0).path());
                same("/v1/automations/auto%2F1/runs/run_1", seen.get(1).path());
                same("/v1/emails/em_1", seen.get(2).path());
                same(Body.of("scheduledAt", "2026-12-05T09:00:00Z"), Json.parse(seen.get(2).body()));
                same("/v1/emails/a!b~c*d'(e)", seen.get(3).path());
            }));

        test("puts the input of a read in the query as the TypeScript SDK does", () ->
            TestServer.open(List.of(json(Body.of())), server -> {
                client(server.url()).emails().list(Body.of(
                    "limit", 2,
                    "q", "a b~*",
                    "tags", List.of("x", "y"),
                    "skip", null,
                    "deep", Body.of("a", 1),
                    "on", true,
                    "ratio", 2.0
                ));
                same(
                    "/v1/emails?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2",
                    server.seen().get(0).path()
                );
            }));

        test("writes a number in a query as JavaScript does", () ->
            TestServer.open(List.of(json(Body.of())), server -> {
                List<Object> numbers = Arrays.asList(
                    0.1, 123.456, 0.000001, 1.5e-7, 1e21, 2.5e300, -0.0, -3.0, 7, 1e15, 0.1 + 0.2, 1e-7, 5e-324, 123456789012L
                );
                client(server.url()).emails().list(Body.of("n", numbers));
                String query = server.seen().get(0).path().split("\\?", 2)[1];
                List<String> written = new ArrayList<>();
                for (String pair : query.split("&")) {
                    written.add(URLDecoder.decode(pair.split("=", 2)[1], StandardCharsets.UTF_8));
                }
                same(
                    List.of(
                        "0.1",
                        "123.456",
                        "0.000001",
                        "1.5e-7",
                        "1e+21",
                        "2.5e+300",
                        "0",
                        "-3",
                        "7",
                        "1000000000000000",
                        "0.30000000000000004",
                        "1e-7",
                        "5e-324",
                        "123456789012"
                    ),
                    written
                );
            }));

        test("sends a time as an ISO date", () ->
            TestServer.open(List.of(json(Body.of()), json(Body.of())), server -> {
                OffsetDateTime at = OffsetDateTime.parse("2026-12-05T10:00:00+01:00");
                client(server.url()).emails().update("em_9", Body.of("scheduledAt", at));
                client(server.url()).emails().list(Body.of("from", at.toInstant()));
                same("{\"scheduledAt\":\"2026-12-05T09:00:00.000Z\"}", server.seen().get(0).body());
                same("/v1/emails?from=2026-12-05T09%3A00%3A00.000Z", server.seen().get(1).path());
            }));

        test("refuses a missing parameter and a dot segment", () -> {
            OpenSend client = client("https://mail.example.com");
            OpenSendException error = refused(() -> client.emails().get(""));
            same(List.of("missing_parameter", "emails.get needs id."), List.of(error.code(), error.getMessage()));
            error = refused(() -> client.emails().get(null));
            same("emails.get needs id.", error.getMessage());
            error = refused(() -> client.runs().get("run_1", Body.of()));
            same("runs.get needs automationId.", error.getMessage());
            for (String given : List.of(".", "..")) {
                error = refused(() -> client.apiKeys().remove(given));
                same(
                    List.of("missing_parameter", "apiKeys.remove cannot take . or .. as id."),
                    List.of(error.code(), error.getMessage())
                );
            }
        });

        test("keeps the code, the type, the status and the request id the API gave", () -> {
            Map<String, Object> refusal = Body.of("error", Body.of(
                "type", "not_found_error",
                "code", "not_found",
                "message", "No such email.",
                "requestId", "req_1"
            ));
            TestServer.open(List.of(json(refusal, 404)), server -> {
                OpenSendException error = refused(() -> client(server.url()).emails().get("em_0"));
                same(
                    Arrays.asList(404, "not_found", "not_found_error", "req_1", "No such email."),
                    Arrays.asList(error.status(), error.code(), error.type(), error.requestId(), error.getMessage())
                );
                same(null, error.getCause());
            });
        });

        test("turns any error answer into its error whatever its body", () -> {
            for (String body : List.of("null", "[]", "{\"error\":null}", "{\"error\":{\"code\":7,\"message\":[\"x\"]}}", "oops", "")) {
                TestServer.open(List.of(reply(500, body, Map.of("x-request-id", "req_9"), 0)), server -> {
                    OpenSendException error = refused(() -> client(server.url()).emails().get("em_1"));
                    same(
                        Arrays.asList("unexpected_response", 500, "req_9", null),
                        Arrays.asList(error.code(), error.status(), error.requestId(), error.type()),
                        body
                    );
                });
            }
        });

        test("follows no redirect so the key never reaches another address", () -> {
            TestServer.Reply moved = reply(302, "", Map.of("Location", "https://elsewhere.example/v1/emails"), 0);
            TestServer.open(List.of(moved, json(Body.of())), server -> {
                OpenSendException error = refused(() -> client(server.url()).emails().send(Body.of("to", "b@example.com")));
                same(1, server.seen().size());
                same(Arrays.asList("unexpected_response", 302), Arrays.asList(error.code(), error.status()));
                holds("redirect", error.getMessage());
            });
        });

        test("says when an answer is not JSON, or not an object", () -> {
            TestServer.open(List.of(reply(200, "<html>", Map.of("x-request-id", "req_2"), 0)), server -> {
                OpenSendException error = refused(() -> client(server.url()).emails().get("em_1"));
                same(
                    Arrays.asList("unexpected_response", 200, "req_2"),
                    Arrays.asList(error.code(), error.status(), error.requestId())
                );
                truthy(error.getCause() != null, "the cause was dropped");
            });
            TestServer.open(List.of(reply(200, "[1]")), server ->
                same("unexpected_response", codeOf(() -> client(server.url()).emails().get("em_1"))));
        });

        test("answers with maps whose keys are the names of the API", () -> {
            Map<String, Object> answer = Body.of(
                "object", "email",
                "id", "em_1",
                "to", List.of("a@example.com"),
                "tags", List.of(Body.of("name", "x")),
                "opens", 3L,
                "rate", 0.5,
                "sentAt", null
            );
            TestServer.open(List.of(json(answer)), server -> {
                Map<String, Object> got = client(server.url()).emails().get("em_1");
                same(answer, got);
                same(new ArrayList<>(answer.keySet()), new ArrayList<>(got.keySet()));
            });
        });

        test("tells a timeout from a lost network and keeps the cause", () -> {
            TestServer.open(List.of(reply(200, "{}", Map.of(), 800)), server -> {
                OpenSend client = OpenSend.builder().apiKey(KEY).baseUrl(server.url()).timeout(Duration.ofMillis(200)).build();
                OpenSendException late = refused(() -> client.emails().get("em_1"));
                same("timeout", late.code());
                truthy(late.getCause() != null, "the cause of the timeout was dropped");
            });
            OpenSendException lost = refused(() -> client(TestServer.closedPort()).emails().get("em_1"));
            same(Arrays.asList("network_error", null), Arrays.asList(lost.code(), lost.status()));
            truthy(lost.getCause() != null, "the cause of the lost network was dropped");
        });

        test("never tries a call again", () ->
            TestServer.open(List.of(reply(200, "{}", Map.of(), 500), json(Body.of())), server -> {
                OpenSend client = OpenSend.builder().apiKey(KEY).baseUrl(server.url()).timeout(Duration.ofMillis(200)).build();
                refused(() -> client.emails().get("em_1"));
                refused(() -> client(TestServer.closedPort()).emails().send(Body.of("to", "b@example.com")));
                Thread.sleep(900);
                same(1, server.seen().size());
            }));

        test("gives a call up when its thread is interrupted", () ->
            TestServer.open(List.of(reply(200, "{}", Map.of(), 300)), server -> {
                Thread.currentThread().interrupt();
                OpenSendException error = refused(() -> client(server.url()).emails().get("em_1"));
                truthy(Thread.interrupted(), "the interruption was swallowed");
                same("aborted", error.code());
                truthy(error.getCause() != null, "the cause was dropped");
            }));

        test("an error carries what it was made with", () -> {
            OpenSendException error = new OpenSendException("No.", "not_found", 404, "not_found_error", "req_1", null);
            same(
                Arrays.asList("No.", "not_found", 404, "not_found_error", "req_1"),
                Arrays.asList(error.getMessage(), error.code(), error.status(), error.type(), error.requestId())
            );
            OpenSendException plain = new OpenSendException("No key.", "missing_api_key");
            same(Arrays.asList(null, null, null), Arrays.asList(plain.status(), plain.type(), plain.requestId()));
            truthy(((Object) error) instanceof RuntimeException, "the error is not an exception");
        });

        test("builds a body in the order it was written, with null values", () -> {
            Map<String, Object> body = Body.of("b", 1, "a", null, "c", List.of());
            same(List.of("b", "a", "c"), new ArrayList<>(body.keySet()));
            same("{\"b\":1,\"a\":null,\"c\":[]}", Json.write(body));
            same("{}", Json.write(Body.of()));
            boolean odd = false;
            try {
                Body.of("a");
            } catch (IllegalArgumentException error) {
                odd = true;
            }
            truthy(odd, "a name with no value was taken");
            boolean unnamed = false;
            try {
                Body.of(1, "a");
            } catch (IllegalArgumentException error) {
                unnamed = true;
            }
            truthy(unnamed, "a name that is not text was taken");
        });

        test("writes JSON the API reads and reads the JSON it answers", () -> {
            same("\"a\\\"b\\\\c\\n\\t\\u0001\u00e9\"", Json.write("a\"b\\c\n\t\u0001\u00e9"));
            same("\"\\ud83d\"", Json.write("\ud83d"));
            same("\"\ud83d\ude00\"", Json.write("\ud83d\ude00"));
            same("[1,2.5,true,null,\"aGk=\",null,\"x\"]", Json.write(Arrays.asList(1, 2.5, true, null, "hi".getBytes(StandardCharsets.UTF_8), Double.NaN, 'x')));
            same("[1,2]", Json.write(new int[] {1, 2}));
            same(
                Body.of("a", List.of(1L, 2.5, "x", true), "b", Body.of("c", null), "d", -0.5, "e", 1e3),
                Json.parse(" {\"a\": [1, 2.5, \"x\", true], \"b\": {\"c\": null}, \"d\": -0.5, \"e\": 1e3} ")
            );
            same("a\"b\\/\n\u00e9\ud83d\ude00", Json.parse("\"a\\\"b\\\\\\/\\n\\u00e9\\ud83d\\ude00\""));
            same(new java.math.BigInteger("123456789012345678901234567890"), Json.parse("123456789012345678901234567890"));
            for (String broken : List.of("", "{", "[1,]", "{\"a\":1,}", "01", "nul", "\"a", "{\"a\" 1}", "1 2", "\"\\x\"", "-")) {
                boolean thrown = false;
                try {
                    Json.parse(broken);
                } catch (IllegalArgumentException error) {
                    thrown = true;
                }
                truthy(thrown, "took " + broken + " as JSON");
            }
        });
    }
}
