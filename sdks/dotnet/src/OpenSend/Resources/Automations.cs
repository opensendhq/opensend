using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Automations : ResourceGroup
{
    internal Automations(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.create", "POST", "/v1/automations", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.update", "PATCH", "/v1/automations/:id", id, input, null, cancellationToken);

    public Task<JsonObject> PublishAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.publish", "POST", "/v1/automations/:id/publish", id, null, null, cancellationToken);

    public Task<JsonObject> PauseAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.pause", "POST", "/v1/automations/:id/pause", id, input, null, cancellationToken);

    public Task<JsonObject> ResumeAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.resume", "POST", "/v1/automations/:id/resume", id, null, null, cancellationToken);

    public Task<JsonObject> TestAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.test", "POST", "/v1/automations/:id/test", id, input, null, cancellationToken);

    public Task<JsonObject> EnrollAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.enroll", "POST", "/v1/automations/:id/enroll", id, input, null, cancellationToken);

    public Task<JsonObject> DuplicateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.duplicate", "POST", "/v1/automations/:id/duplicate", id, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.get", "GET", "/v1/automations/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.list", "GET", "/v1/automations", null, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.remove", "DELETE", "/v1/automations/:id", id, null, null, cancellationToken);

    public Task<JsonObject> VersionsAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.versions", "GET", "/v1/automations/:id/versions", id, input, null, cancellationToken);

    public Task<JsonObject> VersionAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.version", "GET", "/v1/automations/:id/versions/:version", id, input, null, cancellationToken);

    public Task<JsonObject> RestoreAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.restore", "POST", "/v1/automations/:id/versions/:version/restore", id, input, null, cancellationToken);

    public Task<JsonObject> BackfillAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("automations.backfill", "POST", "/v1/automations/:id/backfill", id, null, null, cancellationToken);
}
