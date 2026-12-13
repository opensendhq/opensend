using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Account : ResourceGroup
{
    internal Account(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> GetAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("account.get", "GET", "/v1/account", null, null, null, cancellationToken);
}
