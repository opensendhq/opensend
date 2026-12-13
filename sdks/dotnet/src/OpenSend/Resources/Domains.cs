using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Domains : ResourceGroup
{
    internal Domains(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.create", "POST", "/v1/domains", null, input, null, cancellationToken);

    public Task<JsonObject> VerifyAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.verify", "POST", "/v1/domains/:id/verify", id, null, null, cancellationToken);

    public Task<JsonObject> ConnectionsAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.connections", "GET", "/v1/domains/connections", null, null, null, cancellationToken);

    public Task<JsonObject> ConnectAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.connect", "POST", "/v1/domains/connections", null, null, null, cancellationToken);

    public Task<JsonObject> DisconnectAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.disconnect", "DELETE", "/v1/domains/connections/:id", id, null, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.get", "GET", "/v1/domains/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.list", "GET", "/v1/domains", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.update", "PATCH", "/v1/domains/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.remove", "DELETE", "/v1/domains/:id", id, null, null, cancellationToken);

    public Task<JsonObject> DnsAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.dns", "GET", "/v1/domains/:id/dns", id, null, null, cancellationToken);

    public Task<JsonObject> PublishAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("domains.publish", "POST", "/v1/domains/:id/publish", id, input, null, cancellationToken);
}
