package sh.opensend;

import static sh.opensend.Suite.holds;
import static sh.opensend.Suite.same;
import static sh.opensend.Suite.test;
import static sh.opensend.Suite.truthy;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

final class WebhookTest {
    private static final String SECRET = "whsec_a_signing_secret";
    private static final Map<String, Object> EVENT = Body.of(
        "id", "evt_1",
        "type", "email.delivered",
        "createdAt", "2026-11-26T10:00:00.000Z",
        "data", Body.of("emailId", "em_1", "subject", "Café")
    );

    private WebhookTest() {
    }

    private static String payload() {
        return Json.write(EVENT);
    }

    private static String signed(String payload, String secret, long at) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal((at + "." + payload).getBytes(StandardCharsets.UTF_8));
        return "t=" + at + ",v1=" + HexFormat.of().formatHex(digest);
    }

    private static String signed(String payload) throws Exception {
        return signed(payload, SECRET, Instant.now().getEpochSecond());
    }

    private static String checked(Suite.Check body) throws Exception {
        try {
            body.run();
        } catch (OpenSendException error) {
            return error.code() + ": " + error.getMessage();
        }
        return "accepted";
    }

    static void register() {
        test("returns the event of a delivery the API signed", () -> {
            String payload = payload();
            same(EVENT, Webhook.verify(payload, signed(payload), SECRET));
            same("opensend-signature", Webhook.SIGNATURE_HEADER);
        });

        test("takes any one of several signatures", () -> {
            String payload = payload();
            String[] parts = signed(payload).split(",");
            Map<String, Object> event = Webhook.verify(payload, parts[0] + ",v1=00ff," + parts[1], SECRET);
            same("evt_1", event.get("id"));
        });

        test("refuses a changed body, a wrong secret and an old delivery", () -> {
            String payload = payload();
            String signature = signed(payload);
            Instant later = Instant.now().plusSeconds(3600);
            Duration usual = Duration.ofSeconds(300);
            holds("does not match", checked(() -> Webhook.verify(payload.replace("em_1", "em_2"), signature, SECRET)));
            holds("invalid_signature", checked(() -> Webhook.verify(payload, signature, "whsec_another")));
            holds("too old", checked(() -> Webhook.verify(payload, signature, SECRET, usual, later)));
            same("accepted", checked(() -> Webhook.verify(payload, signature, SECRET, Duration.ofSeconds(7200), later)));
            holds("too old", checked(() -> Webhook.verify(payload, signature, SECRET, Duration.ZERO, later)));
        });

        test("takes the clock as a moment", () -> {
            long at = Instant.now().getEpochSecond() - 10;
            String signature = signed(payload(), SECRET, at);
            Duration usual = Duration.ofSeconds(300);
            same("accepted", checked(() -> Webhook.verify(payload(), signature, SECRET, usual, Instant.ofEpochSecond(at))));
            same("accepted", checked(() -> Webhook.verify(payload(), signature, SECRET, usual)));
            holds("too old", checked(() -> Webhook.verify(payload(), signature, SECRET, usual, Instant.ofEpochSecond(at + 3600))));
            holds("too old", checked(() -> Webhook.verify(payload(), signature, SECRET, usual, Instant.ofEpochSecond(at - 3600))));
        });

        test("refuses a missing or unreadable signature", () -> {
            long now = Instant.now().getEpochSecond();
            for (String signature : Arrays.asList(null, "", "t=abc,v1=00", "t=" + now, "t=" + now + ",v1=", "t=1e3,v1=00", "12")) {
                holds("no signature", checked(() -> Webhook.verify(payload(), signature, SECRET)));
            }
        });

        test("says a webhook cannot be checked without its secret", () -> {
            for (String secret : Arrays.asList(null, "")) {
                String said = checked(() -> Webhook.verify(payload(), signed(payload()), secret));
                truthy(said.startsWith("invalid_signature"), said);
                holds("signing secret", said);
            }
        });

        test("refuses a body that is not an event", () -> {
            for (String payload : List.of("[]", "{", "ÿ", "{\"id\":1,\"type\":\"x\"}", "{\"id\":\"evt_1\"}")) {
                holds("not the JSON of an event", checked(() -> Webhook.verify(payload, signed(payload), SECRET)));
            }
        });

        test("refuses a tolerance or a clock that would turn the age check off", () -> {
            String payload = payload();
            String signature = signed(payload);
            List<Suite.Check> given = List.of(
                () -> Webhook.verify(payload, signature, SECRET, Duration.ofSeconds(-1)),
                () -> Webhook.verify(payload, signature, SECRET, null),
                () -> Webhook.verify(payload, signature, SECRET, Duration.ofSeconds(300), null)
            );
            for (Suite.Check check : given) {
                String said = checked(check);
                truthy(said.startsWith("invalid_option"), said);
            }
        });
    }
}
