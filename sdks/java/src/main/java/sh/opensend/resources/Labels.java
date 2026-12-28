package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Labels extends ResourceGroup {
    public Labels(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(String id, Map<String, Object> input) {
        return transmit("labels.create", "POST", "/v1/inboxes/:id/labels", id, input, null);
    }

    public Map<String, Object> update(String id, Map<String, Object> input) {
        return transmit("labels.update", "PATCH", "/v1/inboxes/:id/labels/:label", id, input, null);
    }

    public Map<String, Object> remove(String id, Map<String, Object> input) {
        return transmit("labels.remove", "DELETE", "/v1/inboxes/:id/labels/:label", id, input, null);
    }
}
