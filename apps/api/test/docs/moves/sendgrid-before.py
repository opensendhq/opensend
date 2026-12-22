import os

from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Category, CustomArg, Mail

message = Mail(
    from_email=("billing@mail.example.com", "Acme"),
    to_emails=("ada@example.com", "Ada Lovelace"),
    subject="Your receipt for November",
    html_content="<p>Thanks for your order.</p>",
)
message.reply_to = "support@example.com"
message.category = Category("receipt")
message.custom_arg = CustomArg("order", "1042")

sendgrid = SendGridAPIClient(os.environ["SENDGRID_API_KEY"])
answer = sendgrid.send(message)

print(answer.headers["X-Message-Id"])
