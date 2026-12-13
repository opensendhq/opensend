using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Methods : ResourceGroup
{
    internal Methods(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("methods.list", "GET", "/v1/methods", null, input, null, cancellationToken);
}
