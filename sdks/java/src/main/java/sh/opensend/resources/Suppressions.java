package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Suppressions extends ResourceGroup {
    public Suppressions(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("suppressions.create", "POST", "/v1/suppressions", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("suppressions.list", "GET", "/v1/suppressions", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("suppressions.list", "GET", "/v1/suppressions", null, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("suppressions.remove", "DELETE", "/v1/suppressions/:id", id, null, null);
    }
}
