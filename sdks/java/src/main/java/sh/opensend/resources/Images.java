package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Images extends ResourceGroup {
    public Images(Sender sender) {
        super(sender);
    }

    public Map<String, Object> add(Map<String, Object> input) {
        return transmit("images.add", "POST", "/v1/images", null, input, null);
    }

    public Map<String, Object> upload(Map<String, Object> input) {
        return transmit("images.upload", "POST", "/v1/images/upload", null, input, null);
    }

    public Map<String, Object> list() {
        return transmit("images.list", "GET", "/v1/images", null, null, null);
    }

    public Map<String, Object> list(Map<String, Object> input) {
        return transmit("images.list", "GET", "/v1/images", null, input, null);
    }

    public Map<String, Object> get(String id) {
        return transmit("images.get", "GET", "/v1/images/:id", id, null, null);
    }

    public Map<String, Object> remove(String id) {
        return transmit("images.remove", "DELETE", "/v1/images/:id", id, null, null);
    }
}
