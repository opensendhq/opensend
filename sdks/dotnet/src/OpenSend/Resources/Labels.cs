using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Labels : ResourceGroup
{
    internal Labels(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("labels.create", "POST", "/v1/inboxes/:id/labels", id, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("labels.update", "PATCH", "/v1/inboxes/:id/labels/:label", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("labels.remove", "DELETE", "/v1/inboxes/:id/labels/:label", id, input, null, cancellationToken);
}
