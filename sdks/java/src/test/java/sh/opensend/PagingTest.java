package sh.opensend;

import static sh.opensend.Suite.codeOf;
import static sh.opensend.Suite.same;
import static sh.opensend.Suite.test;
import static sh.opensend.Suite.truthy;
import static sh.opensend.TestServer.json;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

final class PagingTest {
    private PagingTest() {
    }

    private static TestServer.Reply page(List<String> ids, Object... more) {
        List<Object> data = new ArrayList<>();
        for (String id : ids) {
            data.add(Body.of("object", "contact", "id", id));
        }
        Map<String, Object> body = new LinkedHashMap<>(Body.of("object", "list", "data", data));
        body.putAll(Body.of(more));
        return json(body);
    }

    private static List<String> idsOf(Iterable<Map<String, Object>> items) {
        List<String> ids = new ArrayList<>();
        for (Map<String, Object> item : items) {
            ids.add((String) item.get("id"));
        }
        return ids;
    }

    private static List<String> pathsOf(TestServer server) {
        List<String> paths = new ArrayList<>();
        for (TestServer.Seen seen : server.seen()) {
            paths.add(seen.path());
        }
        return paths;
    }

    private static OpenSend client(TestServer server) {
        return OpenSend.builder().apiKey(ClientTest.KEY).baseUrl(server.url()).build();
    }

    static void register() {
        test("each walks a list by the id of the last item", () ->
            TestServer.open(List.of(page(List.of("ct_1", "ct_2"), "hasMore", true), page(List.of("ct_3"), "hasMore", false)), server -> {
                OpenSend opensend = client(server);
                same(List.of("ct_1", "ct_2", "ct_3"), idsOf(OpenSend.each(opensend.contacts()::list, Body.of("limit", 2, "q", "ada"))));
                same(List.of("/v1/contacts?limit=2&q=ada", "/v1/contacts?limit=2&q=ada&after=ct_2"), pathsOf(server));
            }));

        test("each starts at an offset once and goes on by the id of the last item", () ->
            TestServer.open(List.of(page(List.of("ct_3", "ct_4"), "hasMore", true), page(List.of("ct_5"), "hasMore", false)), server -> {
                OpenSend opensend = client(server);
                same(List.of("ct_3", "ct_4", "ct_5"), idsOf(OpenSend.each(opensend.contacts()::list, Body.of("limit", 2, "offset", 2))));
                same(List.of("/v1/contacts?limit=2&offset=2", "/v1/contacts?limit=2&after=ct_4"), pathsOf(server));
            }));

        test("each walks the suppressions by the cursor each page names", () ->
            TestServer.open(
                List.of(page(List.of("sup_1"), "hasMore", true, "next", "n1"), page(List.of("sup_2"), "hasMore", false, "next", null)),
                server -> {
                    OpenSend opensend = client(server);
                    same(List.of("sup_1", "sup_2"), idsOf(OpenSend.each(opensend.suppressions()::list)));
                    same(List.of("/v1/suppressions?limit=100", "/v1/suppressions?limit=100&cursor=n1"), pathsOf(server));
                }));

        test("each walks a list with no cursor by offset", () ->
            TestServer.open(
                List.of(page(List.of("v_1", "v_2"), "hasMore", true), page(List.of("v_3"), "hasMore", true), page(List.of())),
                server -> {
                    OpenSend opensend = client(server);
                    Function<Map<String, Object>, Map<String, Object>> versions =
                        input -> opensend.templates().versions("tpl_1", input);
                    same(List.of("v_1", "v_2", "v_3"), idsOf(OpenSend.each(versions, Body.of("limit", 2))));
                    same(List.of(
                        "/v1/templates/tpl_1/versions?limit=2",
                        "/v1/templates/tpl_1/versions?limit=2&offset=2",
                        "/v1/templates/tpl_1/versions?limit=2&offset=3"
                    ), pathsOf(server));
                }));

        test("each asks for the next page only when the loop gets there", () ->
            TestServer.open(List.of(page(List.of("ct_1", "ct_2"), "hasMore", true), page(List.of("ct_3"), "hasMore", false)), server -> {
                OpenSend opensend = client(server);
                Iterable<Map<String, Object>> pages = OpenSend.each(opensend.contacts()::list);
                same(List.of(), pathsOf(server));
                Iterator<Map<String, Object>> walk = pages.iterator();
                same("ct_1", walk.next().get("id"));
                same(List.of("/v1/contacts?limit=100"), pathsOf(server));
            }));

        test("each refuses what is not a list and sends nothing", () ->
            TestServer.open(List.of(), server -> {
                OpenSend opensend = client(server);
                same("invalid_option", codeOf(() -> idsOf(OpenSend.each(opensend.domains()::create, Body.of("name", "mail.example.com")))));
                same("invalid_option", codeOf(() -> idsOf(OpenSend.each(opensend.contacts()::list, Body.of("before", "ct_9")))));
                same("invalid_option", codeOf(() -> idsOf(OpenSend.each(input -> Body.of("data", List.of())))));
                truthy(server.seen().isEmpty(), "a request was sent");
            }));
    }
}
