using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Drafts : ResourceGroup
{
    internal Drafts(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.create", "POST", "/v1/drafts", null, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.list", "GET", "/v1/drafts", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.get", "GET", "/v1/drafts/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.update", "PATCH", "/v1/drafts/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.remove", "DELETE", "/v1/drafts/:id", id, null, null, cancellationToken);

    public Task<JsonObject> SendAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.send", "POST", "/v1/drafts/:id/send", id, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> WriteAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("drafts.write", "POST", "/v1/drafts/write", null, input, null, cancellationToken);
}
