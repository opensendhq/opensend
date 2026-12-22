from opensend import OpenSend

opensend = OpenSend()

opensend.contacts.create(
    {"email": "ada@example.com", "firstName": "Ada", "properties": {"plan": "pro"}}
)

opensend.events.send(
    {"name": "order_paid", "email": "ada@example.com", "data": {"total": 42}}
)

email = opensend.emails.send(
    {
        "from": "Acme <billing@mail.example.com>",
        "to": "ada@example.com",
        "template": {"id": "receipt", "variables": {"name": "Ada", "order": "1042"}},
    }
)

print(email["id"])
