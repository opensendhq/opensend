package sh.opensend;

import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class Webhook {
    public static final String SIGNATURE_HEADER = Constants.SIGNATURE_HEADER;

    private static final String SIGNATURE_TIME = "t";
    private static final String SIGNATURE_VERSION = "v1";
    private static final String SIGNATURE_PART = ",";
    private static final String SIGNATURE_PAIR = "=";
    private static final String SIGNATURE_DIGEST = "HmacSHA256";
    private static final Pattern SIGNATURE_SECONDS = Pattern.compile("[0-9]+(\\.[0-9]+)?");
    private static final String EVENT_ID = "id";
    private static final String EVENT_TYPE = "type";
    private static final double MS_PER_SECOND = 1000;
    private static final String INVALID_TOLERANCE =
        "Give the tolerance as a duration of 0 or more, and the clock as a moment.";

    private Webhook() {
    }

    public static Map<String, Object> verify(String payload, String signature, String secret) {
        return verify(payload, signature, secret, Duration.ofSeconds(Constants.TOLERANCE_SECONDS), Instant.now());
    }

    public static Map<String, Object> verify(String payload, String signature, String secret, Duration tolerance) {
        return verify(payload, signature, secret, tolerance, Instant.now());
    }

    public static Map<String, Object> verify(
        String payload,
        String signature,
        String secret,
        Duration tolerance,
        Instant now
    ) {
        if (tolerance == null || tolerance.isNegative() || now == null) {
            throw new OpenSendException(INVALID_TOLERANCE, Constants.INVALID_OPTION_CODE);
        }

        String seconds = null;
        List<String> given = new ArrayList<>();
        for (String part : (signature == null ? "" : signature).split(SIGNATURE_PART, -1)) {
            String[] pair = part.trim().split(SIGNATURE_PAIR, -1);
            String value = pair.length > 1 ? pair[1] : "";
            if (pair[0].equals(SIGNATURE_TIME) && seconds == null) {
                seconds = value;
            }
            if (pair[0].equals(SIGNATURE_VERSION) && !value.isEmpty()) {
                given.add(value);
            }
        }
        Double at = secondsOf(seconds);
        if (at == null || given.isEmpty()) {
            throw refused(Constants.SIGNATURE_MISSING_MESSAGE);
        }
        double age = Math.abs(now.toEpochMilli() / MS_PER_SECOND - at);
        if (age > tolerance.toMillis() / MS_PER_SECOND) {
            throw refused(Constants.SIGNATURE_OLD_MESSAGE);
        }
        if (secret == null || secret.isEmpty()) {
            throw refused(Constants.NO_SECRET_MESSAGE);
        }

        String body = payload == null ? "" : payload;
        byte[] expected = HexFormat.of().formatHex(signed(secret, seconds + "." + body)).getBytes(StandardCharsets.UTF_8);
        boolean matched = false;
        for (String value : given) {
            matched = MessageDigest.isEqual(expected, value.getBytes(StandardCharsets.UTF_8)) || matched;
        }
        if (!matched) {
            throw refused(Constants.SIGNATURE_WRONG_MESSAGE);
        }

        Map<String, Object> event = eventOf(body);
        if (event == null) {
            throw refused(Constants.SIGNATURE_BODY_MESSAGE);
        }
        return event;
    }

    private static Double secondsOf(String seconds) {
        if (seconds == null || !SIGNATURE_SECONDS.matcher(seconds).matches()) {
            return null;
        }
        double at = Double.parseDouble(seconds);
        return Double.isInfinite(at) ? null : Double.valueOf(at);
    }

    private static byte[] signed(String secret, String text) {
        try {
            Mac mac = Mac.getInstance(SIGNATURE_DIGEST);
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), SIGNATURE_DIGEST));
            return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException | InvalidKeyException error) {
            throw new IllegalStateException(error);
        }
    }

    private static Map<String, Object> eventOf(String body) {
        try {
            Object parsed = Json.parse(body);
            if (!(parsed instanceof Map<?, ?> found)) {
                return null;
            }
            boolean known = found.get(EVENT_ID) instanceof String && found.get(EVENT_TYPE) instanceof String;
            if (!known) {
                return null;
            }
            @SuppressWarnings("unchecked")
            Map<String, Object> event = (Map<String, Object>) found;
            return event;
        } catch (IllegalArgumentException error) {
            return null;
        }
    }

    private static OpenSendException refused(String message) {
        return new OpenSendException(message, Constants.INVALID_SIGNATURE_CODE);
    }
}
