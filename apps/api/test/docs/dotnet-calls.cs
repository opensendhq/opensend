using OpenSend;

var opensend = new OpenSendClient();

var bounced = await opensend.Emails.ListAsync(new Body { ["status"] = "bounced", ["limit"] = 20 });

var email = await opensend.Emails.GetAsync("em_02");

var moved = await opensend.Emails.UpdateAsync("em_09", new Body { ["scheduledAt"] = "2026-12-05T09:00:00Z" });

var sent = await opensend.Emails.SendAsync(
    new Body
    {
        ["from"] = "Acme <hello@mail.example.com>",
        ["to"] = "ada@example.com",
        ["subject"] = "Your receipt for November",
        ["text"] = "Thanks for your order.",
    },
    idempotencyKey: "receipt-2026-11-ada");

Console.WriteLine($"{bounced["total"]} {email["status"]} {moved["scheduledAt"]} {sent["id"]}");
