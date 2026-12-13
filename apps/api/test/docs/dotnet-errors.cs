using OpenSend;

var opensend = new OpenSendClient();

try
{
    await opensend.Domains.CreateAsync(new Body { ["name"] = "mail.example.com" });
}
catch (OpenSendException error) when (error.Code == "domain_taken")
{
    Console.WriteLine($"{error.Message} {error.Status} {error.RequestId}");
}
