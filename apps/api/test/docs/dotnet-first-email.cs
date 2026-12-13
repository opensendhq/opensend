using OpenSend;

var opensend = new OpenSendClient();

var email = await opensend.Emails.SendAsync(new Body
{
    ["from"] = "Acme <hello@mail.example.com>",
    ["to"] = "ada@example.com",
    ["subject"] = "Your receipt for November",
    ["html"] = "<p>Thanks for your order.</p>",
});

Console.WriteLine($"{email["id"]} {email["status"]}");
