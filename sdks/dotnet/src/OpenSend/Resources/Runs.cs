using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Runs : ResourceGroup
{
    internal Runs(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("runs.list", "GET", "/v1/automations/:automationId/runs", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("runs.get", "GET", "/v1/automations/:automationId/runs/:id", id, input, null, cancellationToken);

    public Task<JsonObject> CancelAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("runs.cancel", "POST", "/v1/automations/:automationId/runs/:id/cancel", id, input, null, cancellationToken);

    public Task<JsonObject> RetryAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("runs.retry", "POST", "/v1/automations/:automationId/runs/:id/retry", id, input, null, cancellationToken);
}
