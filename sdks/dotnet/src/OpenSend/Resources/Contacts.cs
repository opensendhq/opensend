using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Contacts : ResourceGroup
{
    internal Contacts(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contacts.create", "POST", "/v1/contacts", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contacts.list", "GET", "/v1/contacts", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contacts.get", "GET", "/v1/contacts/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contacts.update", "PATCH", "/v1/contacts/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contacts.remove", "DELETE", "/v1/contacts/:id", id, null, null, cancellationToken);
}
