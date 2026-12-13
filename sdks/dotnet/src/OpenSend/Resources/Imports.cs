using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Imports : ResourceGroup
{
    internal Imports(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> InspectAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("imports.inspect", "POST", "/v1/imports/inspect", null, input, null, cancellationToken);

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("imports.create", "POST", "/v1/imports", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("imports.get", "GET", "/v1/imports/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("imports.list", "GET", "/v1/imports", null, input, null, cancellationToken);

    public Task<JsonObject> CancelAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("imports.cancel", "POST", "/v1/imports/:id/cancel", id, null, null, cancellationToken);
}
