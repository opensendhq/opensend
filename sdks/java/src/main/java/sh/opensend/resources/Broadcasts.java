package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Broadcasts extends ResourceGroup {
    public Broadcasts(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("broadcasts.create", "POST", "/v1/broadcasts", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("broadcasts.update", "PATCH", "/v1/broadcasts/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("broadcasts.update", "PATCH", "/v1/broadcasts/:id", id, input, null);
    }

    public Map<String, Object> edit(String id, Map<String, Object> input) {
        return transmit("broadcasts.edit", "POST", "/v1/broadcasts/:id/edit", id, input, null);
    }

    public Map<String, Object> send(String id) {
        return transmit("broadcasts.send", "POST", "/v1/broadcasts/:id/send", id, null, null);
    }

    public Map<String, Object> send(String id, Map<String, Object> input) {
        return transmit("broadcasts.send", "POST", "/v1/broadcasts/:id/send", id, input, null);
    }

    public Map<String, Object> test(String id, Map<String, Object> input) {
        return transmit("broadcasts.test", "POST", "/v1/broadcasts/:id/test", id, input, null);
    }

    public Map<String, Object> duplicate(String id) {
        return transmit("broadcasts.duplicate", "POST", "/v1/broadcasts/:id/duplicate", id, null, null);
    }

    public Map<String, Object> duplicate(String id, Map<String, Object> input) {
        return transmit("broadcasts.duplicate", "POST", "/v1/broadcasts/:id/duplicate", id, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("broadcasts.get", "GET", "/v1/broadcasts/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("broadcasts.list", "GET", "/v1/broadcasts", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("broadcasts.list", "GET", "/v1/broadcasts", null, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("broadcasts.remove", "DELETE", "/v1/broadcasts/:id", id, null, null);
    }
}
