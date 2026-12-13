package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Events extends ResourceGroup {
    public Events(Sender sender) {
        super(sender);
    }

    public Map<String, Object> send(Map<String, Object> input) {
        return transmit("events.send", "POST", "/v1/events/send", null, input, null);
    }

    public Map<String, Object> send(Map<String, Object> input, String idempotencyKey) {
        return transmit("events.send", "POST", "/v1/events/send", null, input, idempotencyKey);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("events.create", "POST", "/v1/events", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("events.list", "GET", "/v1/events", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("events.list", "GET", "/v1/events", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("events.get", "GET", "/v1/events/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("events.update", "PATCH", "/v1/events/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("events.remove", "DELETE", "/v1/events/:id", id, null, null);
    }
}
