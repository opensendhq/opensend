using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Inboxes : ResourceGroup
{
    internal Inboxes(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inboxes.create", "POST", "/v1/inboxes", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inboxes.list", "GET", "/v1/inboxes", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inboxes.get", "GET", "/v1/inboxes/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inboxes.update", "PATCH", "/v1/inboxes/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inboxes.remove", "DELETE", "/v1/inboxes/:id", id, null, null, cancellationToken);
}
