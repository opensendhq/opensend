package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Workspace extends ResourceGroup {
    public Workspace(Sender sender) {
        super(sender);
    }

    public Map<String, Object> get() {
        return transmit("workspace.get", "GET", "/v1/workspace", null, null, null);
    }

    public Map<String, Object> update() {
        return transmit("workspace.update", "PATCH", "/v1/workspace", null, null, null);
    }

    public Map<String, Object> update(Map<String, Object> input) {
        return transmit("workspace.update", "PATCH", "/v1/workspace", null, input, null);
    }
}
