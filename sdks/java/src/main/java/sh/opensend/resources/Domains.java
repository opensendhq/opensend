package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Domains extends ResourceGroup {
    public Domains(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("domains.create", "POST", "/v1/domains", null, input, null);
    }

    public Map<String, Object> verify(String id) {
        return transmit("domains.verify", "POST", "/v1/domains/:id/verify", id, null, null);
    }

    public Map<String, Object> connections() {
        return transmit("domains.connections", "GET", "/v1/domains/connections", null, null, null);
    }

    public Map<String, Object> connect() {
        return transmit("domains.connect", "POST", "/v1/domains/connections", null, null, null);
    }

    public Map<String, Object> disconnect(String id) {
        return transmit("domains.disconnect", "DELETE", "/v1/domains/connections/:id", id, null, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("domains.get", "GET", "/v1/domains/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("domains.list", "GET", "/v1/domains", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("domains.list", "GET", "/v1/domains", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("domains.update", "PATCH", "/v1/domains/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("domains.update", "PATCH", "/v1/domains/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("domains.remove", "DELETE", "/v1/domains/:id", id, null, null);
    }

    public Map<String, Object> dns(String id) {
        return transmit("domains.dns", "GET", "/v1/domains/:id/dns", id, null, null);
    }

    public Map<String, Object> publish(String id) {
        return transmit("domains.publish", "POST", "/v1/domains/:id/publish", id, null, null);
    }

    public Map<String, Object> publish(String id, Map<String, Object> input) {
        return transmit("domains.publish", "POST", "/v1/domains/:id/publish", id, input, null);
    }
}
