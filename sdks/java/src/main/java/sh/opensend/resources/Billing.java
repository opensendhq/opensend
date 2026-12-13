package sh.opensend.resources;

import java.util.Map;
import sh.opensend.ResourceGroup;
import sh.opensend.Sender;

public final class Billing extends ResourceGroup {
    public Billing(Sender sender) {
        super(sender);
    }

    public Map<String, Object> plans() {
        return transmit("billing.plans", "GET", "/v1/billing/plans", null, null, null);
    }

    public Map<String, Object> checkout(Map<String, Object> input) {
        return transmit("billing.checkout", "POST", "/v1/billing/checkout", null, input, null);
    }

    public Map<String, Object> portal() {
        return transmit("billing.portal", "POST", "/v1/billing/portal", null, null, null);
    }

    public Map<String, Object> invoices() {
        return transmit("billing.invoices", "GET", "/v1/billing/invoices", null, null, null);
    }
}
