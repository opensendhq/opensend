using System.Runtime.CompilerServices;
using System.Text.Json.Nodes;

namespace OpenSend;

internal static class Paging
{
    private const string Limit = "limit";
    private const string Offset = "offset";
    private const string After = "after";
    private const string Before = "before";
    private const string Cursor = "cursor";
    private const string Items = "data";
    private const string More = "hasMore";
    private const string Following = "next";
    private const string Id = "id";
    private const string NotAList =
        "OpenSendClient.EachAsync takes a list call of the client, such as opensend.Contacts.ListAsync, without before.";

    private static readonly AsyncLocal<List<string[]>?> Listing = new();

    internal static OpenSendException NotAListError() => new(NotAList, Constants.InvalidOptionCode);

    internal static void Listed(string name)
    {
        var waiting = Listing.Value;
        if (waiting is null || waiting.Count > 0)
        {
            return;
        }

        if (!Constants.Lists.TryGetValue(name, out var fields))
        {
            throw NotAListError();
        }

        waiting.Add(fields);
    }

    internal static async IAsyncEnumerable<JsonObject> WalkAsync(
        Func<IReadOnlyDictionary<string, object?>?, CancellationToken, Task<JsonObject>>? list,
        IReadOnlyDictionary<string, object?>? input,
        [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var asked = new Body(input ?? new Body());
        if (list is null || (asked.TryGetValue(Before, out var before) && before is not null))
        {
            throw NotAListError();
        }

        if (!asked.TryGetValue(Limit, out var limit) || limit is null)
        {
            asked[Limit] = Constants.PageLimit;
        }

        var offset = asked.TryGetValue(Offset, out var given) && given is not null ? Convert.ToInt64(given, System.Globalization.CultureInfo.InvariantCulture) : 0L;
        var (page, fields) = await FirstAsync(list, asked, cancellationToken).ConfigureAwait(false);
        while (true)
        {
            var found = (page[Items] as JsonArray)?.OfType<JsonObject>().ToList() ?? new List<JsonObject>();
            foreach (var item in found)
            {
                yield return item;
            }

            if (found.Count == 0)
            {
                yield break;
            }

            if (fields.Contains(Cursor))
            {
                if (Text(page[Following]) is not { Length: > 0 } next)
                {
                    yield break;
                }

                asked[Cursor] = next;
            }
            else if (page[More] is JsonValue more && more.TryGetValue<bool>(out var held) && !held)
            {
                yield break;
            }
            else if (Text(found[^1][Id]) is { } last && fields.Contains(After))
            {
                asked = new Body(asked.Where(entry => entry.Key != Offset));
                asked[After] = last;
            }
            else if (fields.Contains(Offset))
            {
                offset += found.Count;
                asked[Offset] = offset;
            }
            else
            {
                yield break;
            }

            page = await list(new Body(asked), cancellationToken).ConfigureAwait(false);
        }
    }

    private static async Task<(JsonObject Page, string[] Fields)> FirstAsync(
        Func<IReadOnlyDictionary<string, object?>?, CancellationToken, Task<JsonObject>> list,
        Body asked,
        CancellationToken cancellationToken)
    {
        var saved = Listing.Value;
        var waiting = new List<string[]>();
        Listing.Value = waiting;
        JsonObject page;
        try
        {
            page = await list(new Body(asked), cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            Listing.Value = saved;
        }

        if (waiting.Count == 0)
        {
            throw NotAListError();
        }

        return (page, waiting[0]);
    }

    private static string? Text(JsonNode? node) =>
        node is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;
}
