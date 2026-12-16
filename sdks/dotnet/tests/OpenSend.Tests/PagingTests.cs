using System.Text.Json.Nodes;
using static OpenSend.Tests.Suite;
using static OpenSend.Tests.TestServer;

namespace OpenSend.Tests;

internal static class PagingTests
{
    private static Reply Page(string[] ids, Body? more = null)
    {
        var body = new Body
        {
            ["object"] = "list",
            ["data"] = ids.Select(id => new Body { ["object"] = "contact", ["id"] = id }).ToList(),
        };
        foreach (var (name, value) in more ?? new Body())
        {
            body[name] = value;
        }

        return Json(body);
    }

    private static OpenSendClient Client(TestServer server) =>
        new(new OpenSendOptions { ApiKey = ClientTests.Key, BaseUrl = server.Url });

    private static List<string> PathsOf(TestServer server) => server.Seen.Select(seen => seen.Path).ToList();

    private static async Task<List<string>> IdsOf(IAsyncEnumerable<JsonObject> items)
    {
        var ids = new List<string>();
        await foreach (var item in items)
        {
            ids.Add(item["id"]!.GetValue<string>());
        }

        return ids;
    }

    internal static void Register()
    {
        Test("each walks a list by the id of the last item", () =>
            Open(new[] { Page(new[] { "ct_1", "ct_2" }, new Body { ["hasMore"] = true }), Page(new[] { "ct_3" }, new Body { ["hasMore"] = false }) }, async server =>
            {
                var opensend = Client(server);
                Same(new[] { "ct_1", "ct_2", "ct_3" }, await IdsOf(OpenSendClient.EachAsync(opensend.Contacts.ListAsync, new Body { ["limit"] = 2, ["q"] = "ada" })));
                Same(new[] { "/v1/contacts?limit=2&q=ada", "/v1/contacts?limit=2&q=ada&after=ct_2" }, PathsOf(server));
            }));

        Test("each starts at an offset once and goes on by the id of the last item", () =>
            Open(new[] { Page(new[] { "ct_3", "ct_4" }, new Body { ["hasMore"] = true }), Page(new[] { "ct_5" }, new Body { ["hasMore"] = false }) }, async server =>
            {
                var opensend = Client(server);
                Same(new[] { "ct_3", "ct_4", "ct_5" }, await IdsOf(OpenSendClient.EachAsync(opensend.Contacts.ListAsync, new Body { ["limit"] = 2, ["offset"] = 2 })));
                Same(new[] { "/v1/contacts?limit=2&offset=2", "/v1/contacts?limit=2&after=ct_4" }, PathsOf(server));
            }));

        Test("each walks the suppressions by the cursor each page names", () =>
            Open(new[] { Page(new[] { "sup_1" }, new Body { ["hasMore"] = true, ["next"] = "n1" }), Page(new[] { "sup_2" }, new Body { ["hasMore"] = false, ["next"] = null }) }, async server =>
            {
                var opensend = Client(server);
                Same(new[] { "sup_1", "sup_2" }, await IdsOf(OpenSendClient.EachAsync(opensend.Suppressions.ListAsync)));
                Same(new[] { "/v1/suppressions?limit=100", "/v1/suppressions?limit=100&cursor=n1" }, PathsOf(server));
            }));

        Test("each walks a list with no cursor by offset", () =>
            Open(new[] { Page(new[] { "v_1", "v_2" }, new Body { ["hasMore"] = true }), Page(new[] { "v_3" }, new Body { ["hasMore"] = true }), Page(Array.Empty<string>()) }, async server =>
            {
                var opensend = Client(server);
                var versions = OpenSendClient.EachAsync((input, token) => opensend.Templates.VersionsAsync("tpl_1", input, token), new Body { ["limit"] = 2 });
                Same(new[] { "v_1", "v_2", "v_3" }, await IdsOf(versions));
                Same(
                    new[]
                    {
                        "/v1/templates/tpl_1/versions?limit=2",
                        "/v1/templates/tpl_1/versions?limit=2&offset=2",
                        "/v1/templates/tpl_1/versions?limit=2&offset=3",
                    },
                    PathsOf(server));
            }));

        Test("each asks for the next page only when the loop gets there", () =>
            Open(new[] { Page(new[] { "ct_1", "ct_2" }, new Body { ["hasMore"] = true }), Page(new[] { "ct_3" }, new Body { ["hasMore"] = false }) }, async server =>
            {
                var opensend = Client(server);
                var pages = OpenSendClient.EachAsync(opensend.Contacts.ListAsync);
                Same(0, server.Seen.Count);
                await foreach (var contact in pages)
                {
                    Same("ct_1", contact["id"]!.GetValue<string>());
                    break;
                }

                Same(new[] { "/v1/contacts?limit=100" }, PathsOf(server));
            }));

        Test("each refuses what is not a list and sends nothing", () =>
            Open(Array.Empty<Reply>(), async server =>
            {
                var opensend = Client(server);
                Same("invalid_option", (await Refused(() => IdsOf(OpenSendClient.EachAsync((input, token) => opensend.Domains.CreateAsync(new Body { ["name"] = "mail.example.com" }, token))))).Code);
                Same("invalid_option", (await Refused(() => IdsOf(OpenSendClient.EachAsync(opensend.Contacts.ListAsync, new Body { ["before"] = "ct_9" })))).Code);
                Same("invalid_option", (await Refused(() => IdsOf(OpenSendClient.EachAsync((input, token) => Task.FromResult(new JsonObject { ["data"] = new JsonArray() }))))).Code);
                Same(0, server.Seen.Count);
            }));
    }
}
