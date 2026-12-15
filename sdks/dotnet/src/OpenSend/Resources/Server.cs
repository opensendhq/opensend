using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Server : ResourceGroup
{
    internal Server(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> GetAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("server.get", "GET", "/v1/server", null, null, null, cancellationToken);

    public Task<JsonObject> InspectAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("server.inspect", "GET", "/v1/server/sending", null, null, null, cancellationToken);
}
