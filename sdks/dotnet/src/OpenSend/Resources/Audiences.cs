using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Audiences : ResourceGroup
{
    internal Audiences(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.create", "POST", "/v1/audiences", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.list", "GET", "/v1/audiences", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.get", "GET", "/v1/audiences/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.update", "PATCH", "/v1/audiences/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.remove", "DELETE", "/v1/audiences/:id", id, null, null, cancellationToken);

    public Task<JsonObject> JoinAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.join", "POST", "/v1/audiences/:id/contacts/:contact", id, input, null, cancellationToken);

    public Task<JsonObject> LeaveAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("audiences.leave", "DELETE", "/v1/audiences/:id/contacts/:contact", id, input, null, cancellationToken);
}
