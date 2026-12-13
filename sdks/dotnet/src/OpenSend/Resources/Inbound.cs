using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Inbound : ResourceGroup
{
    internal Inbound(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.list", "GET", "/v1/inbound", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.get", "GET", "/v1/inbound/:id", id, null, null, cancellationToken);

    public Task<JsonObject> AttachmentsAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.attachments", "GET", "/v1/inbound/:id/attachments", id, null, null, cancellationToken);

    public Task<JsonObject> AttachmentAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.attachment", "GET", "/v1/inbound/:id/attachments/:attachment", id, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.update", "PATCH", "/v1/inbound/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("inbound.remove", "DELETE", "/v1/inbound/:id", id, null, null, cancellationToken);
}
