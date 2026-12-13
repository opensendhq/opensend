package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Imports extends ResourceGroup {
    public Imports(Sender sender) {
        super(sender);
    }

    public Map<String, Object> inspect(Map<String, Object> input) {
        return transmit("imports.inspect", "POST", "/v1/imports/inspect", null, input, null);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("imports.create", "POST", "/v1/imports", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("imports.get", "GET", "/v1/imports/:id", id, null, null);
    }

    public Map<String, Object> list() {
        return transmit("imports.list", "GET", "/v1/imports", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("imports.list", "GET", "/v1/imports", null, input, null);
    }

    public Map<String, Object> cancel(String id) {
        return transmit("imports.cancel", "POST", "/v1/imports/:id/cancel", id, null, null);
    }
}
