using System.Collections.Concurrent;
using System.Net;
using System.Net.Sockets;
using System.Text;

namespace OpenSend.Tests;

internal sealed class KeepAliveServer : IDisposable
{
    private readonly TcpListener listener = new(IPAddress.Loopback, 0);
    private readonly int answered;
    private readonly int perConnection;
    private int connections;

    private KeepAliveServer(int answered, int perConnection)
    {
        this.answered = answered;
        this.perConnection = perConnection;
        listener.Start();
        _ = Task.Run(AcceptAsync);
    }

    public string Url => $"http://127.0.0.1:{((IPEndPoint)listener.LocalEndpoint).Port}";

    public ConcurrentQueue<string> Requests { get; } = new();

    public int Connections => Volatile.Read(ref connections);

    public static async Task Open(Func<KeepAliveServer, Task> body, int answered = int.MaxValue, int perConnection = int.MaxValue)
    {
        using var server = new KeepAliveServer(answered, perConnection);
        await body(server).ConfigureAwait(false);
    }

    public void Dispose() => listener.Stop();

    private async Task AcceptAsync()
    {
        while (true)
        {
            try
            {
                var client = await listener.AcceptTcpClientAsync().ConfigureAwait(false);
                Interlocked.Increment(ref connections);
                _ = Task.Run(() => ServeAsync(client));
            }
            catch (Exception error) when (error is SocketException or ObjectDisposedException or InvalidOperationException)
            {
                return;
            }
        }
    }

    private async Task ServeAsync(TcpClient client)
    {
        using (client)
        using (var reader = new StreamReader(client.GetStream(), Encoding.Latin1))
        {
            for (var served = 0; served < perConnection; served++)
            {
                var line = await reader.ReadLineAsync().ConfigureAwait(false);
                if (string.IsNullOrEmpty(line))
                {
                    return;
                }

                var length = 0;
                for (var header = await reader.ReadLineAsync().ConfigureAwait(false);
                    !string.IsNullOrEmpty(header);
                    header = await reader.ReadLineAsync().ConfigureAwait(false))
                {
                    if (header.StartsWith("content-length:", StringComparison.OrdinalIgnoreCase))
                    {
                        length = int.Parse(header[(header.IndexOf(':') + 1)..]);
                    }
                }

                if (length > 0)
                {
                    await reader.ReadBlockAsync(new char[length]).ConfigureAwait(false);
                }

                var parts = line.Split(' ');
                Requests.Enqueue($"{parts[0]} {parts[1]}");
                if (Requests.Count > answered)
                {
                    return;
                }

                var body = $"{{\"path\":\"{parts[1]}\"}}";
                await client.GetStream()
                    .WriteAsync(Encoding.UTF8.GetBytes($"HTTP/1.1 200 OK\r\nContent-Length: {body.Length}\r\n\r\n{body}"))
                    .ConfigureAwait(false);
            }
        }
    }
}
