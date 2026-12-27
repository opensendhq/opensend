using System.Net;
using System.Net.Sockets;
using static OpenSend.Tests.Suite;

namespace OpenSend.Tests;

internal static class ConnectionsTests
{
    private static readonly Body Mail = new() { ["from"] = "a@example.com", ["to"] = "b@example.com", ["subject"] = "Hi" };

    private static readonly Dictionary<string, Func<OpenSendClient, Task>> Changes = new()
    {
        ["a send"] = client => client.Emails.SendAsync(Mail),
        ["a send with a key"] = client => client.Emails.SendAsync(Mail, idempotencyKey: "once"),
        ["a change"] = client => client.Webhooks.UpdateAsync("wh_1", new Body { ["enabled"] = false }),
        ["a removal"] = client => client.Webhooks.RemoveAsync("wh_1"),
    };

    private static OpenSendClient Client(KeepAliveServer server) =>
        new(new OpenSendOptions { ApiKey = ClientTests.Key, BaseUrl = server.Url });

    internal static void Register()
    {
        Test("every client shares one connection", () => KeepAliveServer.Open(async server =>
        {
            for (var made = 0; made < 3; made++)
            {
                var client = Client(server);
                await client.Emails.GetAsync("em_1");
                foreach (var change in Changes.Values)
                {
                    await change(client);
                }
            }

            Same(new[] { 15, 1 }, new[] { server.Requests.Count, server.Connections });
        }));

        Test("a change on a connection that drops is never sent again", async () =>
        {
            foreach (var (name, change) in Changes)
            {
                await KeepAliveServer.Open(
                    async server =>
                    {
                        var client = Client(server);
                        await client.Workspace.GetAsync();
                        var error = await Refused(() => change(client));
                        Same("network_error", error.Code, name);
                        Same(new[] { 2, 1 }, new[] { server.Requests.Count, server.Connections }, name);
                    },
                    answered: 1);
            }
        });

        Test("a connection the server closed is not used again", () => KeepAliveServer.Open(
            async server =>
            {
                var client = Client(server);
                foreach (var change in Changes.Values)
                {
                    await change(client);
                    await Task.Delay(30);
                }

                Same(new[] { 4, 4 }, new[] { server.Requests.Count, server.Connections });
            },
            perConnection: 1));

        Test("a call after one that ran out of time opens a connection of its own", async () =>
        {
            var silent = new TcpListener(IPAddress.Loopback, 0);
            silent.Start();
            var accepted = new List<TcpClient>();
            _ = Task.Run(async () =>
            {
                while (true)
                {
                    accepted.Add(await silent.AcceptTcpClientAsync());
                }
            });
            var client = new OpenSendClient(new OpenSendOptions
            {
                ApiKey = ClientTests.Key,
                BaseUrl = $"https://127.0.0.1:{((IPEndPoint)silent.LocalEndpoint).Port}",
                Timeout = TimeSpan.FromMilliseconds(300),
            });
            for (var asked = 1; asked <= 3; asked++)
            {
                var error = await Refused(() => client.Emails.SendAsync(Mail));
                Same(new object[] { "timeout", asked }, new object[] { error.Code, accepted.Count });
            }

            silent.Stop();
            accepted.ForEach(held => held.Dispose());
        });
    }
}
