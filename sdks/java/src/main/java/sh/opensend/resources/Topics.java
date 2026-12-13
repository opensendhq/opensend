package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Topics extends ResourceGroup {
    public Topics(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("topics.create", "POST", "/v1/topics", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("topics.list", "GET", "/v1/topics", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("topics.list", "GET", "/v1/topics", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("topics.get", "GET", "/v1/topics/:id", id, null, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("topics.update", "PATCH", "/v1/topics/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("topics.update", "PATCH", "/v1/topics/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("topics.remove", "DELETE", "/v1/topics/:id", id, null, null);
    }
}
