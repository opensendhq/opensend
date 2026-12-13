using System.Reflection;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using static OpenSend.Tests.Suite;

namespace OpenSend.Tests;

internal static class PackageTests
{
    private static string ValueOf(string manifest, string tag)
    {
        var found = Regex.Match(manifest, $"<{Regex.Escape(tag)}>([^<]*)</{Regex.Escape(tag)}>");

        return found.Success ? found.Groups[1].Value : string.Empty;
    }

    internal static void Register(string root)
    {
        var source = Path.Combine(root, "src", "OpenSend");

        Test("the manifest names the package, its framework and nothing else to install", () =>
        {
            var manifest = File.ReadAllText(Path.Combine(source, "OpenSend.csproj"));
            Same("OpenSend", ValueOf(manifest, "PackageId"));
            Same(Constants.Version, ValueOf(manifest, "Version"));
            Same("net8.0", ValueOf(manifest, "TargetFramework"));
            Same("MIT", ValueOf(manifest, "PackageLicenseExpression"));
            Lacks("<PackageReference", manifest);
            Truthy(Regex.IsMatch(Constants.Version, "^\\d+\\.\\d+\\.\\d+$"), "the version is not three numbers");
            Same(Constants.Version, OpenSendClient.Version);
            Same("opensend-dotnet/" + Constants.Version, Constants.Agent);
        });

        Test("holds what it names", () =>
        {
            foreach (var held in new[] { typeof(OpenSendClient), typeof(OpenSendOptions), typeof(Body), typeof(OpenSendException), typeof(ResourceGroup), typeof(Webhook) })
            {
                Truthy(held.IsPublic, held.Name + " is not public");
            }

            foreach (var kept in new[] { typeof(Constants), typeof(OpenSend.Json) })
            {
                Truthy(!kept.IsPublic, kept.Name + " is public");
            }

            Same("OpenSend", typeof(OpenSendClient).Namespace);
            Same(0, typeof(OpenSendClient).Assembly.GetReferencedAssemblies().Count(name => !name.Name!.StartsWith("System", StringComparison.Ordinal)));
        });

        Test("every group is a property of the client and every call a method of its group", () =>
        {
            var client = new OpenSendClient(new OpenSendOptions { ApiKey = "os_test_key", BaseUrl = "https://mail.example.com" });
            var groups = typeof(OpenSendClient).GetProperties().Where(property => typeof(ResourceGroup).IsAssignableFrom(property.PropertyType)).ToList();
            Truthy(groups.Count > 20, $"the client holds {groups.Count} groups");
            var calls = 0;
            foreach (var group in groups)
            {
                var held = group.GetValue(client);
                Truthy(held is ResourceGroup, group.Name + " is not a group");
                Same("OpenSend.Resources", group.PropertyType.Namespace);
                Truthy(group.PropertyType.IsSealed, group.Name + " can be extended");
                Same(0, group.PropertyType.GetConstructors().Length);
                foreach (var call in group.PropertyType.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly))
                {
                    Same(typeof(Task<JsonObject>), call.ReturnType, call.Name);
                    Truthy(call.Name.EndsWith("Async", StringComparison.Ordinal), call.Name + " does not end in Async");
                    Same(typeof(CancellationToken), call.GetParameters()[^1].ParameterType, call.Name);
                    calls++;
                }
            }

            Truthy(calls > 130, $"the groups hold {calls} calls");
        });

        Test("every file of the sources is one type named after it, with no comment", () =>
        {
            var files = Directory.GetFiles(source, "*.cs", SearchOption.AllDirectories)
                .Where(file => !file.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}") && !file.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}"))
                .ToList();
            Truthy(files.Count > 30, $"the sources hold {files.Count} files");
            foreach (var file in files)
            {
                var text = File.ReadAllText(file);
                var name = Path.GetFileNameWithoutExtension(file).Split('.')[0];
                Truthy(Regex.IsMatch(text, $"(class|record|struct|interface) {Regex.Escape(name)}\\b"), file + " does not declare " + name);
                Truthy(Regex.IsMatch(text, "^namespace OpenSend(\\.Resources)?;$", RegexOptions.Multiline), file + " names another namespace");
                Truthy(!text.Contains("/*", StringComparison.Ordinal) && !Regex.IsMatch(text, "(^|\\s)//", RegexOptions.Multiline), file + " holds a comment");
            }
        });
    }
}
