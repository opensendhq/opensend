package sh.opensend;

import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.regex.Pattern;

public final class E2e {
    private static final Duration WORLD_WAIT = Duration.ofSeconds(120);
    private static final long SNIPPET_WAIT_SECONDS = 120;
    private static final String EXAMPLES = "sh.opensend.e2e.Examples";

    private final Map<String, Object> plan;
    private final String base;
    private final String classes;
    private final HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
    private final List<String> failures = new ArrayList<>();
    private final Map<String, Object> counts = new LinkedHashMap<>();

    private E2e(Map<String, Object> plan, String base, String classes) {
        this.plan = plan;
        this.base = base;
        this.classes = classes;
        for (String name : List.of("methods", "examples", "snippets", "webhooks")) {
            counts.put(name, 0);
        }
    }

    public static void main(String[] args) throws Exception {
        String text = new String(System.in.readAllBytes(), StandardCharsets.UTF_8);
        E2e run = new E2e(object(Json.parse(text)), System.getenv("SDK_E2E_URL"), args[0]);
        run.methods();
        run.examples();
        run.snippets();
        run.webhooks();
        Map<String, Object> summary = new LinkedHashMap<>(run.counts);
        summary.put("failures", run.failures);
        System.out.println(Json.write(summary));
        System.exit(run.failures.isEmpty() ? 0 : 1);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> object(Object value) {
        return (Map<String, Object>) value;
    }

    @SuppressWarnings("unchecked")
    private static List<Object> list(Object value) {
        return (List<Object>) value;
    }

    private void counted(String name) {
        counts.put(name, (Integer) counts.get(name) + 1);
    }

    private String world(String method) throws IOException, InterruptedException {
        Map<String, Object> ask = new LinkedHashMap<>();
        ask.put("method", method);
        HttpRequest request = HttpRequest.newBuilder(URI.create(base + plan.get("control")))
            .timeout(WORLD_WAIT)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(Json.write(ask), StandardCharsets.UTF_8))
            .build();
        HttpResponse<String> answer = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        return (String) object(Json.parse(answer.body())).get("key");
    }

    private OpenSend client(String method) throws IOException, InterruptedException {
        return OpenSend.builder().apiKey(world(method)).baseUrl(base).build();
    }

    private static String difference(Object got, Object wanted, String path) {
        if (got instanceof Map<?, ?> had && wanted instanceof Map<?, ?> asked) {
            TreeSet<String> keys = new TreeSet<>();
            had.keySet().forEach(key -> keys.add(String.valueOf(key)));
            asked.keySet().forEach(key -> keys.add(String.valueOf(key)));
            for (String key : keys) {
                String place = path + "." + key;
                if (!had.containsKey(key)) {
                    return place + " is missing";
                }
                if (!asked.containsKey(key)) {
                    return place + " was not expected";
                }
                String found = difference(had.get(key), asked.get(key), place);
                if (!found.isEmpty()) {
                    return found;
                }
            }
            return "";
        }
        if (got instanceof List<?> had && wanted instanceof List<?> asked) {
            if (had.size() != asked.size()) {
                return path + " holds " + had.size() + " items, not " + asked.size();
            }
            for (int at = 0; at < had.size(); at++) {
                String found = difference(had.get(at), asked.get(at), path + "[" + at + "]");
                if (!found.isEmpty()) {
                    return found;
                }
            }
            return "";
        }
        boolean numbers = got instanceof Number && wanted instanceof Number;
        boolean alike = numbers
            ? ((Number) got).doubleValue() == ((Number) wanted).doubleValue()
            : java.util.Objects.equals(got, wanted);
        if (alike) {
            return "";
        }
        return (path.isEmpty() ? "the answer" : path) + " is " + Json.write(got) + ", not " + Json.write(wanted);
    }

    private void checked(String name, Object answer, Object wanted) {
        String found = difference(answer, wanted, "");
        if (!found.isEmpty()) {
            failures.add(name + ": " + found);
        }
    }

    private static boolean offers(Class<?> type, String call, Class<?>... takes) {
        try {
            type.getMethod(call, takes);
            return true;
        } catch (NoSuchMethodException error) {
            return false;
        }
    }

    private static Object called(Object resource, Map<String, Object> method) throws Exception {
        Class<?> type = resource.getClass();
        String call = (String) method.get("call");
        Map<String, Object> sample = new LinkedHashMap<>(object(method.get("sample")));
        if (Boolean.TRUE.equals(method.get("idOnly"))) {
            return type.getMethod(call, String.class).invoke(resource, sample.get("id"));
        }
        if (Boolean.TRUE.equals(method.get("idFirst"))) {
            Object id = sample.remove("id");
            if (sample.isEmpty() && offers(type, call, String.class)) {
                return type.getMethod(call, String.class).invoke(resource, id);
            }
            return type.getMethod(call, String.class, Map.class).invoke(resource, id, sample);
        }
        if (sample.isEmpty() && offers(type, call)) {
            return type.getMethod(call).invoke(resource);
        }
        return type.getMethod(call, Map.class).invoke(resource, sample);
    }

    private static String told(Throwable error) {
        Throwable cause = error instanceof InvocationTargetException && error.getCause() != null ? error.getCause() : error;
        return cause.getClass().getName() + ": " + cause.getMessage();
    }

    private void methods() {
        for (Object entry : list(plan.get("methods"))) {
            Map<String, Object> method = object(entry);
            String name = (String) method.get("name");
            try {
                OpenSend client = client(name);
                Method group = OpenSend.class.getMethod((String) method.get("namespace"));
                checked(name, called(group.invoke(client), method), method.get("expected"));
                counted("methods");
            } catch (Exception error) {
                failures.add(name + ": " + told(error));
            }
        }
    }

    private void examples() throws Exception {
        @SuppressWarnings("unchecked")
        Map<String, Function<OpenSend, Object>> all =
            (Map<String, Function<OpenSend, Object>>) Class.forName(EXAMPLES).getField("ALL").get(null);
        for (Object entry : list(plan.get("methods"))) {
            Map<String, Object> method = object(entry);
            String name = (String) method.get("name");
            if (method.get("example") == null) {
                continue;
            }
            try {
                Function<OpenSend, Object> example = all.get(name);
                if (example == null) {
                    failures.add("the example of " + name + " was not compiled");
                    continue;
                }
                checked("the example of " + name, example.apply(client(name)), method.get("expected"));
                counted("examples");
            } catch (Exception error) {
                failures.add("the example of " + name + ": " + told(error));
            }
        }
    }

    private void snippets() {
        Map<String, Object> delivery = object(plan.get("delivery"));
        String java = ProcessHandle.current().info().command().orElse("java");
        for (Object entry : list(plan.get("snippets"))) {
            Map<String, Object> snippet = object(entry);
            String name = (String) snippet.get("name");
            try {
                ProcessBuilder builder = new ProcessBuilder(java, "-cp", classes, (String) snippet.get("main"));
                builder.environment().put(Constants.KEY_ENV, world(null));
                builder.environment().put(Constants.URL_ENV, base);
                builder.environment().put("WEBHOOK_SECRET", (String) delivery.get("secret"));
                builder.environment().put("DELIVERY_BODY", (String) delivery.get("body"));
                builder.environment().put("DELIVERY_SIGNATURE", (String) delivery.get("fresh"));
                builder.redirectErrorStream(false);
                Process process = builder.start();
                String printed = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
                String problems = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
                if (!process.waitFor(SNIPPET_WAIT_SECONDS, TimeUnit.SECONDS) || process.exitValue() != 0) {
                    failures.add(name + ": " + problems.strip());
                    continue;
                }
                List<String> lines = printed.isBlank() ? List.of() : List.of(printed.stripTrailing().split("\n"));
                List<Object> wanted = list(snippet.get("lines"));
                boolean alike = lines.size() == wanted.size();
                for (int at = 0; alike && at < wanted.size(); at++) {
                    alike = Pattern.compile("^(?:" + wanted.get(at) + ")$").matcher(lines.get(at)).matches();
                }
                if (!alike) {
                    failures.add(name + " printed " + Json.write(lines) + ", not lines like " + Json.write(wanted));
                }
                counted("snippets");
            } catch (Exception error) {
                failures.add(name + ": " + told(error));
            }
        }
    }

    private void webhooks() {
        Map<String, Object> delivery = object(plan.get("delivery"));
        String body = (String) delivery.get("body");
        String secret = (String) delivery.get("secret");
        String fresh = (String) delivery.get("fresh");
        String printed = (String) delivery.get("printed");
        Object event = object(Json.parse(body)).get("id");
        Duration usual = Duration.ofSeconds(Constants.TOLERANCE_SECONDS);
        Instant printedAt = Instant.ofEpochSecond(((Number) delivery.get("printedAt")).longValue());
        for (String signature : List.of(printed, fresh)) {
            try {
                Map<String, Object> verified = signature.equals(printed)
                    ? Webhook.verify(body, signature, secret, usual, printedAt)
                    : Webhook.verify(body, signature, secret);
                if (!java.util.Objects.equals(verified.get("id"), event)) {
                    failures.add("the delivery " + signature + " gave the event " + verified.get("id"));
                }
                counted("webhooks");
            } catch (RuntimeException error) {
                failures.add("the delivery " + signature + ": " + told(error));
            }
        }
        try {
            Webhook.verify(body + " ", fresh, secret);
            failures.add("a changed delivery was taken");
        } catch (OpenSendException error) {
            if (!error.code().equals(Constants.INVALID_SIGNATURE_CODE)) {
                failures.add("a changed delivery was refused with " + error.code());
            }
        }
        if (!Webhook.SIGNATURE_HEADER.equals(Webhook.SIGNATURE_HEADER.toLowerCase(java.util.Locale.ROOT))) {
            failures.add("the signature header " + Webhook.SIGNATURE_HEADER + " is not lower case");
        }
    }
}
