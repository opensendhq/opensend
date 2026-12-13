package sh.opensend;

import java.util.Map;
import java.util.Objects;

public abstract class ResourceGroup {
    private final Sender sender;

    protected ResourceGroup(Sender sender) {
        this.sender = Objects.requireNonNull(sender);
    }

    protected final Map<String, Object> transmit(
        String name,
        String verb,
        String path,
        String id,
        Map<String, Object> input,
        String idempotencyKey
    ) {
        return sender.send(name, verb, path, id, input, idempotencyKey);
    }
}
