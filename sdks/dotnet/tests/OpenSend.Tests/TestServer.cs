using System.Net;
using System.Net.Sockets;
using System.Text;

namespace OpenSend.Tests;

internal sealed record Reply(int Status, string Body, IReadOnlyDictionary<string, string> Headers, int DelayMs);

internal sealed record Seen(string Verb, string Path, IReadOnlyDictionary<string, string> Headers, string Body);

internal sealed class TestServer : IDisposable
{
    private readonly TcpListener listener = new(IPAddress.Loopback, 0);
    private readonly Queue<Reply> replies;
    private readonly List<Seen> seen = new();
    private readonly object gate = new();

    private TestServer(IEnumerable<Reply> given)
    {
        replies = new Queue<Reply>(given);
        listener.Start();
        _ = Task.Run(ServeAsync);
    }

    internal string Url => $"http://127.0.0.1:{((IPEndPoint)listener.LocalEndpoint).Port}";

    internal IReadOnlyList<Seen> Seen
    {
        get
        {
            lock (gate)
            {
                return seen.ToList();
            }
        }
    }

    internal static async Task Open(IEnumerable<Reply> replies, Func<TestServer, Task> body)
    {
        using var server = new TestServer(replies);
        await body(server).ConfigureAwait(false);
    }

    internal static Reply Answer(int status, string body) => new(status, body, new Dictionary<string, string>(), 0);

    internal static Reply Answer(int status, string body, IReadOnlyDictionary<string, string> headers, int delayMs) =>
        new(status, body, headers, delayMs);

    internal static Reply Json(object? value, int status = 200) =>
        new(status, OpenSend.Json.Write(value), new Dictionary<string, string>(), 0);

    internal static string ClosedPort()
    {
        var probe = new TcpListener(IPAddress.Loopback, 0);
        probe.Start();
        var port = ((IPEndPoint)probe.LocalEndpoint).Port;
        probe.Stop();

        return $"http://127.0.0.1:{port}";
    }

    public void Dispose() => listener.Stop();

    private async Task ServeAsync()
    {
        while (true)
        {
            TcpClient client;
            try
            {
                client = await listener.AcceptTcpClientAsync().ConfigureAwait(false);
            }
            catch (Exception error) when (error is SocketException or ObjectDisposedException or InvalidOperationException)
            {
                return;
            }

            try
            {
                using (client)
                {
                    await AnswerAsync(client).ConfigureAwait(false);
                }
            }
            catch (IOException)
            {
                continue;
            }
        }
    }

    private async Task AnswerAsync(TcpClient client)
    {
        var stream = client.GetStream();
        var line = LineOf(stream);
        if (line.Length == 0)
        {
            return;
        }

        var parts = line.Split(' ');
        var headers = new Dictionary<string, string>();
        for (var header = LineOf(stream); header.Length > 0; header = LineOf(stream))
        {
            var mark = header.IndexOf(':');
            headers[header[..mark].ToLowerInvariant()] = header[(mark + 1)..].Trim();
        }

        var length = headers.TryGetValue("content-length", out var held) ? int.Parse(held) : 0;
        var bytes = new byte[length];
        var read = 0;
        while (read < length)
        {
            var got = await stream.ReadAsync(bytes.AsMemory(read, length - read)).ConfigureAwait(false);
            if (got == 0)
            {
                break;
            }

            read += got;
        }

        Reply reply;
        lock (gate)
        {
            seen.Add(new Seen(parts[0], parts[1], headers, Encoding.UTF8.GetString(bytes, 0, read)));
            reply = replies.Count == 0 ? Answer(200, "{}") : replies.Dequeue();
        }

        if (reply.DelayMs > 0)
        {
            await Task.Delay(reply.DelayMs).ConfigureAwait(false);
        }

        var payload = Encoding.UTF8.GetBytes(reply.Body);
        var head = new StringBuilder($"HTTP/1.1 {reply.Status} Reply\r\n");
        foreach (var (name, value) in reply.Headers)
        {
            head.Append(name).Append(": ").Append(value).Append("\r\n");
        }

        head.Append("Content-Length: ").Append(payload.Length).Append("\r\nConnection: close\r\n\r\n");
        await stream.WriteAsync(Encoding.UTF8.GetBytes(head.ToString())).ConfigureAwait(false);
        await stream.WriteAsync(payload).ConfigureAwait(false);
        await stream.FlushAsync().ConfigureAwait(false);
    }

    private static string LineOf(NetworkStream stream)
    {
        var line = new List<byte>();
        for (var read = stream.ReadByte(); read >= 0 && read != '\n'; read = stream.ReadByte())
        {
            if (read != '\r')
            {
                line.Add((byte)read);
            }
        }

        return Encoding.UTF8.GetString(line.ToArray());
    }
}
