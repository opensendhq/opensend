using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace OpenSend;

public static partial class Webhook
{
    public const string SignatureHeader = Constants.SignatureHeader;

    private const string SignatureTime = "t";
    private const string SignatureVersion = "v1";
    private const char SignaturePart = ',';
    private const char SignaturePair = '=';
    private const string EventId = "id";
    private const string EventType = "type";
    private const string InvalidTolerance = "Give the tolerance as a time span of 0 or more.";

    public static JsonObject Verify(
        string? payload,
        string? signature,
        string? secret,
        TimeSpan? tolerance = null,
        DateTimeOffset? now = null)
    {
        var allowed = tolerance ?? TimeSpan.FromSeconds(Constants.ToleranceSeconds);
        if (allowed < TimeSpan.Zero)
        {
            throw new OpenSendException(InvalidTolerance, Constants.InvalidOptionCode);
        }

        string? seconds = null;
        var given = new List<string>();
        foreach (var part in (signature ?? string.Empty).Split(SignaturePart))
        {
            var pair = part.Trim().Split(SignaturePair);
            var value = pair.Length > 1 ? pair[1] : string.Empty;
            if (pair[0] == SignatureTime)
            {
                seconds ??= value;
            }

            if (pair[0] == SignatureVersion && value.Length > 0)
            {
                given.Add(value);
            }
        }

        var at = SecondsOf(seconds);
        if (at is null || given.Count == 0)
        {
            throw Refused(Constants.SignatureMissingMessage);
        }

        var moment = (now ?? DateTimeOffset.UtcNow).ToUnixTimeMilliseconds() / 1000.0;
        if (Math.Abs(moment - at.Value) > allowed.TotalSeconds)
        {
            throw Refused(Constants.SignatureOldMessage);
        }

        if (string.IsNullOrEmpty(secret))
        {
            throw Refused(Constants.NoSecretMessage);
        }

        var body = payload ?? string.Empty;
        var signed = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes(seconds + "." + body));
        var expected = Encoding.UTF8.GetBytes(Convert.ToHexString(signed).ToLowerInvariant());
        var matched = false;
        foreach (var value in given)
        {
            matched = CryptographicOperations.FixedTimeEquals(expected, Encoding.UTF8.GetBytes(value)) || matched;
        }

        if (!matched)
        {
            throw Refused(Constants.SignatureWrongMessage);
        }

        return EventOf(body) ?? throw Refused(Constants.SignatureBodyMessage);
    }

    [GeneratedRegex("^[0-9]+(\\.[0-9]+)?$")]
    private static partial Regex SignatureSeconds();

    private static double? SecondsOf(string? seconds)
    {
        if (seconds is null || seconds.EndsWith('\n') || !SignatureSeconds().IsMatch(seconds))
        {
            return null;
        }

        var at = double.Parse(seconds, NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture);

        return double.IsInfinity(at) ? null : at;
    }

    private static JsonObject? EventOf(string body)
    {
        try
        {
            var parsed = Json.Parse(body) as JsonObject;
            var known = IsText(parsed?[EventId]) && IsText(parsed?[EventType]);

            return known ? parsed : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static bool IsText(JsonNode? node) => node is JsonValue value && value.TryGetValue<string>(out _);

    private static OpenSendException Refused(string message) => new(message, Constants.InvalidSignatureCode);
}
