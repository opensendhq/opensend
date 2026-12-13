package sh.opensend;

import java.lang.reflect.Array;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

final class Json {
    private static final DateTimeFormatter MOMENT =
        DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.ROOT).withZone(ZoneOffset.UTC);
    private static final char[] HEX = "0123456789abcdef".toCharArray();
    private static final int DEPTH_MAX = 512;
    private static final int PLAIN_DIGITS = 21;
    private static final int SMALL_POWER = -6;
    private static final int SHORTEST_DIGITS = 17;
    private static final int CONTROL_END = 0x20;
    private static final int UNICODE_DIGITS = 4;
    private static final int HEX_RADIX = 16;
    private static final String NOT_JSON = "This is not JSON.";

    private Json() {
    }

    static String write(Object value) {
        StringBuilder out = new StringBuilder();
        written(out, value, 0);
        return out.toString();
    }

    static Object parse(String text) {
        Reader reader = new Reader(text);
        Object value = reader.value(0);
        reader.blank();
        if (reader.at != text.length()) {
            throw new IllegalArgumentException(NOT_JSON);
        }
        return value;
    }

    static String moment(Instant time) {
        return MOMENT.format(time);
    }

    static Instant instantOf(Object value) {
        if (value instanceof Instant instant) {
            return instant;
        }
        if (value instanceof OffsetDateTime time) {
            return time.toInstant();
        }
        if (value instanceof ZonedDateTime time) {
            return time.toInstant();
        }
        if (value instanceof Date date) {
            return Instant.ofEpochMilli(date.getTime());
        }
        return null;
    }

    static boolean whole(Object value) {
        return value instanceof Integer
            || value instanceof Long
            || value instanceof Short
            || value instanceof Byte
            || value instanceof BigInteger
            || value instanceof AtomicInteger
            || value instanceof AtomicLong;
    }

    static String numberText(double value) {
        if (Double.isNaN(value)) {
            return "NaN";
        }
        if (Double.isInfinite(value)) {
            return value > 0 ? "Infinity" : "-Infinity";
        }
        if (value == 0) {
            return "0";
        }
        double size = Math.abs(value);
        String shortest = String.format(Locale.ROOT, "%." + (SHORTEST_DIGITS - 1) + "e", size);
        for (int digits = 1; digits < SHORTEST_DIGITS; digits++) {
            String tried = String.format(Locale.ROOT, "%." + (digits - 1) + "e", size);
            if (Double.parseDouble(tried) == size) {
                shortest = tried;
                break;
            }
        }
        int mark = shortest.indexOf('e');
        String digits = shortest.substring(0, mark).replace(".", "").replaceAll("0+$", "");
        int power = Integer.parseInt(shortest.substring(mark + 1)) + 1;
        return (value < 0 ? "-" : "") + positioned(digits, power);
    }

    private static String positioned(String digits, int power) {
        int size = digits.length();
        if (size <= power && power <= PLAIN_DIGITS) {
            return digits + "0".repeat(power - size);
        }
        if (power > 0 && power <= PLAIN_DIGITS) {
            return digits.substring(0, power) + "." + digits.substring(power);
        }
        if (power > SMALL_POWER && power <= 0) {
            return "0." + "0".repeat(-power) + digits;
        }
        String head = size == 1 ? digits : digits.charAt(0) + "." + digits.substring(1);
        return head + "e" + (power > 0 ? "+" : "-") + Math.abs(power - 1);
    }

    private static void written(StringBuilder out, Object value, int depth) {
        if (depth > DEPTH_MAX) {
            throw new IllegalArgumentException("The input is nested too deep to send.");
        }
        Instant instant = instantOf(value);
        if (value == null) {
            out.append("null");
        } else if (value instanceof CharSequence text) {
            quoted(out, text);
        } else if (value instanceof Boolean) {
            out.append(value);
        } else if (value instanceof Number number) {
            out.append(numeric(number));
        } else if (instant != null) {
            quoted(out, moment(instant));
        } else if (value instanceof Map<?, ?> map) {
            object(out, map, depth);
        } else if (value instanceof Iterable<?> items) {
            array(out, items, depth);
        } else if (value instanceof byte[] bytes) {
            quoted(out, Base64.getEncoder().encodeToString(bytes));
        } else if (value.getClass().isArray()) {
            array(out, listed(value), depth);
        } else if (value instanceof Optional<?> held) {
            written(out, held.orElse(null), depth);
        } else {
            quoted(out, String.valueOf(value));
        }
    }

    private static List<Object> listed(Object array) {
        int size = Array.getLength(array);
        List<Object> items = new ArrayList<>(size);
        for (int at = 0; at < size; at++) {
            items.add(Array.get(array, at));
        }
        return items;
    }

    private static String numeric(Number number) {
        if (whole(number)) {
            return number.toString();
        }
        if (number instanceof BigDecimal decimal) {
            return decimal.toString();
        }
        double value = number.doubleValue();
        return Double.isNaN(value) || Double.isInfinite(value) ? "null" : numberText(value);
    }

    private static void object(StringBuilder out, Map<?, ?> map, int depth) {
        out.append('{');
        boolean first = true;
        for (Map.Entry<?, ?> entry : map.entrySet()) {
            if (!first) {
                out.append(',');
            }
            first = false;
            quoted(out, String.valueOf(entry.getKey()));
            out.append(':');
            written(out, entry.getValue(), depth + 1);
        }
        out.append('}');
    }

    private static void array(StringBuilder out, Iterable<?> items, int depth) {
        out.append('[');
        boolean first = true;
        for (Object item : items) {
            if (!first) {
                out.append(',');
            }
            first = false;
            written(out, item, depth + 1);
        }
        out.append(']');
    }

    private static void quoted(StringBuilder out, CharSequence text) {
        out.append('"');
        for (int at = 0; at < text.length(); at++) {
            char letter = text.charAt(at);
            boolean paired = Character.isHighSurrogate(letter)
                && at + 1 < text.length()
                && Character.isLowSurrogate(text.charAt(at + 1));
            if (paired) {
                out.append(letter).append(text.charAt(at + 1));
                at++;
            } else if (letter == '"' || letter == '\\') {
                out.append('\\').append(letter);
            } else if (letter == '\n') {
                out.append("\\n");
            } else if (letter == '\r') {
                out.append("\\r");
            } else if (letter == '\t') {
                out.append("\\t");
            } else if (letter == '\b') {
                out.append("\\b");
            } else if (letter == '\f') {
                out.append("\\f");
            } else if (letter < CONTROL_END || Character.isSurrogate(letter)) {
                out.append("\\u");
                for (int shift = (UNICODE_DIGITS - 1) * UNICODE_DIGITS; shift >= 0; shift -= UNICODE_DIGITS) {
                    out.append(HEX[(letter >> shift) & (HEX_RADIX - 1)]);
                }
            } else {
                out.append(letter);
            }
        }
        out.append('"');
    }

    private static final class Reader {
        private final String text;
        private int at;

        private Reader(String text) {
            this.text = text;
        }

        private void blank() {
            while (at < text.length()) {
                char letter = text.charAt(at);
                if (letter != ' ' && letter != '\n' && letter != '\r' && letter != '\t') {
                    return;
                }
                at++;
            }
        }

        private char next() {
            if (at >= text.length()) {
                throw new IllegalArgumentException(NOT_JSON);
            }
            return text.charAt(at);
        }

        private void word(String word) {
            if (!text.startsWith(word, at)) {
                throw new IllegalArgumentException(NOT_JSON);
            }
            at += word.length();
        }

        private Object value(int depth) {
            if (depth > DEPTH_MAX) {
                throw new IllegalArgumentException(NOT_JSON);
            }
            blank();
            char letter = next();
            if (letter == '{') {
                return object(depth);
            }
            if (letter == '[') {
                return array(depth);
            }
            if (letter == '"') {
                return string();
            }
            if (letter == 't') {
                word("true");
                return Boolean.TRUE;
            }
            if (letter == 'f') {
                word("false");
                return Boolean.FALSE;
            }
            if (letter == 'n') {
                word("null");
                return null;
            }
            return number();
        }

        private Map<String, Object> object(int depth) {
            Map<String, Object> map = new LinkedHashMap<>();
            at++;
            blank();
            if (next() == '}') {
                at++;
                return map;
            }
            while (true) {
                blank();
                if (next() != '"') {
                    throw new IllegalArgumentException(NOT_JSON);
                }
                String name = string();
                blank();
                if (next() != ':') {
                    throw new IllegalArgumentException(NOT_JSON);
                }
                at++;
                map.put(name, value(depth + 1));
                blank();
                char letter = next();
                at++;
                if (letter == '}') {
                    return map;
                }
                if (letter != ',') {
                    throw new IllegalArgumentException(NOT_JSON);
                }
            }
        }

        private List<Object> array(int depth) {
            List<Object> items = new ArrayList<>();
            at++;
            blank();
            if (next() == ']') {
                at++;
                return items;
            }
            while (true) {
                items.add(value(depth + 1));
                blank();
                char letter = next();
                at++;
                if (letter == ']') {
                    return items;
                }
                if (letter != ',') {
                    throw new IllegalArgumentException(NOT_JSON);
                }
            }
        }

        private String string() {
            StringBuilder out = new StringBuilder();
            at++;
            while (true) {
                char letter = next();
                at++;
                if (letter == '"') {
                    return out.toString();
                }
                if (letter < CONTROL_END) {
                    throw new IllegalArgumentException(NOT_JSON);
                }
                if (letter != '\\') {
                    out.append(letter);
                    continue;
                }
                char mark = next();
                at++;
                switch (mark) {
                    case '"', '\\', '/' -> out.append(mark);
                    case 'n' -> out.append('\n');
                    case 'r' -> out.append('\r');
                    case 't' -> out.append('\t');
                    case 'b' -> out.append('\b');
                    case 'f' -> out.append('\f');
                    case 'u' -> out.append(unicode());
                    default -> throw new IllegalArgumentException(NOT_JSON);
                }
            }
        }

        private char unicode() {
            if (at + UNICODE_DIGITS > text.length()) {
                throw new IllegalArgumentException(NOT_JSON);
            }
            String digits = text.substring(at, at + UNICODE_DIGITS);
            for (int place = 0; place < UNICODE_DIGITS; place++) {
                if (Character.digit(digits.charAt(place), HEX_RADIX) < 0) {
                    throw new IllegalArgumentException(NOT_JSON);
                }
            }
            at += UNICODE_DIGITS;
            return (char) Integer.parseInt(digits, HEX_RADIX);
        }

        private Object number() {
            int start = at;
            boolean fraction = false;
            if (at < text.length() && text.charAt(at) == '-') {
                at++;
            }
            int digits = at;
            while (at < text.length()) {
                char letter = text.charAt(at);
                if (letter == '.' || letter == 'e' || letter == 'E' || letter == '+' || letter == '-') {
                    fraction = true;
                } else if (letter < '0' || letter > '9') {
                    break;
                }
                at++;
            }
            String written = text.substring(start, at);
            boolean padded = at - digits > 1 && text.charAt(digits) == '0' && !fraction;
            if (at == digits || padded) {
                throw new IllegalArgumentException(NOT_JSON);
            }
            try {
                if (!fraction) {
                    BigInteger whole = new BigInteger(written);
                    return whole.bitLength() < Long.SIZE ? (Object) whole.longValueExact() : (Object) whole;
                }
                return new BigDecimal(written).doubleValue();
            } catch (NumberFormatException | ArithmeticException error) {
                throw new IllegalArgumentException(NOT_JSON, error);
            }
        }
    }
}
