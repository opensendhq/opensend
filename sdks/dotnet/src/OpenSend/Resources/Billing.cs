using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Billing : ResourceGroup
{
    internal Billing(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> PlansAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("billing.plans", "GET", "/v1/billing/plans", null, null, null, cancellationToken);

    public Task<JsonObject> CheckoutAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("billing.checkout", "POST", "/v1/billing/checkout", null, input, null, cancellationToken);

    public Task<JsonObject> PortalAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("billing.portal", "POST", "/v1/billing/portal", null, null, null, cancellationToken);

    public Task<JsonObject> InvoicesAsync(CancellationToken cancellationToken = default) =>
        TransmitAsync("billing.invoices", "GET", "/v1/billing/invoices", null, null, null, cancellationToken);
}
