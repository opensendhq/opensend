using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Ask : ResourceGroup
{
    internal Ask(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> SendAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("ask.send", "POST", "/v1/ask", null, input, null, cancellationToken);
}
