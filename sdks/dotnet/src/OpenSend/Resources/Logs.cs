using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Logs : ResourceGroup
{
    internal Logs(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("logs.list", "GET", "/v1/logs", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("logs.get", "GET", "/v1/logs/:id", id, null, null, cancellationToken);
}
