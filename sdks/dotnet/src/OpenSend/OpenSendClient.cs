using System.Collections;
using System.Globalization;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace OpenSend;

public sealed partial class OpenSendClient
{
    public const string Version = Constants.Version;

    private const string Https = "https";
    private const string Http = "http";
    private const string JsonType = "application/json";
    private const string Removal = "DELETE";
    private const string Id = "id";
    private const string IdempotencyField = "idempotencyKey";
    private const double MsPerSecond = 1000;
    private const string Error = "error";
    private const string ErrorMessage = "message";
    private const string ErrorCode = "code";
    private const string ErrorType = "type";
    private const string ErrorRequestId = "requestId";
    private const double TimeoutMaxMs = 2147483647;
    private const int PortMax = 65535;
    private const int SuccessFrom = 200;
    private const int SuccessTo = 299;
    private const string MissingKey = "Give an API key: new OpenSendClient(key), or set " + Constants.KeyEnv + ".";
    private const string InvalidTimeout = "Give the timeout as a time span above 0 and up to 2147483.647 seconds.";
    private static readonly string InvalidRetries =
        $"Give MaxRetries as a whole number from 0 to {Constants.RetriesMax}.";
    private const string InvalidIdempotencyKey =
        "Give the idempotency key without a line break or any other control character.";
    private const string Redirected =
        "The API answered with a redirect, which the client does not follow, so the key never goes to another address. Check BaseUrl or "
        + Constants.UrlEnv
        + ".";

    private static readonly HashSet<string> Loopback = new(StringComparer.OrdinalIgnoreCase) { "localhost", "127.0.0.1", "::1" };
    private static readonly HashSet<string> BodyVerbs = new(StringComparer.Ordinal) { "POST", "PATCH", "PUT" };
    private static readonly HashSet<int> Redirects = new() { 301, 302, 303, 307, 308 };
    private static readonly HashSet<string> DotSegments = new(StringComparer.Ordinal) { ".", ".." };
    private static readonly (string From, string To)[] SegmentKept =
    {
        ("%21", "!"), ("%2A", "*"), ("%27", "'"), ("%28", "("), ("%29", ")"),
    };

    private static readonly (string From, string To)[] QueryKept =
    {
        ("%20", "+"), ("%2A", "*"), ("~", "%7E"),
    };

    private static readonly UriCreationOptions AsWritten = new() { DangerousDisablePathAndQueryCanonicalization = true };

    private static HttpClient connections = NewConnections();

    private readonly string apiKey;

    public OpenSendClient()
        : this(new OpenSendOptions())
    {
    }

    public OpenSendClient(string apiKey)
        : this(new OpenSendOptions { ApiKey = apiKey })
    {
    }

    public OpenSendClient(OpenSendOptions options)
    {
        ArgumentNullException.ThrowIfNull(options);
        var key = (options.ApiKey ?? options.Environment(Constants.KeyEnv) ?? string.Empty).Trim();
        if (key.Length == 0)
        {
            throw new OpenSendException(MissingKey, Constants.MissingKeyCode);
        }

        if (!KeyPattern().IsMatch(key))
        {
            throw Invalid(Constants.InvalidKeyMessage);
        }

        var given = (options.BaseUrl ?? options.Environment(Constants.UrlEnv) ?? string.Empty).Trim();
        BaseUrl = Address(given.TrimEnd('/'));
        Timeout = WaitOf(options.Timeout);
        MaxRetries = RetriesOf(options.MaxRetries);
        apiKey = key;
        Attach();
    }

    public string BaseUrl { get; }

    public TimeSpan Timeout { get; }

    public int MaxRetries { get; }

    public static IAsyncEnumerable<JsonObject> EachAsync(
        Func<IReadOnlyDictionary<string, object?>?, CancellationToken, Task<JsonObject>> list,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        Paging.WalkAsync(list, input, cancellationToken);

    public override string ToString() => $"{Constants.Name}[BaseUrl={BaseUrl}, Timeout={Timeout}]";

    internal async Task<JsonObject> TransmitAsync(
        string name,
        string verb,
        string path,
        string? id,
        IReadOnlyDictionary<string, object?>? input,
        string? idempotencyKey,
        CancellationToken cancellationToken)
    {
        Paging.Listed(name);
        if (idempotencyKey is not null && Control().IsMatch(idempotencyKey))
        {
            throw Invalid(InvalidIdempotencyKey);
        }

        var values = new List<KeyValuePair<string, object?>>();
        if (input is not null)
        {
            values.AddRange(input);
        }

        if (id is not null)
        {
            values.RemoveAll(pair => pair.Key == Id);
            values.Add(new KeyValuePair<string, object?>(Id, id));
        }

        var target = PathParam().Replace(path, found => Segment(name, found.Groups[1].Value, values));
        var body = BodyVerbs.Contains(verb) ? Json.Write(values) : null;
        var address = new Uri(BaseUrl + target + (body is null ? Query(values) : string.Empty), AsWritten);
        var keyed = !string.IsNullOrEmpty(idempotencyKey) || Keyed(input);
        for (var attempt = 0; ; attempt++)
        {
            try
            {
                return await SendAsync(verb, address, body, idempotencyKey, cancellationToken).ConfigureAwait(false);
            }
            catch (OpenSendException error) when (attempt < MaxRetries && Retryable(error, verb, keyed))
            {
                await PauseAsync(WaitOf(error, attempt), cancellationToken).ConfigureAwait(false);
            }
        }
    }

    private async Task<JsonObject> SendAsync(
        string verb,
        Uri address,
        string? body,
        string? idempotencyKey,
        CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(new HttpMethod(verb), address);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Headers.Accept.ParseAdd(JsonType);
        request.Headers.UserAgent.ParseAdd(Constants.Agent);
        request.Headers.ExpectContinue = false;
        if (body is not null)
        {
            request.Content = new ByteArrayContent(Encoding.UTF8.GetBytes(body));
            request.Content.Headers.ContentType = new MediaTypeHeaderValue(JsonType);
        }
        else if (verb == Removal)
        {
            request.Content = NeverSentAgain();
        }

        if (!string.IsNullOrEmpty(idempotencyKey))
        {
            request.Headers.TryAddWithoutValidation(Constants.IdempotencyHeader, idempotencyKey);
        }

        using var limit = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        limit.CancelAfter(Timeout);
        var shared = Volatile.Read(ref connections);
        try
        {
            using var response = await shared.SendAsync(request, HttpCompletionOption.ResponseContentRead, limit.Token).ConfigureAwait(false);
            var text = await response.Content.ReadAsStringAsync(limit.Token).ConfigureAwait(false);
            var requestId = response.Headers.TryGetValues(Constants.RequestIdHeader, out var held) ? held.FirstOrDefault() : null;

            return Answered((int)response.StatusCode, text, requestId, RetryAfterOf(response.Headers.RetryAfter));
        }
        catch (OperationCanceledException error) when (cancellationToken.IsCancellationRequested)
        {
            throw Failed(Constants.AbortedMessage, Constants.AbortedCode, error);
        }
        catch (OperationCanceledException error)
        {
            Interlocked.CompareExchange(ref connections, NewConnections(), shared);

            throw Failed(Constants.TimeoutMessage, Constants.TimeoutCode, error);
        }
        catch (HttpRequestException error)
        {
            throw Failed(Constants.NetworkMessage, Constants.NetworkCode, error);
        }
        catch (IOException error)
        {
            throw Failed(Constants.NetworkMessage, Constants.NetworkCode, error);
        }
    }

    private static ByteArrayContent NeverSentAgain() => new(Array.Empty<byte>());

    private static HttpClient NewConnections() => new(
        new SocketsHttpHandler
        {
            AllowAutoRedirect = false,
            UseCookies = false,
            PooledConnectionIdleTimeout = TimeSpan.FromSeconds(30),
            PooledConnectionLifetime = TimeSpan.FromMinutes(2),
        })
    {
        Timeout = System.Threading.Timeout.InfiniteTimeSpan,
    };

    [GeneratedRegex("^[\\x21-\\x7e]+$")]
    private static partial Regex KeyPattern();

    [GeneratedRegex(":([A-Za-z][A-Za-z0-9]*)")]
    private static partial Regex PathParam();

    [GeneratedRegex("[\\x00-\\x20\\x7f]")]
    private static partial Regex Unsafe();

    [GeneratedRegex("[\\x00-\\x1f\\x7f]")]
    private static partial Regex Control();

    private static OpenSendException Invalid(string message) => new(message, Constants.InvalidOptionCode);

    private static int RetriesOf(int? given)
    {
        if (given is null)
        {
            return 0;
        }

        if (given.Value < 0 || given.Value > Constants.RetriesMax)
        {
            throw Invalid(InvalidRetries);
        }

        return given.Value;
    }

    private static bool Keyed(IReadOnlyDictionary<string, object?>? input) =>
        input is not null && input.TryGetValue(IdempotencyField, out var key) && key is string { Length: > 0 };

    private static bool Retryable(OpenSendException error, string verb, bool keyed)
    {
        if (error.Code == Constants.AbortedCode)
        {
            return false;
        }

        if (error.Status == Constants.RateLimited)
        {
            return true;
        }

        if (!Constants.SafeVerbs.Contains(verb) && !keyed)
        {
            return false;
        }

        if (error.Status is not { } status)
        {
            return error.Code == Constants.NetworkCode || error.Code == Constants.TimeoutCode;
        }

        return Constants.RetryStatuses.Contains(status);
    }

    private static TimeSpan WaitOf(OpenSendException error, int attempt)
    {
        if (error.RetryAfter is { } seconds)
        {
            return TimeSpan.FromMilliseconds(Math.Min(seconds * MsPerSecond, Constants.RetryWaitMaxMs));
        }

        var grown = Math.Min(Constants.RetryBaseMs * Math.Pow(2, attempt), Constants.RetryWaitMaxMs);

        return TimeSpan.FromMilliseconds((grown / 2) + (Random.Shared.NextDouble() * (grown / 2)));
    }

    private static async Task PauseAsync(TimeSpan wait, CancellationToken cancellationToken)
    {
        try
        {
            await Task.Delay(wait, cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException error)
        {
            throw Failed(Constants.AbortedMessage, Constants.AbortedCode, error);
        }
    }

    private static int? RetryAfterOf(RetryConditionHeaderValue? given)
    {
        if (given?.Delta is { } delta)
        {
            return (int)Math.Min(delta.TotalSeconds, int.MaxValue);
        }

        if (given?.Date is { } date)
        {
            return (int)Math.Clamp(Math.Ceiling((date - DateTimeOffset.UtcNow).TotalSeconds), 0, int.MaxValue);
        }

        return null;
    }

    private static OpenSendException Failed(string message, string code, Exception cause) =>
        new(message, code, null, null, null, cause);

    private static string Address(string given)
    {
        if (given.Length == 0)
        {
            return Constants.DefaultUrl;
        }

        if (Unsafe().IsMatch(given) || !Uri.TryCreate(given, UriKind.Absolute, out var parsed))
        {
            throw Invalid(Constants.InvalidAddressMessage);
        }

        var host = parsed.Host.Trim('[', ']');
        var secure = parsed.Scheme == Https || (parsed.Scheme == Http && Loopback.Contains(host));
        var authority = given[(given.IndexOf("://", StringComparison.Ordinal) + 3)..].Split('/', '?', '#')[0];
        var port = authority[(authority.LastIndexOf(']') + 1)..].Split(':') is { Length: 2 } parts ? parts[1] : null;
        var ported = port is null || (int.TryParse(port, NumberStyles.None, CultureInfo.InvariantCulture, out var number) && number >= 1 && number <= PortMax);
        if (!secure || host.Length == 0 || !ported)
        {
            throw Invalid(Constants.InvalidAddressMessage);
        }

        return given;
    }

    private static TimeSpan WaitOf(TimeSpan? given)
    {
        if (given is null)
        {
            return TimeSpan.FromSeconds(Constants.TimeoutSeconds);
        }

        var valid = given.Value > TimeSpan.Zero && given.Value.TotalMilliseconds <= TimeoutMaxMs;
        if (!valid)
        {
            throw Invalid(InvalidTimeout);
        }

        return given.Value;
    }

    private static string Segment(string name, string param, List<KeyValuePair<string, object?>> values)
    {
        var at = values.FindLastIndex(pair => pair.Key == param);
        var value = at < 0 ? null : values[at].Value;
        if (value is null || value is "")
        {
            throw new OpenSendException($"{name} needs {param}.", Constants.MissingParameterCode);
        }

        var text = TextOf(value);
        if (DotSegments.Contains(text))
        {
            throw new OpenSendException($"{name} cannot take . or .. as {param}.", Constants.MissingParameterCode);
        }

        values.RemoveAll(pair => pair.Key == param);
        var encoded = Uri.EscapeDataString(text);
        foreach (var (from, to) in SegmentKept)
        {
            encoded = encoded.Replace(from, to, StringComparison.Ordinal);
        }

        return encoded;
    }

    private static string Query(List<KeyValuePair<string, object?>> values)
    {
        var pairs = new List<string>();
        foreach (var (name, value) in values)
        {
            if (value is null)
            {
                continue;
            }

            var listed = value is not string and not IEnumerable<KeyValuePair<string, object?>> and not IDictionary and not JsonNode and not byte[] and IEnumerable;
            foreach (var item in listed ? ((IEnumerable)value).Cast<object?>() : new[] { value })
            {
                pairs.Add(FormText(name) + "=" + FormText(TextOf(item)));
            }
        }

        return pairs.Count == 0 ? string.Empty : "?" + string.Join("&", pairs);
    }

    private static string FormText(string text)
    {
        var encoded = Uri.EscapeDataString(text);
        foreach (var (from, to) in QueryKept)
        {
            encoded = encoded.Replace(from, to, StringComparison.Ordinal);
        }

        return encoded;
    }

    private static string TextOf(object? value)
    {
        var moment = Json.MomentOf(value);

        return value switch
        {
            null => "null",
            string text => text,
            bool flag => flag ? "true" : "false",
            double number => Json.NumberText(number),
            float number => Json.NumberText(number),
            _ when Json.Whole(value) => Convert.ToString(value, CultureInfo.InvariantCulture) ?? string.Empty,
            _ when moment is not null => Json.Moment(moment.Value),
            JsonValue held when held.TryGetValue<string>(out var text) => text,
            _ => Json.Write(value),
        };
    }

    private static JsonObject Answered(int status, string text, string? requestId, int? retryAfter)
    {
        if (Redirects.Contains(status))
        {
            throw new OpenSendException(Redirected, Constants.UnexpectedCode, status, null, requestId, null);
        }

        if (status < SuccessFrom || status > SuccessTo)
        {
            throw Refusal(text, status, requestId, retryAfter);
        }

        try
        {
            return Json.Parse(text) as JsonObject ?? throw Unexpected(status, requestId, null);
        }
        catch (JsonException error)
        {
            throw Unexpected(status, requestId, error);
        }
    }

    private static OpenSendException Unexpected(int status, string? requestId, Exception? cause) =>
        new(Constants.UnexpectedMessage, Constants.UnexpectedCode, status, null, requestId, cause);

    private static OpenSendException Refusal(string text, int status, string? requestId, int? retryAfter)
    {
        JsonObject? detail = null;
        try
        {
            detail = (Json.Parse(text) as JsonObject)?[Error] as JsonObject;
        }
        catch (JsonException)
        {
            detail = null;
        }

        return new OpenSendException(
            Textual(detail?[ErrorMessage]) ?? Constants.UnexpectedMessage,
            Textual(detail?[ErrorCode]) ?? Constants.UnexpectedCode,
            status,
            Textual(detail?[ErrorType]),
            Textual(detail?[ErrorRequestId]) ?? requestId,
            retryAfter,
            null);
    }

    private static string? Textual(JsonNode? node) =>
        node is JsonValue value && value.TryGetValue<string>(out var text) && text.Length > 0 ? text : null;
}
