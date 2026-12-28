using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Notes : ResourceGroup
{
    internal Notes(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("notes.create", "POST", "/v1/threads/:id/notes", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("notes.remove", "DELETE", "/v1/threads/:id/notes/:note", id, input, null, cancellationToken);
}
