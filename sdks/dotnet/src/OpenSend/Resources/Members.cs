using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Members : ResourceGroup
{
    internal Members(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> InviteAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("members.invite", "POST", "/v1/members", null, input, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("members.list", "GET", "/v1/members", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("members.update", "PATCH", "/v1/members/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("members.remove", "DELETE", "/v1/members/:id", id, null, null, cancellationToken);
}
