import os

from flask import Flask, jsonify, request
from opensend import SIGNATURE_HEADER, OpenSend, OpenSendError, verify_webhook

app = Flask(__name__)
opensend = OpenSend()


@app.post("/api/send")
def send():
    email = opensend.emails.send(
        {
            "from": "Acme <hello@mail.example.com>",
            "to": "ada@example.com",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
        }
    )
    return jsonify(id=email["id"], status=email["status"])


@app.post("/api/webhooks/email")
def email_webhook():
    try:
        event = verify_webhook(
            request.get_data(), request.headers.get(SIGNATURE_HEADER), os.environ["WEBHOOK_SECRET"]
        )
    except OpenSendError as error:
        return error.message, 400
    if event["type"] == "email.bounced":
        app.logger.info("%s %s", event["data"]["emailId"], event["data"]["detail"])
    return "ok"
