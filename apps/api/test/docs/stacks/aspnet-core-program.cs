using OpenSend;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(_ => new OpenSendClient());

var app = builder.Build();

app.MapPost("/api/send", async (OpenSendClient opensend, CancellationToken stopping) =>
{
    var email = await opensend.Emails.SendAsync(
        new Body
        {
            ["from"] = "Acme <hello@mail.example.com>",
            ["to"] = "ada@example.com",
            ["subject"] = "Your receipt for November",
            ["html"] = "<p>Thanks for your order.</p>",
        },
        cancellationToken: stopping);

    return Results.Json(new { id = (string?)email["id"], status = (string?)email["status"] });
});

app.MapPost("/api/webhooks/email", async (HttpRequest request, ILogger<Program> logger) =>
{
    using var reader = new StreamReader(request.Body);
    var body = await reader.ReadToEndAsync();

    try
    {
        var received = Webhook.Verify(
            body,
            request.Headers[Webhook.SignatureHeader],
            Environment.GetEnvironmentVariable("WEBHOOK_SECRET"));
        if ((string?)received["type"] == "email.bounced")
        {
            logger.LogInformation("{Bounce}", received["data"]?.ToJsonString());
        }

        return Results.Text("ok");
    }
    catch (OpenSendException error)
    {
        return Results.Text(error.Message, statusCode: 400);
    }
});

app.Run();
