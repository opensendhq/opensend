using OpenSend;

var opensend = new OpenSendClient(new OpenSendOptions
{
    ApiKey = Environment.GetEnvironmentVariable("OPENSEND_API_KEY"),
    BaseUrl = "http://localhost:2222",
    Timeout = TimeSpan.FromSeconds(10),
});
