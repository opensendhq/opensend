using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using static OpenSend.Tests.Suite;

namespace OpenSend.Tests;

internal static class WebhookTests
{
    private const string Secret = "whsec_a_signing_secret";

    private static readonly Body Event = new()
    {
        ["id"] = "evt_1",
        ["type"] = "email.delivered",
        ["createdAt"] = "2026-11-26T10:00:00.000Z",
        ["data"] = new Body { ["emailId"] = "em_1", ["subject"] = "Café" },
    };

    private static string Payload() => OpenSend.Json.Write(Event);

    private static string Signed(string payload, string secret, long at)
    {
        var digest = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes($"{at}.{payload}"));

        return $"t={at},v1={Convert.ToHexString(digest).ToLowerInvariant()}";
    }

    private static string Signed(string payload) => Signed(payload, Secret, DateTimeOffset.UtcNow.ToUnixTimeSeconds());

    private static string Checked(Action body)
    {
        try
        {
            body();
        }
        catch (OpenSendException error)
        {
            return $"{error.Code}: {error.Message}";
        }

        return "accepted";
    }

    internal static void Register()
    {
        Test("returns the event of a delivery the API signed", () =>
        {
            var payload = Payload();
            Same(JsonNode.Parse(payload), Webhook.Verify(payload, Signed(payload), Secret));
            Same("opensend-signature", Webhook.SignatureHeader);
        });

        Test("takes any one of several signatures", () =>
        {
            var payload = Payload();
            var parts = Signed(payload).Split(',');
            var found = Webhook.Verify(payload, $"{parts[0]},v1=00ff,{parts[1]}", Secret);
            Same("evt_1", (string?)found["id"]);
        });

        Test("refuses a changed body, a wrong secret and an old delivery", () =>
        {
            var payload = Payload();
            var signature = Signed(payload);
            var later = DateTimeOffset.UtcNow.AddHours(1);
            Holds("does not match", Checked(() => Webhook.Verify(payload.Replace("em_1", "em_2"), signature, Secret)));
            Holds("invalid_signature", Checked(() => Webhook.Verify(payload, signature, "whsec_another")));
            Holds("too old", Checked(() => Webhook.Verify(payload, signature, Secret, null, later)));
            Same("accepted", Checked(() => Webhook.Verify(payload, signature, Secret, TimeSpan.FromHours(2), later)));
            Holds("too old", Checked(() => Webhook.Verify(payload, signature, Secret, TimeSpan.Zero, later)));
        });

        Test("takes the clock as a moment", () =>
        {
            var at = DateTimeOffset.UtcNow.ToUnixTimeSeconds() - 10;
            var signature = Signed(Payload(), Secret, at);
            Same("accepted", Checked(() => Webhook.Verify(Payload(), signature, Secret, now: DateTimeOffset.FromUnixTimeSeconds(at))));
            Same("accepted", Checked(() => Webhook.Verify(Payload(), signature, Secret)));
            Holds("too old", Checked(() => Webhook.Verify(Payload(), signature, Secret, now: DateTimeOffset.FromUnixTimeSeconds(at + 3600))));
            Holds("too old", Checked(() => Webhook.Verify(Payload(), signature, Secret, now: DateTimeOffset.FromUnixTimeSeconds(at - 3600))));
        });

        Test("refuses a missing or unreadable signature", () =>
        {
            var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            foreach (var signature in new[] { null, string.Empty, "t=abc,v1=00", $"t={now}", $"t={now},v1=", "t=1e3,v1=00", "12" })
            {
                Holds("no signature", Checked(() => Webhook.Verify(Payload(), signature, Secret)));
            }
        });

        Test("says a webhook cannot be checked without its secret", () =>
        {
            foreach (var secret in new[] { null, string.Empty })
            {
                var said = Checked(() => Webhook.Verify(Payload(), Signed(Payload()), secret));
                Truthy(said.StartsWith("invalid_signature", StringComparison.Ordinal), said);
                Holds("signing secret", said);
            }
        });

        Test("refuses a body that is not an event", () =>
        {
            foreach (var payload in new[] { "[]", "{", "ÿ", "{\"id\":1,\"type\":\"x\"}", "{\"id\":\"evt_1\"}" })
            {
                Holds("not the JSON of an event", Checked(() => Webhook.Verify(payload, Signed(payload), Secret)));
            }
        });

        Test("refuses a tolerance that would turn the age check off", () =>
        {
            var payload = Payload();
            var said = Checked(() => Webhook.Verify(payload, Signed(payload), Secret, TimeSpan.FromSeconds(-1)));
            Truthy(said.StartsWith("invalid_option", StringComparison.Ordinal), said);
        });
    }
}
