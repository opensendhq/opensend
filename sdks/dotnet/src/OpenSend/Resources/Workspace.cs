using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Workspace : ResourceGroup
{
    internal Workspace(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> GetAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("workspace.get", "GET", "/v1/workspace", null, null, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("workspace.update", "PATCH", "/v1/workspace", null, input, null, cancellationToken);
}
