using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Broadcasts : ResourceGroup
{
    internal Broadcasts(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.create", "POST", "/v1/broadcasts", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.update", "PATCH", "/v1/broadcasts/:id", id, input, null, cancellationToken);

    public Task<JsonObject> EditAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.edit", "POST", "/v1/broadcasts/:id/edit", id, input, null, cancellationToken);

    public Task<JsonObject> SendAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.send", "POST", "/v1/broadcasts/:id/send", id, input, null, cancellationToken);

    public Task<JsonObject> TestAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.test", "POST", "/v1/broadcasts/:id/test", id, input, null, cancellationToken);

    public Task<JsonObject> DuplicateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.duplicate", "POST", "/v1/broadcasts/:id/duplicate", id, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.get", "GET", "/v1/broadcasts/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.list", "GET", "/v1/broadcasts", null, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("broadcasts.remove", "DELETE", "/v1/broadcasts/:id", id, null, null, cancellationToken);
}
