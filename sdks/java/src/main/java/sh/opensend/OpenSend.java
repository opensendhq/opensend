package sh.opensend;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.function.Function;
import java.util.function.UnaryOperator;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class OpenSend extends ClientResources {
    public static final String VERSION = Constants.VERSION;

    private static final Pattern KEY_PATTERN = Pattern.compile("[\\x21-\\x7e]+");
    private static final Pattern PATH_PARAM = Pattern.compile(":([A-Za-z][A-Za-z0-9]*)");
    private static final Pattern UNSAFE = Pattern.compile("[\\x00-\\x20\\x7f]");
    private static final Pattern TRAILING_SLASHES = Pattern.compile("/+$");
    private static final Pattern HOST_BRACKETS = Pattern.compile("^\\[|\\]$");
    private static final Pattern SECONDS = Pattern.compile("[0-9]+");
    private static final Set<String> LOOPBACK = Set.of("localhost", "127.0.0.1", "::1");
    private static final Set<String> BODY_VERBS = Set.of("POST", "PATCH", "PUT");
    private static final Set<Integer> REDIRECTS = Set.of(301, 302, 303, 307, 308);
    private static final Set<String> DOT_SEGMENTS = Set.of(".", "..");
    private static final Map<String, String> SEGMENT_KEPT =
        Map.of("+", "%20", "%21", "!", "%27", "'", "%28", "(", "%29", ")", "%7E", "~");
    private static final String HTTPS = "https";
    private static final String HTTP = "http";
    private static final String JSON_TYPE = "application/json";
    private static final String ID = "id";
    private static final String IDEMPOTENCY_FIELD = "idempotencyKey";
    private static final long MS_PER_SECOND = 1000;
    private static final String ERROR = "error";
    private static final String ERROR_MESSAGE = "message";
    private static final String ERROR_CODE = "code";
    private static final String ERROR_TYPE = "type";
    private static final String ERROR_REQUEST_ID = "requestId";
    private static final long TIMEOUT_MAX_MS = 2147483647L;
    private static final int PORT_MAX = 65535;
    private static final int SUCCESS_FROM = 200;
    private static final int SUCCESS_TO = 299;
    private static final String MISSING_KEY =
        "Give an API key: new OpenSend(key), or set " + Constants.KEY_ENV + ".";
    private static final String INVALID_TIMEOUT =
        "Give the timeout as a duration above 0 and up to 2147483.647 seconds.";
    private static final String INVALID_RETRIES =
        "Give maxRetries as a whole number from 0 to " + Constants.RETRIES_MAX + ".";
    private static final String REDIRECTED =
        "The API answered with a redirect, which the client does not follow, so the key never goes to another address. Check baseUrl or "
            + Constants.URL_ENV
            + ".";

    private final String apiKey;
    private final String baseUrl;
    private final Duration timeout;
    private final int maxRetries;
    private final HttpClient http;

    public OpenSend() {
        this(builder());
    }

    public OpenSend(String apiKey) {
        this(builder().apiKey(apiKey));
    }

    private OpenSend(Builder builder) {
        String key = trimmed(builder.apiKey != null ? builder.apiKey : builder.environment.apply(Constants.KEY_ENV));
        if (key.isEmpty()) {
            throw new OpenSendException(MISSING_KEY, Constants.MISSING_KEY_CODE);
        }
        if (!KEY_PATTERN.matcher(key).matches()) {
            throw invalid(Constants.INVALID_KEY_MESSAGE);
        }
        String given = trimmed(builder.baseUrl != null ? builder.baseUrl : builder.environment.apply(Constants.URL_ENV));
        this.baseUrl = address(TRAILING_SLASHES.matcher(given).replaceFirst(""));
        this.timeout = waitOf(builder.timeout);
        this.maxRetries = retriesOf(builder.maxRetries);
        this.apiKey = key;
        this.http = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .followRedirects(HttpClient.Redirect.NEVER)
            .connectTimeout(this.timeout)
            .build();
        bind(this::transmit);
    }

    public static Builder builder() {
        return new Builder();
    }

    public String baseUrl() {
        return baseUrl;
    }

    public Duration timeout() {
        return timeout;
    }

    public int maxRetries() {
        return maxRetries;
    }

    public static Iterable<Map<String, Object>> each(Function<Map<String, Object>, Map<String, Object>> call) {
        return each(call, Map.of());
    }

    public static Iterable<Map<String, Object>> each(
        Function<Map<String, Object>, Map<String, Object>> call,
        Map<String, Object> input
    ) {
        Map<String, Object> given = new LinkedHashMap<>();
        if (input != null) {
            given.putAll(input);
        }
        return () -> new Paging(call, given);
    }

    @Override
    public String toString() {
        return Constants.NAME + "[baseUrl=" + baseUrl + ", timeout=" + timeout + "]";
    }

    private static String trimmed(String text) {
        return text == null ? "" : text.trim();
    }

    private static OpenSendException invalid(String message) {
        return new OpenSendException(message, Constants.INVALID_OPTION_CODE);
    }

    private static String address(String given) {
        if (given.isEmpty()) {
            return Constants.DEFAULT_URL;
        }
        if (UNSAFE.matcher(given).find()) {
            throw invalid(Constants.INVALID_ADDRESS_MESSAGE);
        }
        URI parsed;
        try {
            parsed = new URI(given);
        } catch (URISyntaxException error) {
            throw invalid(Constants.INVALID_ADDRESS_MESSAGE);
        }
        String scheme = parsed.getScheme() == null ? "" : parsed.getScheme().toLowerCase(Locale.ROOT);
        String host = parsed.getHost() == null ? "" : HOST_BRACKETS.matcher(parsed.getHost()).replaceAll("");
        int port = parsed.getPort();
        boolean secure = scheme.equals(HTTPS)
            || (scheme.equals(HTTP) && LOOPBACK.contains(host.toLowerCase(Locale.ROOT)));
        if (!secure || host.isEmpty() || port == 0 || port > PORT_MAX) {
            throw invalid(Constants.INVALID_ADDRESS_MESSAGE);
        }
        return given;
    }

    private static Duration waitOf(Duration given) {
        if (given == null) {
            return Duration.ofSeconds(Constants.TIMEOUT_SECONDS);
        }
        boolean valid = !given.isNegative() && !given.isZero() && given.compareTo(Duration.ofMillis(TIMEOUT_MAX_MS)) <= 0;
        if (!valid) {
            throw invalid(INVALID_TIMEOUT);
        }
        return given;
    }

    private static int retriesOf(Integer given) {
        if (given == null) {
            return 0;
        }
        if (given < 0 || given > Constants.RETRIES_MAX) {
            throw invalid(INVALID_RETRIES);
        }
        return given;
    }

    private static boolean keyedOf(Map<String, Object> input) {
        return input != null && input.get(IDEMPOTENCY_FIELD) instanceof String key && !key.isEmpty();
    }

    private static boolean retryable(OpenSendException error, String verb, boolean keyed) {
        Integer status = error.status();
        if (Constants.ABORTED_CODE.equals(error.code())) {
            return false;
        }
        if (status != null && status == Constants.RATE_LIMITED) {
            return true;
        }
        if (!Constants.SAFE_VERBS.contains(verb) && !keyed) {
            return false;
        }
        if (status == null) {
            return Constants.NETWORK_CODE.equals(error.code()) || Constants.TIMEOUT_CODE.equals(error.code());
        }
        return Constants.RETRY_STATUSES.contains(status);
    }

    private static long waitOf(OpenSendException error, int attempt) {
        if (error.retryAfter() != null) {
            return Math.min(error.retryAfter() * MS_PER_SECOND, Constants.RETRY_WAIT_MAX_MS);
        }
        long grown = Math.min(Constants.RETRY_BASE_MS << Math.min(attempt, Constants.RETRIES_MAX), Constants.RETRY_WAIT_MAX_MS);
        return grown / 2 + (long) (ThreadLocalRandom.current().nextDouble() * (grown / 2));
    }

    private static void pause(long milliseconds) {
        try {
            Thread.sleep(milliseconds);
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            throw failed(Constants.ABORTED_MESSAGE, Constants.ABORTED_CODE, error);
        }
    }

    private static Integer retryAfterOf(HttpResponse<String> response) {
        String given = response.headers().firstValue(Constants.RETRY_AFTER_HEADER).orElse("").trim();
        if (SECONDS.matcher(given).matches()) {
            try {
                return Integer.valueOf(given);
            } catch (NumberFormatException error) {
                return Integer.MAX_VALUE;
            }
        }
        try {
            ZonedDateTime at = ZonedDateTime.parse(given, DateTimeFormatter.RFC_1123_DATE_TIME);
            long milliseconds = Duration.between(Instant.now(), at.toInstant()).toMillis();
            return (int) Math.max(0, Math.min(Integer.MAX_VALUE, Math.floorDiv(milliseconds + MS_PER_SECOND - 1, MS_PER_SECOND)));
        } catch (DateTimeParseException error) {
            return null;
        }
    }

    private Map<String, Object> transmit(
        String name,
        String verb,
        String path,
        String id,
        Map<String, Object> input,
        String idempotencyKey
    ) {
        Paging.listed(name);
        Map<String, Object> values = new LinkedHashMap<>();
        if (input != null) {
            values.putAll(input);
        }
        if (id != null) {
            values.put(ID, id);
        }
        String target = filled(name, path, values);
        String body = BODY_VERBS.contains(verb) ? Json.write(values) : null;
        URI address = URI.create(baseUrl + target + (body == null ? query(values) : ""));
        HttpRequest.Builder request = HttpRequest.newBuilder(address)
            .timeout(timeout)
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", JSON_TYPE)
            .header("User-Agent", Constants.AGENT);
        if (body == null) {
            request.method(verb, HttpRequest.BodyPublishers.noBody());
        } else {
            request.method(verb, HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8));
            request.header("Content-Type", JSON_TYPE);
        }
        if (idempotencyKey != null && !idempotencyKey.isEmpty()) {
            request.header(Constants.IDEMPOTENCY_HEADER, idempotencyKey);
        }
        HttpRequest built = request.build();
        boolean keyed = (idempotencyKey != null && !idempotencyKey.isEmpty()) || keyedOf(input);
        for (int attempt = 0; ; attempt++) {
            try {
                return answered(exchanged(built));
            } catch (OpenSendException error) {
                if (attempt >= maxRetries || !retryable(error, verb, keyed)) {
                    throw error;
                }
                pause(waitOf(error, attempt));
            }
        }
    }

    private static String filled(String name, String path, Map<String, Object> values) {
        Matcher found = PATH_PARAM.matcher(path);
        StringBuilder target = new StringBuilder();
        while (found.find()) {
            found.appendReplacement(target, Matcher.quoteReplacement(segment(name, found.group(1), values)));
        }
        found.appendTail(target);
        return target.toString();
    }

    private static String segment(String name, String param, Map<String, Object> values) {
        Object value = values.get(param);
        if (value == null || "".equals(value)) {
            throw new OpenSendException(name + " needs " + param + ".", Constants.MISSING_PARAMETER_CODE);
        }
        String text = textOf(value);
        if (DOT_SEGMENTS.contains(text)) {
            throw new OpenSendException(
                name + " cannot take . or .. as " + param + ".",
                Constants.MISSING_PARAMETER_CODE
            );
        }
        values.remove(param);
        String encoded = formText(text);
        for (Map.Entry<String, String> kept : SEGMENT_KEPT.entrySet()) {
            encoded = encoded.replace(kept.getKey(), kept.getValue());
        }
        return encoded;
    }

    private static String query(Map<String, Object> values) {
        List<String> pairs = new ArrayList<>();
        for (Map.Entry<String, Object> entry : values.entrySet()) {
            Object value = entry.getValue();
            if (value == null) {
                continue;
            }
            for (Object item : itemsOf(value)) {
                pairs.add(formText(entry.getKey()) + "=" + formText(textOf(item)));
            }
        }
        return pairs.isEmpty() ? "" : "?" + String.join("&", pairs);
    }

    private static Iterable<?> itemsOf(Object value) {
        if (value instanceof Iterable<?> items) {
            return items;
        }
        if (value instanceof Object[] items) {
            return List.of(items);
        }
        return List.of(value);
    }

    private static String formText(String text) {
        return URLEncoder.encode(text, StandardCharsets.UTF_8);
    }

    private static String textOf(Object value) {
        Instant instant = Json.instantOf(value);
        if (value instanceof CharSequence text) {
            return text.toString();
        }
        if (value == null) {
            return "null";
        }
        if (value instanceof Boolean || Json.whole(value)) {
            return value.toString();
        }
        if (value instanceof Double || value instanceof Float) {
            return Json.numberText(((Number) value).doubleValue());
        }
        if (instant != null) {
            return Json.moment(instant);
        }
        return Json.write(value);
    }

    private HttpResponse<String> exchanged(HttpRequest request) {
        CompletableFuture<HttpResponse<String>> pending =
            http.sendAsync(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        try {
            return pending.get(timeout.toMillis(), TimeUnit.MILLISECONDS);
        } catch (TimeoutException error) {
            pending.cancel(true);
            throw failed(Constants.TIMEOUT_MESSAGE, Constants.TIMEOUT_CODE, error);
        } catch (InterruptedException error) {
            pending.cancel(true);
            Thread.currentThread().interrupt();
            throw failed(Constants.ABORTED_MESSAGE, Constants.ABORTED_CODE, error);
        } catch (ExecutionException error) {
            Throwable cause = error.getCause() == null ? error : error.getCause();
            if (cause instanceof HttpTimeoutException) {
                throw failed(Constants.TIMEOUT_MESSAGE, Constants.TIMEOUT_CODE, cause);
            }
            if (cause instanceof IOException) {
                throw failed(Constants.NETWORK_MESSAGE, Constants.NETWORK_CODE, cause);
            }
            throw failed(Constants.UNEXPECTED_MESSAGE, Constants.UNEXPECTED_CODE, cause);
        }
    }

    private static OpenSendException failed(String message, String code, Throwable cause) {
        return new OpenSendException(message, code, null, null, null, cause);
    }

    private static Map<String, Object> answered(HttpResponse<String> response) {
        int status = response.statusCode();
        String requestId = response.headers().firstValue(Constants.REQUEST_ID_HEADER).orElse(null);
        String text = response.body() == null ? "" : response.body();
        if (REDIRECTS.contains(status)) {
            throw new OpenSendException(REDIRECTED, Constants.UNEXPECTED_CODE, status, null, requestId, null);
        }
        if (status < SUCCESS_FROM || status > SUCCESS_TO) {
            throw refusal(text, status, requestId, retryAfterOf(response));
        }
        Map<String, Object> answer;
        try {
            answer = objectOf(Json.parse(text));
        } catch (IllegalArgumentException error) {
            throw unexpected(status, requestId, error);
        }
        if (answer == null) {
            throw unexpected(status, requestId, null);
        }
        return answer;
    }

    private static OpenSendException unexpected(int status, String requestId, Throwable cause) {
        return new OpenSendException(
            Constants.UNEXPECTED_MESSAGE,
            Constants.UNEXPECTED_CODE,
            status,
            null,
            requestId,
            cause
        );
    }

    private static Map<String, Object> objectOf(Object value) {
        if (!(value instanceof Map<?, ?>)) {
            return null;
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> object = (Map<String, Object>) value;
        return object;
    }

    private static OpenSendException refusal(String text, int status, String requestId, Integer retryAfter) {
        Map<String, Object> detail = null;
        try {
            Map<String, Object> parsed = objectOf(Json.parse(text));
            detail = parsed == null ? null : objectOf(parsed.get(ERROR));
        } catch (IllegalArgumentException error) {
            detail = null;
        }
        Map<String, Object> held = detail == null ? Map.of() : detail;
        String message = textual(held.get(ERROR_MESSAGE));
        String code = textual(held.get(ERROR_CODE));
        String given = textual(held.get(ERROR_REQUEST_ID));
        return new OpenSendException(
            message == null ? Constants.UNEXPECTED_MESSAGE : message,
            code == null ? Constants.UNEXPECTED_CODE : code,
            status,
            textual(held.get(ERROR_TYPE)),
            given == null ? requestId : given,
            retryAfter,
            null
        );
    }

    private static String textual(Object value) {
        return value instanceof String text && !text.isEmpty() ? text : null;
    }

    public static final class Builder {
        private String apiKey;
        private String baseUrl;
        private Duration timeout;
        private Integer maxRetries;
        private UnaryOperator<String> environment = System::getenv;

        private Builder() {
        }

        public Builder apiKey(String apiKey) {
            this.apiKey = apiKey;
            return this;
        }

        public Builder baseUrl(String baseUrl) {
            this.baseUrl = baseUrl;
            return this;
        }

        public Builder timeout(Duration timeout) {
            this.timeout = timeout;
            return this;
        }

        public Builder maxRetries(int maxRetries) {
            this.maxRetries = maxRetries;
            return this;
        }

        Builder environment(UnaryOperator<String> environment) {
            this.environment = environment;
            return this;
        }

        public OpenSend build() {
            return new OpenSend(this);
        }
    }
}
