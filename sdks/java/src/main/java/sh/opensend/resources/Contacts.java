package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Contacts extends ResourceGroup {
    public Contacts(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("contacts.create", "POST", "/v1/contacts", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("contacts.list", "GET", "/v1/contacts", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("contacts.list", "GET", "/v1/contacts", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("contacts.get", "GET", "/v1/contacts/:id", id, null, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("contacts.update", "PATCH", "/v1/contacts/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("contacts.update", "PATCH", "/v1/contacts/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("contacts.remove", "DELETE", "/v1/contacts/:id", id, null, null);
    }
}
