using OpenSend;

static string Handle(string body, IReadOnlyDictionary<string, string> headers)
{
    try
    {
        var received = Webhook.Verify(
            body,
            headers.GetValueOrDefault(Webhook.SignatureHeader),
            Environment.GetEnvironmentVariable("WEBHOOK_SECRET"));
        if ((string?)received["type"] == "email.bounced")
        {
            Console.WriteLine($"{received["data"]?["emailId"]} {received["data"]?["detail"]}");
        }

        return "200 ok";
    }
    catch (OpenSendException error)
    {
        return $"400 {error.Message}";
    }
}
