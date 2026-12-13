package sh.opensend;

import java.util.LinkedHashMap;
import java.util.Map;

public final class Body {
    private static final String PAIRS = "Give Body.of names and values in pairs: a name, then its value.";
    private static final String NAME = "Give Body.of a name as text before each value.";

    private Body() {
    }

    public static Map<String, Object> of(Object... pairs) {
        Map<String, Object> body = new LinkedHashMap<>();
        if (pairs == null) {
            return body;
        }
        if (pairs.length % 2 != 0) {
            throw new IllegalArgumentException(PAIRS);
        }
        for (int at = 0; at < pairs.length; at += 2) {
            if (!(pairs[at] instanceof String name)) {
                throw new IllegalArgumentException(NAME);
            }
            body.put(name, pairs[at + 1]);
        }
        return body;
    }
}
