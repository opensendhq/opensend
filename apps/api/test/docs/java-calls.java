import java.util.Map;
import sh.opensend.Body;
import sh.opensend.OpenSend;

OpenSend opensend = new OpenSend();

Map<String, Object> bounced = opensend.emails().list(Body.of("status", "bounced", "limit", 20));

Map<String, Object> email = opensend.emails().get("em_02");

Map<String, Object> moved = opensend.emails().update("em_09", Body.of("scheduledAt", "2026-12-05T09:00:00Z"));

Map<String, Object> sent = opensend.emails().send(
    Body.of(
        "from", "Acme <hello@mail.example.com>",
        "to", "ada@example.com",
        "subject", "Your receipt for November",
        "text", "Thanks for your order."
    ),
    "receipt-2026-11-ada"
);

System.out.println(bounced.get("total") + " " + email.get("status") + " " + moved.get("scheduledAt") + " " + sent.get("id"));
