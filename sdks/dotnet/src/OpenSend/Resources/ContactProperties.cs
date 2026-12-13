using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class ContactProperties : ResourceGroup
{
    internal ContactProperties(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contactProperties.create", "POST", "/v1/contact-properties", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contactProperties.list", "GET", "/v1/contact-properties", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contactProperties.get", "GET", "/v1/contact-properties/:id", id, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contactProperties.update", "PATCH", "/v1/contact-properties/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("contactProperties.remove", "DELETE", "/v1/contact-properties/:id", id, null, null, cancellationToken);
}
