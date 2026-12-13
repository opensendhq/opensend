using System.Text.Json.Nodes;

namespace OpenSend;

public abstract class ResourceGroup
{
    private readonly OpenSendClient client;

    private protected ResourceGroup(OpenSendClient client)
    {
        this.client = client;
    }

    private protected Task<JsonObject> TransmitAsync(
        string name,
        string verb,
        string path,
        string? id,
        IReadOnlyDictionary<string, object?>? input,
        string? idempotencyKey,
        CancellationToken cancellationToken) =>
        client.TransmitAsync(name, verb, path, id, input, idempotencyKey, cancellationToken);
}
