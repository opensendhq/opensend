import java.util.Map;
import sh.opensend.OpenSendException;
import sh.opensend.Webhook;

static String handle(String body, Map<String, String> headers) {
    Map<String, Object> event;
    try {
        event = Webhook.verify(body, headers.get(Webhook.SIGNATURE_HEADER), System.getenv("WEBHOOK_SECRET"));
    } catch (OpenSendException error) {
        return "400 " + error.getMessage();
    }
    if (event.get("type").equals("email.bounced")) {
        Map<?, ?> data = (Map<?, ?>) event.get("data");
        System.out.println(data.get("emailId") + " " + data.get("detail"));
    }

    return "200 ok";
}
