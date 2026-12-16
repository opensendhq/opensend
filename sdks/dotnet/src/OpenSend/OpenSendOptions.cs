namespace OpenSend;

public sealed class OpenSendOptions
{
    public string? ApiKey { get; init; }

    public string? BaseUrl { get; init; }

    public TimeSpan? Timeout { get; init; }

    public int? MaxRetries { get; init; }

    internal Func<string, string?> Environment { get; init; } = System.Environment.GetEnvironmentVariable;
}
