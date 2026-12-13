using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using OpenSend;
using OpenSend.E2e;

var plan = JsonNode.Parse(await Console.In.ReadToEndAsync())!.AsObject();
var address = Environment.GetEnvironmentVariable("SDK_E2E_URL") ?? string.Empty;
var failures = new List<string>();
var counts = new Dictionary<string, int> { ["methods"] = 0, ["examples"] = 0, ["snippets"] = 0, ["webhooks"] = 0 };
using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(120) };

async Task<string> World(string? method)
{
    using var content = new StringContent(new JsonObject { ["method"] = method }.ToJsonString(), Encoding.UTF8, "application/json");
    using var answer = await http.PostAsync(address + (string)plan["control"]!, content);

    return (string)JsonNode.Parse(await answer.Content.ReadAsStringAsync())!["key"]!;
}

async Task<OpenSendClient> Client(string? method) =>
    new(new OpenSendOptions { ApiKey = await World(method), BaseUrl = address });

static string Pascal(string word) => char.ToUpperInvariant(word[0]) + word[1..];

static object? Plain(JsonNode? node) => node switch
{
    null => null,
    JsonObject map => new Body(map.Select(pair => new KeyValuePair<string, object?>(pair.Key, Plain(pair.Value)))),
    JsonArray items => items.Select(Plain).ToList(),
    JsonValue value when value.TryGetValue<string>(out var text) => text,
    JsonValue value when value.TryGetValue<bool>(out var flag) => flag,
    JsonValue value when value.TryGetValue<long>(out var whole) => whole,
    JsonValue value => value.GetValue<double>(),
    _ => node.ToJsonString(),
};

static string Difference(JsonNode? got, JsonNode? wanted, string path)
{
    if (got is JsonObject had && wanted is JsonObject asked)
    {
        foreach (var key in had.Select(pair => pair.Key).Union(asked.Select(pair => pair.Key)).Order(StringComparer.Ordinal))
        {
            var place = $"{path}.{key}";
            if (!had.ContainsKey(key))
            {
                return $"{place} is missing";
            }

            if (!asked.ContainsKey(key))
            {
                return $"{place} was not expected";
            }

            var found = Difference(had[key], asked[key], place);
            if (found.Length > 0)
            {
                return found;
            }
        }

        return string.Empty;
    }

    if (got is JsonArray held && wanted is JsonArray listed)
    {
        if (held.Count != listed.Count)
        {
            return $"{path} holds {held.Count} items, not {listed.Count}";
        }

        for (var at = 0; at < held.Count; at++)
        {
            var found = Difference(held[at], listed[at], $"{path}[{at}]");
            if (found.Length > 0)
            {
                return found;
            }
        }

        return string.Empty;
    }

    var left = got?.ToJsonString() ?? "null";
    var right = wanted?.ToJsonString() ?? "null";
    var numbers = double.TryParse(left, NumberStyles.Float, CultureInfo.InvariantCulture, out var first)
        && double.TryParse(right, NumberStyles.Float, CultureInfo.InvariantCulture, out var second)
        && first.Equals(second);

    return left == right || numbers ? string.Empty : $"{(path.Length == 0 ? "the answer" : path)} is {left}, not {right}";
}

void Checked(string name, JsonNode? answer, JsonNode? wanted)
{
    var found = Difference(answer, wanted, string.Empty);
    if (found.Length > 0)
    {
        failures.Add($"{name}: {found}");
    }
}

static string Told(Exception error)
{
    var cause = error is TargetInvocationException && error.InnerException is not null ? error.InnerException : error;

    return $"{cause.GetType().Name}: {cause.Message}";
}

foreach (var entry in plan["methods"]!.AsArray())
{
    var method = entry!.AsObject();
    var name = (string)method["name"]!;
    try
    {
        var client = await Client(name);
        var resource = typeof(OpenSendClient).GetProperty(Pascal((string)method["namespace"]!))!.GetValue(client)!;
        var call = resource.GetType().GetMethod(Pascal((string)method["call"]!) + "Async")!;
        var sample = (Body)Plain(method["sample"])!;
        var rest = new Body(sample.Where(pair => !(method["idFirst"]!.GetValue<bool>() && pair.Key == "id")));
        var given = call.GetParameters().Select(parameter => parameter.Name switch
        {
            "id" => sample["id"],
            "input" => rest.Count == 0 && parameter.HasDefaultValue ? null : rest,
            "cancellationToken" => CancellationToken.None,
            _ => null,
        }).ToArray();
        var answer = await (Task<JsonObject>)call.Invoke(resource, given)!;
        Checked(name, answer, method["expected"]);
        counts["methods"]++;
    }
    catch (Exception error)
    {
        failures.Add($"{name}: {Told(error)}");
    }
}

foreach (var entry in plan["methods"]!.AsArray())
{
    var method = entry!.AsObject();
    var name = (string)method["name"]!;
    if (method["example"] is null)
    {
        continue;
    }

    try
    {
        if (!Examples.All.TryGetValue(name, out var example))
        {
            failures.Add($"the example of {name} was not compiled");
            continue;
        }

        Checked($"the example of {name}", await example(await Client(name)), method["expected"]);
        counts["examples"]++;
    }
    catch (Exception error)
    {
        failures.Add($"the example of {name}: {Told(error)}");
    }
}

var delivery = plan["delivery"]!.AsObject();
var shown = Console.Out;
foreach (var entry in plan["snippets"]!.AsArray())
{
    var snippet = entry!.AsObject();
    var name = (string)snippet["name"]!;
    try
    {
        Environment.SetEnvironmentVariable("OPENSEND_API_KEY", await World(null));
        Environment.SetEnvironmentVariable("OPENSEND_API_URL", address);
        Environment.SetEnvironmentVariable("WEBHOOK_SECRET", (string)delivery["secret"]!);
        Environment.SetEnvironmentVariable("DELIVERY_BODY", (string)delivery["body"]!);
        Environment.SetEnvironmentVariable("DELIVERY_SIGNATURE", (string)delivery["fresh"]!);
        using var printed = new StringWriter();
        Console.SetOut(printed);
        try
        {
            await Snippets.All[name]();
        }
        finally
        {
            Console.SetOut(shown);
        }

        var lines = printed.ToString().TrimEnd('\n', '\r').Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(line => line.TrimEnd('\r')).ToList();
        var wanted = snippet["lines"]!.AsArray().Select(line => (string)line!).ToList();
        var alike = lines.Count == wanted.Count && wanted.Select((pattern, at) => Regex.IsMatch(lines[at], $"^(?:{pattern})$")).All(matched => matched);
        if (!alike)
        {
            failures.Add($"{name} printed [{string.Join(" | ", lines)}], not lines like [{string.Join(" | ", wanted)}]");
        }

        counts["snippets"]++;
    }
    catch (Exception error)
    {
        failures.Add($"{name}: {Told(error)}");
    }
}

var body = (string)delivery["body"]!;
var secret = (string)delivery["secret"]!;
var fresh = (string)delivery["fresh"]!;
var signed = (string)delivery["printed"]!;
var signedAt = DateTimeOffset.FromUnixTimeSeconds(delivery["printedAt"]!.GetValue<long>());
var eventId = (string?)JsonNode.Parse(body)!["id"];
foreach (var signature in new[] { signed, fresh })
{
    try
    {
        var verified = signature == signed ? Webhook.Verify(body, signature, secret, now: signedAt) : Webhook.Verify(body, signature, secret);
        if ((string?)verified["id"] != eventId)
        {
            failures.Add($"the delivery {signature} gave the event {verified["id"]}");
        }

        counts["webhooks"]++;
    }
    catch (OpenSendException error)
    {
        failures.Add($"the delivery {signature}: {Told(error)}");
    }
}

try
{
    Webhook.Verify(body + " ", fresh, secret);
    failures.Add("a changed delivery was taken");
}
catch (OpenSendException error)
{
    if (error.Code != "invalid_signature")
    {
        failures.Add($"a changed delivery was refused with {error.Code}");
    }
}

if (Webhook.SignatureHeader != Webhook.SignatureHeader.ToLowerInvariant())
{
    failures.Add($"the signature header {Webhook.SignatureHeader} is not lower case");
}

var summary = new JsonObject();
foreach (var (name, count) in counts)
{
    summary[name] = count;
}

summary["failures"] = new JsonArray(failures.Select(failure => (JsonNode?)JsonValue.Create(failure)).ToArray());
Console.WriteLine(summary.ToJsonString());

return failures.Count == 0 ? 0 : 1;
