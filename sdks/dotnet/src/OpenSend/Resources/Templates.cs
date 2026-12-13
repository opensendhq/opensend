using System.Text.Json.Nodes;

namespace OpenSend.Resources;

public sealed class Templates : ResourceGroup
{
    internal Templates(OpenSendClient client)
        : base(client)
    {
    }

    public Task<JsonObject> CreateAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.create", "POST", "/v1/templates", null, input, null, cancellationToken);

    public Task<JsonObject> GetAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.get", "GET", "/v1/templates/:id", id, null, null, cancellationToken);

    public Task<JsonObject> ListAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.list", "GET", "/v1/templates", null, input, null, cancellationToken);

    public Task<JsonObject> UpdateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.update", "PATCH", "/v1/templates/:id", id, input, null, cancellationToken);

    public Task<JsonObject> EditAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.edit", "POST", "/v1/templates/:id/edit", id, input, null, cancellationToken);

    public Task<JsonObject> PublishAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.publish", "POST", "/v1/templates/:id/publish", id, null, null, cancellationToken);

    public Task<JsonObject> TestAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.test", "POST", "/v1/templates/:id/test", id, input, null, cancellationToken);

    public Task<JsonObject> RenderAsync(
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.render", "POST", "/v1/templates/render", null, input, null, cancellationToken);

    public Task<JsonObject> DuplicateAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.duplicate", "POST", "/v1/templates/:id/duplicate", id, input, null, cancellationToken);

    public Task<JsonObject> VersionsAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.versions", "GET", "/v1/templates/:id/versions", id, input, null, cancellationToken);

    public Task<JsonObject> VersionAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.version", "GET", "/v1/templates/:id/versions/:version", id, input, null, cancellationToken);

    public Task<JsonObject> RestoreAsync(
        string id,
        IReadOnlyDictionary<string, object?> input,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.restore", "POST", "/v1/templates/:id/versions/:version/restore", id, input, null, cancellationToken);

    public Task<JsonObject> RemoveAsync(
        string id,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.remove", "DELETE", "/v1/templates/:id", id, null, null, cancellationToken);

    public Task<JsonObject> StartersAsync(
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.starters", "GET", "/v1/template-starters", null, input, null, cancellationToken);

    public Task<JsonObject> StarterAsync(
        string id,
        IReadOnlyDictionary<string, object?>? input = null,
        CancellationToken cancellationToken = default) =>
        TransmitAsync("templates.starter", "GET", "/v1/template-starters/:id", id, input, null, cancellationToken);
}
