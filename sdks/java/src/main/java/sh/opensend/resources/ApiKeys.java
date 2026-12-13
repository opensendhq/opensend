package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class ApiKeys extends ResourceGroup {
    public ApiKeys(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(Map<String, Object> input) {
        return transmit("apiKeys.create", "POST", "/v1/api-keys", null, input, null);
    }

    public Map<String, Object> enroll(Map<String, Object> input) {
        return transmit("apiKeys.enroll", "POST", "/v1/api-keys/enroll", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("apiKeys.list", "GET", "/v1/api-keys", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("apiKeys.list", "GET", "/v1/api-keys", null, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("apiKeys.remove", "DELETE", "/v1/api-keys/:id", id, null, null);
    }
}
