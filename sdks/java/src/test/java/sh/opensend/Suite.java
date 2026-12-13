package sh.opensend;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

final class Suite {
    private static final List<String> FAILURES = new ArrayList<>();
    private static int runs;
    private static int assertions;

    private Suite() {
    }

    @FunctionalInterface
    interface Check {
        void run() throws Exception;
    }

    static void test(String name, Check body) {
        runs++;
        int before = FAILURES.size();
        try {
            body.run();
        } catch (Throwable error) {
            FAILURES.add(name + ": " + error);
        }
        if (FAILURES.size() > before) {
            System.out.println("failed: " + name);
        }
    }

    static void same(Object wanted, Object got) {
        same(wanted, got, "");
    }

    static void same(Object wanted, Object got, String about) {
        assertions++;
        if (!Objects.equals(wanted, got)) {
            throw new AssertionError(about + " wanted " + wanted + ", got " + got);
        }
    }

    static void holds(String part, String text) {
        assertions++;
        if (text == null || !text.contains(part)) {
            throw new AssertionError("wanted " + part + " in " + text);
        }
    }

    static void lacks(String part, String text) {
        assertions++;
        if (text != null && text.contains(part)) {
            throw new AssertionError("found " + part + " in " + text);
        }
    }

    static void truthy(boolean held, String about) {
        assertions++;
        if (!held) {
            throw new AssertionError(about);
        }
    }

    static OpenSendException refused(Check body) {
        try {
            body.run();
        } catch (OpenSendException error) {
            return error;
        } catch (Exception error) {
            throw new AssertionError("wanted the SDK's own error, got " + error, error);
        }
        throw new AssertionError("wanted an error, and the call went through");
    }

    static String codeOf(Check body) {
        try {
            body.run();
        } catch (OpenSendException error) {
            return error.code();
        } catch (Exception error) {
            throw new AssertionError("wanted the SDK's own error, got " + error, error);
        }
        return "";
    }

    static int report() {
        for (String failure : FAILURES) {
            System.out.println(failure);
        }
        System.out.println(runs + " runs, " + assertions + " assertions, " + FAILURES.size() + " failures");
        return FAILURES.isEmpty() ? 0 : 1;
    }
}
