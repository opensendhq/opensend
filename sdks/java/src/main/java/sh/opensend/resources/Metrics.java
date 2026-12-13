package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Metrics extends ResourceGroup {
    public Metrics(Sender sender) {
        super(sender);
    }

    public Map<String, Object> get() {
        return transmit("metrics.get", "GET", "/v1/metrics", null, null, null);
    }

    public Map<String, Object> get(Map<String, Object> input) {
        return transmit("metrics.get", "GET", "/v1/metrics", null, input, null);
    }

    public Map<String, Object> inspect() {
        return transmit("metrics.inspect", "GET", "/v1/metrics/statistics", null, null, null);
    }

    public Map<String, Object> inspect(Map<String, Object> input) {
        return transmit("metrics.inspect", "GET", "/v1/metrics/statistics", null, input, null);
    }
}
