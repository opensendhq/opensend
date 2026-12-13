package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class ContactProperties extends ResourceGroup {
    public ContactProperties(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("contactProperties.create", "POST", "/v1/contact-properties", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("contactProperties.list", "GET", "/v1/contact-properties", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("contactProperties.list", "GET", "/v1/contact-properties", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("contactProperties.get", "GET", "/v1/contact-properties/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("contactProperties.update", "PATCH", "/v1/contact-properties/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("contactProperties.remove", "DELETE", "/v1/contact-properties/:id", id, null, null);
    }
}
