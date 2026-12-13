using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Images : ResourceGroup
{
    internal Images(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> AddAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("images.add", "POST", "/v1/images", null, input, null, cancellationToken);

    public Task<JsonObject> UploadAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("images.upload", "POST", "/v1/images/upload", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("images.list", "GET", "/v1/images", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("images.get", "GET", "/v1/images/:id", id, null, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("images.remove", "DELETE", "/v1/images/:id", id, null, null, cancellationToken);
}
