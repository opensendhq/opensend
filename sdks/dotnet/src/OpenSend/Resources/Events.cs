using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Events : ResourceGroup
{
    internal Events(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> SendAsync(
        IReadOnlyDictionary<string, object?> input,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.send", "POST", "/v1/events/send", null, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.create", "POST", "/v1/events", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.list", "GET", "/v1/events", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.get", "GET", "/v1/events/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.update", "PATCH", "/v1/events/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("events.remove", "DELETE", "/v1/events/:id", id, null, null, cancellationToken);
}
