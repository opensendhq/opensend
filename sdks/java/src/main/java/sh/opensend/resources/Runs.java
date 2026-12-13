package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Runs extends ResourceGroup {
    public Runs(Sender sender) {
        super(sender);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("runs.list", "GET", "/v1/automations/:automationId/runs", null, input, null);
    }

    public Map<String, Object> get(String id, Map<String, Object> input) {
        return transmit("runs.get", "GET", "/v1/automations/:automationId/runs/:id", id, input, null);
    }

    public Map<String, Object> cancel(String id, Map<String, Object> input) {
        return transmit("runs.cancel", "POST", "/v1/automations/:automationId/runs/:id/cancel", id, input, null);
    }

    public Map<String, Object> retry(String id, Map<String, Object> input) {
        return transmit("runs.retry", "POST", "/v1/automations/:automationId/runs/:id/retry", id, input, null);
    }
}
