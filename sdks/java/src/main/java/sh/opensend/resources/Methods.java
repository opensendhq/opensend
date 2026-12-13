package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Methods extends ResourceGroup {
    public Methods(Sender sender) {
        super(sender);
    }

    public Map<String, Object> list() {
        return transmit("methods.list", "GET", "/v1/methods", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("methods.list", "GET", "/v1/methods", null, input, null);
    }
}
