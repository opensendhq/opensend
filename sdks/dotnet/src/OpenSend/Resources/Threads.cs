using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Threads : ResourceGroup
{
    internal Threads(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.list", "GET", "/v1/threads", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.get", "GET", "/v1/threads/:id", id, null, null, cancellationToken);

    public Task<JsonObject> EmailsAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.emails", "GET", "/v1/threads/:id/emails", id, input, null, cancellationToken);

    public Task<JsonObject> ReplyAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.reply", "POST", "/v1/threads/:id/reply", id, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> ForwardAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        string? idempotencyKey = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.forward", "POST", "/v1/threads/:id/forward", id, input, idempotencyKey, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.update", "PATCH", "/v1/threads/:id", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("threads.remove", "DELETE", "/v1/threads/:id", id, null, null, cancellationToken);
}
