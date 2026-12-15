package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Server extends ResourceGroup {
    public Server(Sender sender) {
        super(sender);
    }

    public Map<String, Object> get() {
        return transmit("server.get", "GET", "/v1/server", null, null, null);
    }

    public Map<String, Object> inspect() {
        return transmit("server.inspect", "GET", "/v1/server/sending", null, null, null);
    }
}
