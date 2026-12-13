using System.Collections;
using System.Diagnostics.CodeAnalysis;

namespace OpenSend;

public sealed class Body : IReadOnlyDictionary<string, object?>
{
    private readonly List<KeyValuePair<string, object?>> entries = new();
    private readonly Dictionary<string, int> positions = new(StringComparer.Ordinal);

    public Body()
    {
    }

    public Body(IEnumerable<KeyValuePair<string, object?>> entries)
    {
        ArgumentNullException.ThrowIfNull(entries);
        foreach (var entry in entries)
        {
            this[entry.Key] = entry.Value;
        }
    }

    public int Count => entries.Count;

    public IEnumerable<string> Keys => entries.Select(entry => entry.Key);

    public IEnumerable<object?> Values => entries.Select(entry => entry.Value);

    public object? this[string key]
    {
        get => positions.TryGetValue(key, out var position) ? entries[position].Value : throw new KeyNotFoundException(key);

        set
        {
            ArgumentNullException.ThrowIfNull(key);
            if (positions.TryGetValue(key, out var position))
            {
                entries[position] = new KeyValuePair<string, object?>(key, value);
                return;
            }

            positions[key] = entries.Count;
            entries.Add(new KeyValuePair<string, object?>(key, value));
        }
    }

    public void Add(string key, object? value)
    {
        ArgumentNullException.ThrowIfNull(key);
        if (positions.ContainsKey(key))
        {
            throw new ArgumentException($"The body holds {key} already.", nameof(key));
        }

        this[key] = value;
    }

    public bool ContainsKey(string key) => positions.ContainsKey(key);

    public bool TryGetValue(string key, [MaybeNullWhen(false)] out object? value)
    {
        if (positions.TryGetValue(key, out var position))
        {
            value = entries[position].Value;
            return true;
        }

        value = null;
        return false;
    }

    public IEnumerator<KeyValuePair<string, object?>> GetEnumerator() => entries.GetEnumerator();

    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}
