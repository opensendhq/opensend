using System.Text.Json.Nodes;

namespace OpenSend.Tests;

internal static class Suite
{
    private static readonly List<(string Name, Func<Task> Body)> Tests = new();
    private static readonly List<string> Failures = new();
    private static int assertions;

    internal static void Test(string name, Func<Task> body) => Tests.Add((name, body));

    internal static void Test(string name, Action body) =>
        Tests.Add((name, () =>
        {
            body();
            return Task.CompletedTask;
        }));

    internal static void Same(object? wanted, object? got, string about = "")
    {
        assertions++;
        if (!Alike(wanted, got))
        {
            throw new InvalidOperationException($"{about} wanted {Shown(wanted)}, got {Shown(got)}");
        }
    }

    internal static void Holds(string part, string? text)
    {
        assertions++;
        if (text is null || !text.Contains(part, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"wanted {part} in {text}");
        }
    }

    internal static void Lacks(string part, string? text)
    {
        assertions++;
        if (text is not null && text.Contains(part, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"found {part} in {text}");
        }
    }

    internal static void Truthy(bool held, string about)
    {
        assertions++;
        if (!held)
        {
            throw new InvalidOperationException(about);
        }
    }

    internal static async Task<OpenSendException> Refused(Func<Task> body)
    {
        try
        {
            await body().ConfigureAwait(false);
        }
        catch (OpenSendException error)
        {
            return error;
        }

        throw new InvalidOperationException("wanted an error, and the call went through");
    }

    internal static OpenSendException Refused(Action body)
    {
        try
        {
            body();
        }
        catch (OpenSendException error)
        {
            return error;
        }

        throw new InvalidOperationException("wanted an error, and the call went through");
    }

    internal static string CodeOf(Action body)
    {
        try
        {
            body();
        }
        catch (OpenSendException error)
        {
            return error.Code;
        }

        return string.Empty;
    }

    internal static async Task<int> Report()
    {
        foreach (var (name, body) in Tests)
        {
            try
            {
                await body().ConfigureAwait(false);
            }
            catch (Exception error)
            {
                Failures.Add($"{name}: {error.GetType().Name}: {error.Message}");
                Console.WriteLine($"failed: {name}");
            }
        }

        foreach (var failure in Failures)
        {
            Console.WriteLine(failure);
        }

        Console.WriteLine($"{Tests.Count} runs, {assertions} assertions, {Failures.Count} failures");

        return Failures.Count == 0 ? 0 : 1;
    }

    private static string Shown(object? value) => value switch
    {
        null => "null",
        JsonNode node => node.ToJsonString(),
        string text => text,
        System.Collections.IEnumerable items => "[" + string.Join(", ", items.Cast<object?>().Select(Shown)) + "]",
        _ => value.ToString() ?? string.Empty,
    };

    private static bool Alike(object? wanted, object? got)
    {
        if (wanted is JsonNode || got is JsonNode)
        {
            return JsonNode.DeepEquals(wanted as JsonNode, got as JsonNode);
        }

        if (wanted is string || got is string)
        {
            return Equals(wanted, got);
        }

        if (wanted is System.Collections.IEnumerable left && got is System.Collections.IEnumerable right)
        {
            var first = left.Cast<object?>().ToList();
            var second = right.Cast<object?>().ToList();

            return first.Count == second.Count && first.Zip(second).All(pair => Alike(pair.First, pair.Second));
        }

        return Equals(wanted, got);
    }
}
