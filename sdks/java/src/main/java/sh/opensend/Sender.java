package sh.opensend;

import java.util.Map;

@FunctionalInterface
public interface Sender {
    Map<String, Object> send(
        String name,
        String verb,
        String path,
        String id,
        Map<String, Object> input,
        String idempotencyKey
    );
}
