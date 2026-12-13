package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Members extends ResourceGroup {
    public Members(Sender sender) {
        super(sender);
    }

    public Map<String, Object> invite(Map<String, Object> input) {
        return transmit("members.invite", "POST", "/v1/members", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("members.list", "GET", "/v1/members", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("members.list", "GET", "/v1/members", null, input, null);
    }

    public Map<String, Object> update(String id) {
        return transmit("members.update", "PATCH", "/v1/members/:id", id, null, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("members.update", "PATCH", "/v1/members/:id", id, input, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("members.remove", "DELETE", "/v1/members/:id", id, null, null);
    }
}
