package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Threads extends ResourceGroup {
    public Threads(Sender sender) {
        super(sender);
    }

    public Map<String, Object> list() {
        return transmit("threads.list", "GET", "/v1/threads", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("threads.list", "GET", "/v1/threads", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("threads.get", "GET", "/v1/threads/:id", id, null, null);
    }

    public Map<String, Object> emails(String id) {
        return transmit("threads.emails", "GET", "/v1/threads/:id/emails", id, null, null);
    }

    public Map<String, Object> emails(String id, Map<String, Object> input) {
        return transmit("threads.emails", "GET", "/v1/threads/:id/emails", id, input, null);
    }

    public Map<String, Object> reply(String id) {
        return transmit("threads.reply", "POST", "/v1/threads/:id/reply", id, null, null);
    }

    public Map<String, Object> reply(String id, Map<String, Object> input) {
        return transmit("threads.reply", "POST", "/v1/threads/:id/reply", id, input, null);
    }

    public Map<String, Object> reply(String id, Map<String, Object> input, String idempotencyKey) {
        return transmit("threads.reply", "POST", "/v1/threads/:id/reply", id, input, idempotencyKey);
    }

    public Map<String, Object> forward(String id, Map<String, Object> input) {
        return transmit("threads.forward", "POST", "/v1/threads/:id/forward", id, input, null);
    }

    public Map<String, Object> forward(String id, Map<String, Object> input, String idempotencyKey) {
        return transmit("threads.forward", "POST", "/v1/threads/:id/forward", id, input, idempotencyKey);
    }

    public Map<String, Object> update(String id) {
        return transmit("threads.update", "PATCH", "/v1/threads/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("threads.update", "PATCH", "/v1/threads/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("threads.remove", "DELETE", "/v1/threads/:id", id, null, null);
    }
}
