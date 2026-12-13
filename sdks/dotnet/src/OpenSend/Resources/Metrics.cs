using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Metrics : ResourceGroup
{
    internal Metrics(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> GetAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("metrics.get", "GET", "/v1/metrics", null, input, null, cancellationToken);

    public Task<JsonObject> InspectAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("metrics.inspect", "GET", "/v1/metrics/statistics", null, input, null, cancellationToken);
}
