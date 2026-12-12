from opensend import OpenSend

opensend = OpenSend()

email = opensend.emails.send(
    {
        "from": "Acme <hello@mail.example.com>",
        "to": "ada@example.com",
        "subject": "Your receipt for November",
        "html": "<p>Thanks for your order.</p>",
    }
)

print(email["id"], email["status"])
