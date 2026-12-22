import os

import mailchimp_transactional

mailchimp = mailchimp_transactional.Client(os.environ["MAILCHIMP_TRANSACTIONAL_KEY"])

answer = mailchimp.messages.send(
    {
        "message": {
            "from_name": "Acme",
            "from_email": "billing@mail.example.com",
            "to": [{"name": "Ada Lovelace", "email": "ada@example.com"}],
            "headers": {"Reply-To": "support@example.com"},
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
            "tags": ["receipt"],
            "metadata": {"order": "1042"},
        }
    }
)

print(answer[0]["_id"])
