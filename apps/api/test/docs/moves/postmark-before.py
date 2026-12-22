import os

import postmark.sync

with postmark.sync.ServerClient(os.environ["POSTMARK_SERVER_TOKEN"]) as client:
    answer = client.outbound.send(
        {
            "sender": "Acme <billing@mail.example.com>",
            "to": "Ada Lovelace <ada@example.com>",
            "reply_to": "support@example.com",
            "subject": "Your receipt for November",
            "html_body": "<p>Thanks for your order.</p>",
            "tag": "receipt",
            "metadata": {"order": "1042"},
            "message_stream": "outbound",
        }
    )

print(answer.message_id)
