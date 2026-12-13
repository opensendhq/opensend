using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Suppressions : ResourceGroup
{
    internal Suppressions(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("suppressions.create", "POST", "/v1/suppressions", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("suppressions.list", "GET", "/v1/suppressions", null, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("suppressions.remove", "DELETE", "/v1/suppressions/:id", id, null, null, cancellationToken);
}
