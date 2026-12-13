package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Account extends ResourceGroup {
    public Account(Sender sender) {
        super(sender);
    }

    public Map<String, Object> get() {
        return transmit("account.get", "GET", "/v1/account", null, null, null);
    }
}
