package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Audiences extends ResourceGroup {
    public Audiences(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("audiences.create", "POST", "/v1/audiences", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("audiences.list", "GET", "/v1/audiences", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("audiences.list", "GET", "/v1/audiences", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("audiences.get", "GET", "/v1/audiences/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("audiences.update", "PATCH", "/v1/audiences/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("audiences.remove", "DELETE", "/v1/audiences/:id", id, null, null);
    }

    public Map<String, Object> join(String id, Map<String, Object> input) {
        return transmit("audiences.join", "POST", "/v1/audiences/:id/contacts/:contact", id, input, null);
    }

    public Map<String, Object> leave(String id, Map<String, Object> input) {
        return transmit("audiences.leave", "DELETE", "/v1/audiences/:id/contacts/:contact", id, input, null);
    }
}
