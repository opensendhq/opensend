package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Emails extends ResourceGroup {
    public Emails(Sender sender) {
        super(sender);
    }

    public Map<String, Object> send(Map<String, Object> input) {
        return transmit("emails.send", "POST", "/v1/emails", null, input, null);
    }

    public Map<String, Object> send(Map<String, Object> input, String idempotencyKey) {
        return transmit("emails.send", "POST", "/v1/emails", null, input, idempotencyKey);
    }

    public Map<String, Object> batch(Map<String, Object> input) {
        return transmit("emails.batch", "POST", "/v1/emails/batch", null, input, null);
    }

    public Map<String, Object> batch(Map<String, Object> input, String idempotencyKey) {
        return transmit("emails.batch", "POST", "/v1/emails/batch", null, input, idempotencyKey);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("emails.update", "PATCH", "/v1/emails/:id", id, input, null);
    }

    public Map<String, Object> cancel(String id) {
        return transmit("emails.cancel", "POST", "/v1/emails/:id/cancel", id, null, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("emails.get", "GET", "/v1/emails/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("emails.list", "GET", "/v1/emails", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("emails.list", "GET", "/v1/emails", null, input, null);
    }
}
