package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Inbound extends ResourceGroup {
    public Inbound(Sender sender) {
        super(sender);
    }

    public Map<String, Object> list() {
        return transmit("inbound.list", "GET", "/v1/inbound", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("inbound.list", "GET", "/v1/inbound", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("inbound.get", "GET", "/v1/inbound/:id", id, null, null);
    }

    public Map<String, Object> attachments(String id) {
        return transmit("inbound.attachments", "GET", "/v1/inbound/:id/attachments", id, null, null);
    }

    public Map<String, Object> attachment(String id, Map<String, Object> input) {
        return transmit("inbound.attachment", "GET", "/v1/inbound/:id/attachments/:attachment", id, input, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("inbound.update", "PATCH", "/v1/inbound/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("inbound.remove", "DELETE", "/v1/inbound/:id", id, null, null);
    }
}
