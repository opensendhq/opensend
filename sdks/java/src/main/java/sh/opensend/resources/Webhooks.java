package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Webhooks extends ResourceGroup {
    public Webhooks(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("webhooks.create", "POST", "/v1/webhooks", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("webhooks.list", "GET", "/v1/webhooks", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("webhooks.list", "GET", "/v1/webhooks", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("webhooks.update", "PATCH", "/v1/webhooks/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("webhooks.update", "PATCH", "/v1/webhooks/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("webhooks.remove", "DELETE", "/v1/webhooks/:id", id, null, null);
    }

    public Map<String, Object> test(String id) {
        return transmit("webhooks.test", "POST", "/v1/webhooks/:id/test", id, null, null);
    }

    public Map<String, Object> deliveries(String id) {
        return transmit("webhooks.deliveries", "GET", "/v1/webhooks/:id/deliveries", id, null, null);
    }

    public Map<String, Object> deliveries(String id, Map<String, Object> input) {
        return transmit("webhooks.deliveries", "GET", "/v1/webhooks/:id/deliveries", id, input, null);
    }

    public Map<String, Object> redeliver(String id, Map<String, Object> input) {
        return transmit(
            "webhooks.redeliver",
            "POST",
            "/v1/webhooks/:id/deliveries/:deliveryId/redeliver",
            id,
            input,
            null
        );
    }
}
