namespace OpenSend;

internal static class Constants
{
    internal const string Version = "1.3.0";
    internal const string SignatureHeader = "opensend-signature";
    internal const string Name = "OpenSend";
    internal const string Agent = "opensend-dotnet/1.3.0";
    internal const string DefaultUrl = "https://api.opensend.sh";
    internal const string KeyEnv = "OPENSEND_API_KEY";
    internal const string UrlEnv = "OPENSEND_API_URL";
    internal const string RequestIdHeader = "x-request-id";
    internal const string IdempotencyHeader = "idempotency-key";
    internal const int TimeoutSeconds = 30;
    internal const int ToleranceSeconds = 300;
    internal const int RetriesMax = 10;
    internal const int RetryBaseMs = 500;
    internal const int RetryWaitMaxMs = 30000;
    internal const string RetryAfterHeader = "retry-after";
    internal static readonly int[] RetryStatuses = { 429, 500, 502, 503, 504 };
    internal const int RateLimited = 429;
    internal static readonly string[] SafeVerbs = { "GET" };
    internal const int PageLimit = 100;
    internal const string MissingKeyCode = "missing_api_key";
    internal const string MissingParameterCode = "missing_parameter";
    internal const string NetworkCode = "network_error";
    internal const string TimeoutCode = "timeout";
    internal const string UnexpectedCode = "unexpected_response";
    internal const string InvalidSignatureCode = "invalid_signature";
    internal const string AbortedCode = "aborted";
    internal const string InvalidOptionCode = "invalid_option";
    internal const string NetworkMessage = "The API could not be reached.";
    internal const string TimeoutMessage = "The API did not answer in time.";
    internal const string AbortedMessage = "The call was given up before the API answered.";
    internal const string UnexpectedMessage = "The API answered with something unexpected.";
    internal const string InvalidAddressMessage = "Give the API an address that starts with https://, or http:// on this computer.";
    internal const string InvalidKeyMessage = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.";
    internal const string NoSecretMessage = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.";
    internal const string SignatureMissingMessage = "The webhook has no signature, or one that cannot be read.";
    internal const string SignatureOldMessage = "The webhook is too old, or the clocks are too far apart.";
    internal const string SignatureWrongMessage = "The signature does not match: the secret is wrong or the body was changed.";
    internal const string SignatureBodyMessage = "The webhook body is not the JSON of an event.";
    internal static readonly IReadOnlyDictionary<string, string[]> Lists = new Dictionary<string, string[]>(StringComparer.Ordinal)
    {
        ["emails.list"] = new[] { "limit", "offset", "after", "before" },
        ["broadcasts.list"] = new[] { "limit", "offset", "after", "before" },
        ["audiences.list"] = new[] { "limit", "offset", "after", "before" },
        ["templates.list"] = new[] { "limit", "offset", "after", "before" },
        ["templates.versions"] = new[] { "limit", "offset" },
        ["templates.starters"] = new[] { "limit", "offset" },
        ["automations.list"] = new[] { "limit", "offset", "after", "before" },
        ["automations.versions"] = new[] { "limit", "offset" },
        ["runs.list"] = new[] { "limit", "offset", "after", "before" },
        ["events.list"] = new[] { "limit", "offset", "after", "before" },
        ["domains.list"] = new[] { "limit", "offset", "after", "before" },
        ["apiKeys.list"] = new[] { "limit", "offset", "after", "before" },
        ["webhooks.list"] = new[] { "limit", "offset", "after", "before" },
        ["webhooks.deliveries"] = new[] { "limit", "offset", "after", "before" },
        ["imports.list"] = new[] { "limit", "offset", "after", "before" },
        ["images.list"] = new[] { "limit", "offset", "after", "before" },
        ["contacts.list"] = new[] { "limit", "offset", "after", "before" },
        ["contactProperties.list"] = new[] { "limit", "offset", "after", "before" },
        ["topics.list"] = new[] { "limit", "offset", "after", "before" },
        ["suppressions.list"] = new[] { "limit", "cursor" },
        ["inbound.list"] = new[] { "limit", "offset", "after", "before" },
        ["inboxes.list"] = new[] { "limit", "offset", "after", "before" },
        ["threads.list"] = new[] { "limit", "offset", "after", "before" },
        ["threads.emails"] = new[] { "limit", "offset", "after", "before" },
        ["drafts.list"] = new[] { "limit", "offset", "after", "before" },
        ["logs.list"] = new[] { "limit", "offset", "after", "before" },
        ["members.list"] = new[] { "limit", "offset", "after", "before" },
    };
}
