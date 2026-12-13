package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Logs extends ResourceGroup {
    public Logs(Sender sender) {
        super(sender);
    }

    public Map<String, Object> list() {
        return transmit("logs.list", "GET", "/v1/logs", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("logs.list", "GET", "/v1/logs", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("logs.get", "GET", "/v1/logs/:id", id, null, null);
    }
}
