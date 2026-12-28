package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Inboxes extends ResourceGroup {
    public Inboxes(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("inboxes.create", "POST", "/v1/inboxes", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("inboxes.list", "GET", "/v1/inboxes", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("inboxes.list", "GET", "/v1/inboxes", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("inboxes.get", "GET", "/v1/inboxes/:id", id, null, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("inboxes.update", "PATCH", "/v1/inboxes/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("inboxes.update", "PATCH", "/v1/inboxes/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("inboxes.remove", "DELETE", "/v1/inboxes/:id", id, null, null);
    }
}
