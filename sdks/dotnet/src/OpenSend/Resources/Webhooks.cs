using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Webhooks : ResourceGroup
{
    internal Webhooks(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.create", "POST", "/v1/webhooks", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.list", "GET", "/v1/webhooks", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.update", "PATCH", "/v1/webhooks/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.remove", "DELETE", "/v1/webhooks/:id", id, null, null, cancellationToken);

    public Task<JsonObject> TestAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.test", "POST", "/v1/webhooks/:id/test", id, null, null, cancellationToken);

    public Task<JsonObject> DeliveriesAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.deliveries", "GET", "/v1/webhooks/:id/deliveries", id, input, null, cancellationToken);

    public Task<JsonObject> RedeliverAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("webhooks.redeliver", "POST", "/v1/webhooks/:id/deliveries/:deliveryId/redeliver", id, input, null, cancellationToken);
}
