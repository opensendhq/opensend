package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Notes extends ResourceGroup {
    public Notes(Sender sender) {
        super(sender);
    }

    public Map<String, Object> create(String id, Map<String, Object> input) {
        return transmit("notes.create", "POST", "/v1/threads/:id/notes", id, input, null);
    }

    public Map<String, Object> remove(String id, Map<String, Object> input) {
        return transmit("notes.remove", "DELETE", "/v1/threads/:id/notes/:note", id, input, null);
    }
}
