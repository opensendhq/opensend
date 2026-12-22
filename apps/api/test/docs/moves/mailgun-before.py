import os

from mailgun import Client

with Client(auth=("api", os.environ["MAILGUN_API_KEY"])) as mailgun:
    answer = mailgun.messages.create(
        domain="mail.example.com",
        data={
            "from": "Acme <billing@mail.example.com>",
            "to": "Ada Lovelace <ada@example.com>",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
            "h:Reply-To": "support@example.com",
            "o:tag": ["receipt"],
            "v:order": "1042",
        },
    )

print(answer.json()["id"])
