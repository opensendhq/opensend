using System.Diagnostics;
using System.Globalization;
using static OpenSend.Tests.Suite;
using static OpenSend.Tests.TestServer;

namespace OpenSend.Tests;

internal static class RetriesTests
{
    private const string Busy = "{\"error\":{\"code\":\"busy\",\"message\":\"Busy.\"}}";

    private static Reply BusyReply(int status, string? retryAfter = "0") =>
        Answer(
            status,
            Busy,
            retryAfter is null ? new Dictionary<string, string>() : new Dictionary<string, string> { ["Retry-After"] = retryAfter },
            0);

    private static OpenSendClient Client(TestServer server, int? maxRetries = null) =>
        new(new OpenSendOptions { ApiKey = ClientTests.Key, BaseUrl = server.Url, MaxRetries = maxRetries });

    private static List<string> VerbsOf(TestServer server) => server.Seen.Select(seen => seen.Verb).ToList();

    internal static void Register()
    {
        Test("sends a call once unless asked", () =>
            Open(new[] { BusyReply(503) }, async server =>
            {
                var error = await Refused(() => Client(server).Domains.ListAsync());
                Same(new object?[] { 503, 1 }, new object?[] { error.Status, server.Seen.Count });
            }));

        Test("tries a refusal for going too fast again after the wait it names", () =>
        {
            var list = Json(new Body { ["object"] = "list", ["data"] = Array.Empty<object>(), ["total"] = 0, ["hasMore"] = false });
            return Open(new[] { BusyReply(429), BusyReply(429), list }, async server =>
            {
                var answer = await Client(server, 2).Domains.ListAsync();
                Same("list", answer["object"]?.GetValue<string>());
                Same(new[] { "GET", "GET", "GET" }, VerbsOf(server));
            });
        });

        Test("gives up after the last try with the wait the API named", () =>
            Open(new[] { BusyReply(429), BusyReply(429), BusyReply(429) }, async server =>
            {
                var error = await Refused(() => Client(server, 2).Domains.ListAsync());
                Same(new object?[] { 429, 0, 3 }, new object?[] { error.Status, error.RetryAfter, server.Seen.Count });
            }));

        Test("never tries a write again after a server error without an idempotency key", () =>
            Open(new[] { BusyReply(500) }, async server =>
            {
                var error = await Refused(() => Client(server, 3).Domains.CreateAsync(new Body { ["name"] = "mail.example.com" }));
                Same(new object?[] { 500, 1 }, new object?[] { error.Status, server.Seen.Count });
            }));

        Test("tries a write with an idempotency key again", async () =>
        {
            await Open(new[] { BusyReply(500), Json(new Body { ["id"] = "em_1" }) }, async server =>
            {
                await Client(server, 3).Emails.SendAsync(new Body { ["to"] = "b@example.com" }, idempotencyKey: "order-1");
                Same(new[] { "POST", "POST" }, VerbsOf(server));
                Same("order-1", server.Seen[1].Headers["idempotency-key"]);
            });
            await Open(new[] { BusyReply(502), Json(new Body { ["id"] = "em_1" }) }, async server =>
            {
                await Client(server, 1).Emails.SendAsync(new Body { ["to"] = "b@example.com", ["idempotencyKey"] = "order-2" });
                Same(new[] { "POST", "POST" }, VerbsOf(server));
            });
        });

        Test("stops the wait when the token is cancelled", () =>
            Open(new[] { BusyReply(429, "60") }, async server =>
            {
                using var stop = new CancellationTokenSource(TimeSpan.FromMilliseconds(50));
                var watch = Stopwatch.StartNew();
                var error = await Refused(() => Client(server, 1).Domains.ListAsync(cancellationToken: stop.Token));
                Same("aborted", error.Code);
                Truthy(watch.Elapsed < TimeSpan.FromSeconds(5), "the wait was not stopped");
                Same(1, server.Seen.Count);
            }));

        Test("reads Retry-After as seconds or as a date", () =>
        {
            var later = DateTimeOffset.UtcNow.AddHours(1).ToString("r", CultureInfo.InvariantCulture);
            var replies = new[] { BusyReply(429, later), BusyReply(503, "Wed, 21 Oct 2015 07:28:00 GMT"), BusyReply(500, null) };
            return Open(replies, async server =>
            {
                var client = Client(server);
                var wait = (await Refused(() => client.Domains.ListAsync())).RetryAfter;
                Truthy(wait is >= 3500 and <= 3600, $"a date an hour away gave {wait}");
                Same(0, (await Refused(() => client.Domains.ListAsync())).RetryAfter);
                Same(null, (await Refused(() => client.Domains.ListAsync())).RetryAfter);
            });
        });

        Test("refuses a number of tries outside 0 to 10", () =>
        {
            foreach (var given in new[] { -1, 11 })
            {
                Same("invalid_option", CodeOf(() => _ = new OpenSendClient(new OpenSendOptions { ApiKey = ClientTests.Key, MaxRetries = given })));
            }

            Same(0, new OpenSendClient(new OpenSendOptions { ApiKey = ClientTests.Key, MaxRetries = 0 }).MaxRetries);
            Same(10, new OpenSendClient(new OpenSendOptions { ApiKey = ClientTests.Key, MaxRetries = 10 }).MaxRetries);
            Same(0, new OpenSendClient(ClientTests.Key).MaxRetries);
        });
    }
}
