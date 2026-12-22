from opensend import OpenSend

opensend = OpenSend()

email = opensend.emails.send(
    {
        "from": "Acme <billing@mail.example.com>",
        "to": "ada@example.com",
        "replyTo": "support@example.com",
        "subject": "Your receipt for November",
        "html": "<p>Thanks for your order.</p>",
        "tags": {"kind": "receipt", "order": "1042"},
    }
)

print(email["id"])
