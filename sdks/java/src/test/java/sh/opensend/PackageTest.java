package sh.opensend;

import static sh.opensend.Suite.holds;
import static sh.opensend.Suite.lacks;
import static sh.opensend.Suite.same;
import static sh.opensend.Suite.test;
import static sh.opensend.Suite.truthy;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

final class PackageTest {
    private PackageTest() {
    }

    private static String valueOf(String manifest, String tag) {
        Matcher found = Pattern.compile("<" + Pattern.quote(tag) + ">([^<]*)</" + Pattern.quote(tag) + ">").matcher(manifest);
        return found.find() ? found.group(1) : "";
    }

    private static List<Method> groupsOf() {
        List<Method> groups = new ArrayList<>();
        for (Method method : ClientResources.class.getDeclaredMethods()) {
            if (Modifier.isPublic(method.getModifiers()) && ResourceGroup.class.isAssignableFrom(method.getReturnType())) {
                groups.add(method);
            }
        }
        return groups;
    }

    static void register(String root) {
        Path folder = Path.of(root);

        test("the manifest names the package, its Java and nothing else to install", () -> {
            String manifest = Files.readString(folder.resolve("pom.xml"), StandardCharsets.UTF_8);
            same("sh.opensend", valueOf(manifest, "groupId"));
            same("opensend", valueOf(manifest, "artifactId"));
            same(Constants.VERSION, valueOf(manifest, "version"));
            same("17", valueOf(manifest, "maven.compiler.release"));
            same("MIT License", valueOf(manifest.substring(manifest.indexOf("<licenses>")), "name"));
            lacks("<dependencies>", manifest);
            lacks("<dependency>", manifest);
            truthy(Constants.VERSION.matches("\\d+\\.\\d+\\.\\d+"), "the version is not three numbers");
            same(Constants.VERSION, OpenSend.VERSION);
            same("opensend-java/" + Constants.VERSION, Constants.AGENT);
        });

        test("runs on the Java it names", () -> {
            String manifest = Files.readString(folder.resolve("pom.xml"), StandardCharsets.UTF_8);
            int floor = Integer.parseInt(valueOf(manifest, "maven.compiler.release"));
            truthy(Runtime.version().feature() >= floor, "this Java is older than the manifest allows");
        });

        test("holds what it names", () -> {
            for (Class<?> held : List.of(OpenSend.class, Body.class, OpenSendException.class, ResourceGroup.class, Sender.class, Webhook.class)) {
                truthy(Modifier.isPublic(held.getModifiers()), held.getName() + " is not public");
            }
            for (Class<?> kept : List.of(Constants.class, Json.class)) {
                truthy(!Modifier.isPublic(kept.getModifiers()), kept.getName() + " is public");
            }
            same("sh.opensend", OpenSend.class.getPackageName());
        });

        test("every group is a call of the client and every call a method of its group", () -> {
            OpenSend client = OpenSend.builder().apiKey("os_test_key").baseUrl("https://mail.example.com").build();
            List<Method> groups = groupsOf();
            truthy(groups.size() > 20, "the client holds " + groups.size() + " groups");
            int calls = 0;
            for (Method group : groups) {
                Object held = group.invoke(client);
                truthy(held instanceof ResourceGroup, group.getName() + " is not a group");
                same("sh.opensend.resources", held.getClass().getPackageName());
                truthy(Modifier.isFinal(held.getClass().getModifiers()), group.getName() + " can be extended");
                for (Method call : held.getClass().getDeclaredMethods()) {
                    if (Modifier.isPublic(call.getModifiers())) {
                        same(Map.class, call.getReturnType(), call.getName());
                        calls++;
                    }
                }
            }
            truthy(calls > 130, "the groups hold " + calls + " calls");
        });

        test("every file under the sources is one class named after it, with no comment", () -> {
            Path source = folder.resolve("src/main/java");
            List<Path> files;
            try (Stream<Path> found = Files.walk(source)) {
                files = found.filter(file -> file.toString().endsWith(".java")).toList();
            }
            truthy(files.size() > 30, "the sources hold " + files.size() + " files");
            for (Path file : files) {
                String relative = source.relativize(file).toString();
                String name = relative.substring(0, relative.length() - ".java".length()).replace('/', '.').replace('\\', '.');
                truthy(Class.forName(name) != null, relative + " does not declare " + name);
                String text = Files.readString(file, StandardCharsets.UTF_8);
                holds("package " + name.substring(0, name.lastIndexOf('.')) + ";", text);
                truthy(!text.contains("/*") && !text.contains("\n//") && !text.contains(" // "), relative + " holds a comment");
            }
        });
    }
}
