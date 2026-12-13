using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class ApiKeys : ResourceGroup
{
    internal ApiKeys(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("apiKeys.create", "POST", "/v1/api-keys", null, input, null, cancellationToken);

    public Task<JsonObject> EnrollAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("apiKeys.enroll", "POST", "/v1/api-keys/enroll", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("apiKeys.list", "GET", "/v1/api-keys", null, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("apiKeys.remove", "DELETE", "/v1/api-keys/:id", id, null, null, cancellationToken);
}
