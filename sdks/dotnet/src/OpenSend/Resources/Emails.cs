using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Emails : ResourceGroup
{
    internal Emails(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> SendAsync(
        IReadOnlyDictionary<string, object?> input,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.send", "POST", "/v1/emails", null, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> BatchAsync(
        IReadOnlyDictionary<string, object?> input,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.batch", "POST", "/v1/emails/batch", null, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.update", "PATCH", "/v1/emails/:id", id, input, null, cancellationToken);

    public Task<JsonObject> CancelAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.cancel", "POST", "/v1/emails/:id/cancel", id, null, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.get", "GET", "/v1/emails/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("emails.list", "GET", "/v1/emails", null, input, null, cancellationToken);
}
