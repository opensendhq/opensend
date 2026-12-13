import java.util.Map;
import sh.opensend.Body;
import sh.opensend.OpenSend;

OpenSend opensend = new OpenSend();

Map<String, Object> email = opensend.emails().send(Body.of(
    "from", "Acme <hello@mail.example.com>",
    "to", "ada@example.com",
    "subject", "Your receipt for November",
    "html", "<p>Thanks for your order.</p>"
));

System.out.println(email.get("id") + " " + email.get("status"));
