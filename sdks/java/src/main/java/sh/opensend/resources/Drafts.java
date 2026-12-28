package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Drafts extends ResourceGroup {
    public Drafts(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create() {
        return transmit("drafts.create", "POST", "/v1/drafts", null, null, null);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("drafts.create", "POST", "/v1/drafts", null, input, null);
    }

    public Map<String, Object> create(Map<String, Object> input, String idempotencyKey) {
        return transmit("drafts.create", "POST", "/v1/drafts", null, input, idempotencyKey);
    }

    public Map<String, Object> list() {
        return transmit("drafts.list", "GET", "/v1/drafts", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("drafts.list", "GET", "/v1/drafts", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("drafts.get", "GET", "/v1/drafts/:id", id, null, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("drafts.update", "PATCH", "/v1/drafts/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("drafts.update", "PATCH", "/v1/drafts/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("drafts.remove", "DELETE", "/v1/drafts/:id", id, null, null);
    }

    public Map<String, Object> send(String id) {
        return transmit("drafts.send", "POST", "/v1/drafts/:id/send", id, null, null);
    }

    public Map<String, Object> send(String id, Map<String, Object> input) {
        return transmit("drafts.send", "POST", "/v1/drafts/:id/send", id, input, null);
    }

    public Map<String, Object> send(String id, Map<String, Object> input, String idempotencyKey) {
        return transmit("drafts.send", "POST", "/v1/drafts/:id/send", id, input, idempotencyKey);
    }

    public Map<String, Object> write(Map<String, Object> input) {
        return transmit("drafts.write", "POST", "/v1/drafts/write", null, input, null);
    }
}
