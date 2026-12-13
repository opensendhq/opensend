package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Ask extends ResourceGroup {
    public Ask(Sender sender) {
        super(sender);
    }

    public Map<String, Object> send(Map<String, Object> input) {
        return transmit("ask.send", "POST", "/v1/ask", null, input, null);
    }
}
