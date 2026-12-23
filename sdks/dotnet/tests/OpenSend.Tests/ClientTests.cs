using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using static OpenSend.Tests.Suite;
using static OpenSend.Tests.TestServer;

namespace OpenSend.Tests;

internal static class ClientTests
{
    internal const string Key = "os_test_key";

    private static OpenSendClient Client(string baseUrl) => new(new OpenSendOptions { ApiKey = Key, BaseUrl = baseUrl });

    private static Func<string, string?> Env(Dictionary<string, string> values) => name => values.GetValueOrDefault(name);

    private static JsonNode Node(object? value) => JsonNode.Parse(OpenSend.Json.Write(value))!;

    internal static void Register()
    {
        Test("reads the key and the address from the environment", () =>
            Open(new[] { Json(new Body { ["object"] = "account" }) }, async server =>
            {
                var client = new OpenSendClient(new OpenSendOptions
                {
                    Environment = Env(new() { ["OPENSEND_API_KEY"] = "os_from_env", ["OPENSEND_API_URL"] = server.Url + "/" }),
                });
                Same(server.Url, client.BaseUrl);
                Same(Node(new Body { ["object"] = "account" }), await client.Account.GetAsync());
                Same("Bearer os_from_env", server.Seen[0].Headers["authorization"]);
            }));

        Test("calls the cloud when no address is given", () =>
        {
            var empty = Env(new() { ["OPENSEND_API_URL"] = string.Empty });
            Same("https://api.opensend.sh", new OpenSendClient(new OpenSendOptions { ApiKey = Key, Environment = empty }).BaseUrl);
            Same("https://api.opensend.sh", new OpenSendClient(new OpenSendOptions { ApiKey = Key, BaseUrl = string.Empty, Environment = empty }).BaseUrl);
            Same("https://api.opensend.sh", new OpenSendClient(new OpenSendOptions { ApiKey = Key, Environment = Env(new()) }).BaseUrl);
        });

        Test("what is passed wins over the environment", () =>
        {
            var set = Env(new() { ["OPENSEND_API_KEY"] = "os_env", ["OPENSEND_API_URL"] = "https://env.example.com" });
            var client = new OpenSendClient(new OpenSendOptions { ApiKey = Key, BaseUrl = "https://mail.example.com", Environment = set });
            Same("https://mail.example.com", client.BaseUrl);
            Same("https://env.example.com", new OpenSendClient(new OpenSendOptions { Environment = set }).BaseUrl);
        });

        Test("refuses a missing key", () =>
        {
            var error = Refused(() => new OpenSendClient(new OpenSendOptions { Environment = Env(new()) }));
            Same("missing_api_key", error.Code);
            Holds("OPENSEND_API_KEY", error.Message);
            var given = new OpenSendOptions { ApiKey = "  ", Environment = Env(new() { ["OPENSEND_API_KEY"] = "os_env" }) };
            Same("missing_api_key", CodeOf(() => new OpenSendClient(given)));
        });

        Test("refuses a key a header cannot carry and never repeats it", () =>
        {
            foreach (var key in new[] { "os_live_first\nos_live_second", "os_live_key​", "os live key", "os_live_kéy", "os_live_ÿ" })
            {
                var error = Refused(() => new OpenSendClient(key));
                Same("invalid_option", error.Code);
                Lacks("os_live", error.Message);
                Same(null, error.InnerException);
            }
        });

        Test("refuses an address that is not https unless it is this computer", () =>
        {
            var refusedAddresses = new[]
            {
                "api.opensend.sh",
                "http://api.opensend.sh",
                "ftp://api.opensend.sh",
                "https://",
                "https://exa mple.com",
                "https://example.com:99999",
                "https://example.com:0",
                "http://localhost.example.com",
            };
            foreach (var address in refusedAddresses)
            {
                Same("invalid_option", CodeOf(() => Client(address)), address);
            }

            foreach (var address in new[] { "http://localhost:2222", "http://127.0.0.1", "http://[::1]:8080", "https://mail.example.com", "HTTPS://Mail.Example.com/api" })
            {
                Same(string.Empty, CodeOf(() => Client(address)), address);
            }

            Same("https://mail.example.com", Client("https://mail.example.com//").BaseUrl);
        });

        Test("refuses a timeout that is not a time span above zero", () =>
        {
            foreach (var timeout in new[] { TimeSpan.Zero, TimeSpan.FromSeconds(-1), TimeSpan.FromMilliseconds(2147483648) })
            {
                Same("invalid_option", CodeOf(() => new OpenSendClient(new OpenSendOptions { ApiKey = Key, Timeout = timeout })), timeout.ToString());
            }

            foreach (var timeout in new[] { TimeSpan.FromMilliseconds(500), TimeSpan.FromSeconds(30), TimeSpan.FromMilliseconds(2147483647) })
            {
                Same(timeout, new OpenSendClient(new OpenSendOptions { ApiKey = Key, Timeout = timeout }).Timeout);
            }

            Same(TimeSpan.FromSeconds(30), new OpenSendClient(Key).Timeout);
        });

        Test("never shows the key", () =>
        {
            var client = new OpenSendClient(new OpenSendOptions { ApiKey = "os_secret_value", BaseUrl = "https://mail.example.com" });
            foreach (var shown in new object[] { client, client.Emails, client.Account })
            {
                Lacks("os_secret_value", shown.ToString());
            }

            Holds("https://mail.example.com", client.ToString());
            foreach (var property in typeof(OpenSendClient).GetProperties())
            {
                Lacks("os_secret_value", Convert.ToString(property.GetValue(client)));
            }

            Same(0, typeof(OpenSendClient).GetFields().Count(field => !field.IsLiteral));
        });

        Test("sends a call as one request with its idempotency key", () =>
            Open(new[] { Json(new Body { ["object"] = "email", ["id"] = "em_1" }) }, async server =>
            {
                var input = new Body { ["from"] = "Acme <a@example.com>", ["to"] = "b@example.com", ["subject"] = "Café" };
                var email = await Client(server.Url).Emails.SendAsync(input, "order-1042");
                Same(Node(new Body { ["object"] = "email", ["id"] = "em_1" }), email);
                var seen = server.Seen[0];
                Same(new[] { "POST", "/v1/emails" }, new[] { seen.Verb, seen.Path });
                Same(Node(input), JsonNode.Parse(seen.Body));
                Holds("Café", seen.Body);
                Same("Bearer " + Key, seen.Headers["authorization"]);
                Same("application/json", seen.Headers["accept"]);
                Same("application/json", seen.Headers["content-type"]);
                Same("order-1042", seen.Headers["idempotency-key"]);
                Truthy(Regex.IsMatch(seen.Headers["user-agent"], "^opensend-dotnet/\\d+\\.\\d+\\.\\d+$"), "the agent is not named");
                Truthy(!seen.Headers.ContainsKey("expect"), "the request asked the server to wait");
            }));

        Test("refuses an idempotency key that would end its header, and sends nothing", () =>
            Open(new[] { Json(new Body()), Json(new Body()) }, async server =>
            {
                var keys = new[]
                {
                    "order\r\nContent-Length: 24\r\n\r\n{\"to\":\"eve@example.net\"}",
                    "order\nX-Other: 1",
                    "order\rX-Other: 1",
                    "order-1042\n",
                    "order\0",
                    "order\u007f",
                };
                foreach (var key in keys)
                {
                    var error = await Refused(() => Client(server.Url).Emails.SendAsync(new Body { ["to"] = "b@example.com" }, key));
                    Same("invalid_option", error.Code);
                    Lacks("order", error.Message);
                }

                Same(0, server.Seen.Count);
            }));

        Test("sends no idempotency header when none is given", () =>
            Open(new[] { Json(new Body()), Json(new Body()) }, async server =>
            {
                await Client(server.Url).Emails.SendAsync(new Body { ["to"] = "b@example.com" });
                await Client(server.Url).Emails.SendAsync(new Body { ["to"] = "b@example.com" }, string.Empty);
                foreach (var seen in server.Seen)
                {
                    Truthy(!seen.Headers.ContainsKey("idempotency-key"), "a key was sent");
                }
            }));

        Test("sends an empty input as an object and keeps an empty object inside one", () =>
            Open(new[] { Json(new Body()), Json(new Body()), Json(new Body()) }, async server =>
            {
                var client = Client(server.Url);
                await client.Emails.SendAsync(new Body());
                await client.Emails.SendAsync(new Body { ["tags"] = Array.Empty<object>(), ["data"] = new Body(), ["nested"] = new Body { ["held"] = new Body() } });
                await client.Emails.SendAsync(null!);
                Same("{}", server.Seen[0].Body);
                Same("{\"tags\":[],\"data\":{},\"nested\":{\"held\":{}}}", server.Seen[1].Body);
                Same("{}", server.Seen[2].Body);
            }));

        Test("reads by id with no query and no body", () =>
            Open(new[] { Json(new Body { ["id"] = "em_1" }) }, async server =>
            {
                await Client(server.Url).Emails.GetAsync("em_1");
                var seen = server.Seen[0];
                Same(new[] { "GET", "/v1/emails/em_1", string.Empty }, new[] { seen.Verb, seen.Path, seen.Body });
                Truthy(!seen.Headers.ContainsKey("content-type"), "a read named a content type");
            }));

        Test("fills every path parameter and encodes it", () =>
            Open(new[] { Json(new Body()), Json(new Body()), Json(new Body()), Json(new Body()) }, async server =>
            {
                var client = Client(server.Url);
                await client.Audiences.LeaveAsync("aud 1", new Body { ["contact"] = "ada@example.com" });
                await client.Runs.GetAsync("run_1", new Body { ["automationId"] = "auto/1" });
                await client.Emails.UpdateAsync("em_1", new Body { ["scheduledAt"] = "2026-12-05T09:00:00Z" });
                await client.Emails.GetAsync("a!b~c*d'(e)");
                var seen = server.Seen;
                Same("DELETE", seen[0].Verb);
                Same("/v1/audiences/aud%201/contacts/ada%40example.com", seen[0].Path);
                Same("/v1/automations/auto%2F1/runs/run_1", seen[1].Path);
                Same("/v1/emails/em_1", seen[2].Path);
                Same(Node(new Body { ["scheduledAt"] = "2026-12-05T09:00:00Z" }), JsonNode.Parse(seen[2].Body));
                Same("/v1/emails/a!b~c*d'(e)", seen[3].Path);
            }));

        Test("puts the input of a read in the query as the TypeScript SDK does", () =>
            Open(new[] { Json(new Body()) }, async server =>
            {
                await Client(server.Url).Emails.ListAsync(new Body
                {
                    ["limit"] = 2,
                    ["q"] = "a b~*",
                    ["tags"] = new[] { "x", "y" },
                    ["skip"] = null,
                    ["deep"] = new Body { ["a"] = 1 },
                    ["on"] = true,
                    ["ratio"] = 2.0,
                });
                Same("/v1/emails?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2", server.Seen[0].Path);
            }));

        Test("writes a number in a query as JavaScript does", () =>
            Open(new[] { Json(new Body()) }, async server =>
            {
                var numbers = new object?[] { 0.1, 123.456, 0.000001, 1.5e-7, 1e21, 2.5e300, -0.0, -3.0, 7, 1e15, 0.1 + 0.2, 1e-7, 5e-324, 123456789012L };
                await Client(server.Url).Emails.ListAsync(new Body { ["n"] = numbers });
                var query = server.Seen[0].Path.Split('?', 2)[1];
                var written = query.Split('&').Select(pair => Uri.UnescapeDataString(pair.Split('=', 2)[1].Replace('+', ' '))).ToArray();
                Same(
                    new[] { "0.1", "123.456", "0.000001", "1.5e-7", "1e+21", "2.5e+300", "0", "-3", "7", "1000000000000000", "0.30000000000000004", "1e-7", "5e-324", "123456789012" },
                    written);
            }));

        Test("sends a time as an ISO date", () =>
            Open(new[] { Json(new Body()), Json(new Body()) }, async server =>
            {
                var at = DateTimeOffset.Parse("2026-12-05T10:00:00+01:00", System.Globalization.CultureInfo.InvariantCulture);
                await Client(server.Url).Emails.UpdateAsync("em_9", new Body { ["scheduledAt"] = at });
                await Client(server.Url).Emails.ListAsync(new Body { ["from"] = at.UtcDateTime });
                Same("{\"scheduledAt\":\"2026-12-05T09:00:00.000Z\"}", server.Seen[0].Body);
                Same("/v1/emails?from=2026-12-05T09%3A00%3A00.000Z", server.Seen[1].Path);
            }));

        Test("refuses a missing parameter and a dot segment", async () =>
        {
            var client = Client("https://mail.example.com");
            var error = await Refused(() => client.Emails.GetAsync(string.Empty));
            Same(new[] { "missing_parameter", "emails.get needs id." }, new[] { error.Code, error.Message });
            error = await Refused(() => client.Emails.GetAsync(null!));
            Same("emails.get needs id.", error.Message);
            error = await Refused(() => client.Runs.GetAsync("run_1", new Body()));
            Same("runs.get needs automationId.", error.Message);
            foreach (var given in new[] { ".", ".." })
            {
                error = await Refused(() => client.ApiKeys.RemoveAsync(given));
                Same(new[] { "missing_parameter", "apiKeys.remove cannot take . or .. as id." }, new[] { error.Code, error.Message });
            }
        });

        Test("keeps the code, the type, the status and the request id the API gave", () =>
        {
            var refusal = new Body
            {
                ["error"] = new Body { ["type"] = "not_found_error", ["code"] = "not_found", ["message"] = "No such email.", ["requestId"] = "req_1" },
            };
            return Open(new[] { Json(refusal, 404) }, async server =>
            {
                var error = await Refused(() => Client(server.Url).Emails.GetAsync("em_0"));
                Same(new object?[] { 404, "not_found", "not_found_error", "req_1", "No such email." }, new object?[] { error.Status, error.Code, error.Type, error.RequestId, error.Message });
                Same(null, error.InnerException);
            });
        });

        Test("turns any error answer into its error whatever its body", async () =>
        {
            foreach (var body in new[] { "null", "[]", "{\"error\":null}", "{\"error\":{\"code\":7,\"message\":[\"x\"]}}", "oops", string.Empty })
            {
                await Open(new[] { Answer(500, body, new Dictionary<string, string> { ["x-request-id"] = "req_9" }, 0) }, async server =>
                {
                    var error = await Refused(() => Client(server.Url).Emails.GetAsync("em_1"));
                    Same(new object?[] { "unexpected_response", 500, "req_9", null }, new object?[] { error.Code, error.Status, error.RequestId, error.Type }, body);
                });
            }
        });

        Test("follows no redirect so the key never reaches another address", () =>
        {
            var moved = Answer(302, string.Empty, new Dictionary<string, string> { ["Location"] = "https://elsewhere.example/v1/emails" }, 0);
            return Open(new[] { moved, Json(new Body()) }, async server =>
            {
                var error = await Refused(() => Client(server.Url).Emails.SendAsync(new Body { ["to"] = "b@example.com" }));
                Same(1, server.Seen.Count);
                Same(new object?[] { "unexpected_response", 302 }, new object?[] { error.Code, error.Status });
                Holds("redirect", error.Message);
            });
        });

        Test("says when an answer is not JSON, or not an object", async () =>
        {
            await Open(new[] { Answer(200, "<html>", new Dictionary<string, string> { ["x-request-id"] = "req_2" }, 0) }, async server =>
            {
                var error = await Refused(() => Client(server.Url).Emails.GetAsync("em_1"));
                Same(new object?[] { "unexpected_response", 200, "req_2" }, new object?[] { error.Code, error.Status, error.RequestId });
                Truthy(error.InnerException is not null, "the cause was dropped");
            });
            await Open(new[] { Answer(200, "[1]") }, async server =>
                Same("unexpected_response", (await Refused(() => Client(server.Url).Emails.GetAsync("em_1"))).Code));
        });

        Test("answers with objects whose keys are the names of the API", () =>
        {
            var answer = new Body
            {
                ["object"] = "email",
                ["id"] = "em_1",
                ["to"] = new[] { "a@example.com" },
                ["tags"] = new[] { new Body { ["name"] = "x" } },
                ["opens"] = 3,
                ["rate"] = 0.5,
                ["sentAt"] = null,
            };
            return Open(new[] { Json(answer) }, async server =>
            {
                var got = await Client(server.Url).Emails.GetAsync("em_1");
                Same(Node(answer), got);
                Same(answer.Keys.ToArray(), got.Select(pair => pair.Key).ToArray());
                Same("em_1", (string?)got["id"]);
                Same(3, (int)got["opens"]!);
                Same("em_1 0.5", $"{got["id"]} {got["rate"]}");
            });
        });

        Test("tells a timeout from a lost network and keeps the cause", async () =>
        {
            await Open(new[] { Answer(200, "{}", new Dictionary<string, string>(), 800) }, async server =>
            {
                var client = new OpenSendClient(new OpenSendOptions { ApiKey = Key, BaseUrl = server.Url, Timeout = TimeSpan.FromMilliseconds(200) });
                var late = await Refused(() => client.Emails.GetAsync("em_1"));
                Same("timeout", late.Code);
                Truthy(late.InnerException is not null, "the cause of the timeout was dropped");
            });
            var lost = await Refused(() => Client(ClosedPort()).Emails.GetAsync("em_1"));
            Same(new object?[] { "network_error", null }, new object?[] { lost.Code, lost.Status });
            Truthy(lost.InnerException is not null, "the cause of the lost network was dropped");
        });

        Test("never tries a call again", () =>
            Open(new[] { Answer(200, "{}", new Dictionary<string, string>(), 500), Json(new Body()) }, async server =>
            {
                var client = new OpenSendClient(new OpenSendOptions { ApiKey = Key, BaseUrl = server.Url, Timeout = TimeSpan.FromMilliseconds(200) });
                await Refused(() => client.Emails.GetAsync("em_1"));
                await Refused(() => Client(ClosedPort()).Emails.SendAsync(new Body { ["to"] = "b@example.com" }));
                await Task.Delay(900);
                Same(1, server.Seen.Count);
            }));

        Test("gives a call up when its token is cancelled", () =>
            Open(new[] { Answer(200, "{}", new Dictionary<string, string>(), 600) }, async server =>
            {
                using var given = new CancellationTokenSource(TimeSpan.FromMilliseconds(150));
                var error = await Refused(() => Client(server.Url).Emails.GetAsync("em_1", given.Token));
                Same("aborted", error.Code);
                Truthy(error.InnerException is not null, "the cause was dropped");
                var before = await Refused(() => Client(server.Url).Emails.GetAsync("em_1", new CancellationToken(true)));
                Same("aborted", before.Code);
            }));

        Test("an error carries what it was made with", () =>
        {
            var error = new OpenSendException("No.", "not_found", 404, "not_found_error", "req_1", null);
            Same(new object?[] { "No.", "not_found", 404, "not_found_error", "req_1" }, new object?[] { error.Message, error.Code, error.Status, error.Type, error.RequestId });
            var plain = new OpenSendException("No key.", "missing_api_key");
            Same(new object?[] { null, null, null }, new object?[] { plain.Status, plain.Type, plain.RequestId });
        });

        Test("builds a body in the order it was written, with null values", () =>
        {
            var body = new Body { ["b"] = 1, ["a"] = null, ["c"] = Array.Empty<object>() };
            Same(new[] { "b", "a", "c" }, body.Keys.ToArray());
            Same("{\"b\":1,\"a\":null,\"c\":[]}", OpenSend.Json.Write(body));
            Same("{}", OpenSend.Json.Write(new Body()));
            body["b"] = 2;
            Same("{\"b\":2,\"a\":null,\"c\":[]}", OpenSend.Json.Write(body));
            Same("{\"x\":1,\"y\":\"z\"}", OpenSend.Json.Write(new Body { { "x", 1 }, { "y", "z" } }));
            var twice = false;
            try
            {
                _ = new Body { { "x", 1 }, { "x", 2 } };
            }
            catch (ArgumentException)
            {
                twice = true;
            }

            Truthy(twice, "a name was added twice");
        });

        Test("writes JSON the API reads", () =>
        {
            Same("\"a\\\"b\\\\c\\n\\t\\u0001é\"", OpenSend.Json.Write("a\"b\\c\n\t\u0001é"));
            Same("[1,2.5,true,null,\"aGk=\",null,\"x\"]", OpenSend.Json.Write(new object?[] { 1, 2.5, true, null, Encoding.UTF8.GetBytes("hi"), double.NaN, 'x' }));
            Same("[1,2]", OpenSend.Json.Write(new[] { 1, 2 }));
            Same("{\"a\":\"b\"}", OpenSend.Json.Write(new Dictionary<string, string> { ["a"] = "b" }));
            Same("{\"a\":[1,{\"b\":null}]}", OpenSend.Json.Write(new Body { ["a"] = JsonNode.Parse("[1,{\"b\":null}]") }));
            Same("[1e+21,0.000001,-3,1000000000000000]", OpenSend.Json.Write(new[] { 1e21, 0.000001, -3.0, 1e15 }));
            Same("\"2026-12-05T09:00:00.000Z\"", OpenSend.Json.Write(new DateTime(2026, 12, 5, 9, 0, 0, DateTimeKind.Utc)));
        });
    }
}
