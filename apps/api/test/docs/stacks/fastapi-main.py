import os

from fastapi import FastAPI, HTTPException, Request
from opensend import SIGNATURE_HEADER, OpenSend, OpenSendError, verify_webhook

app = FastAPI()
opensend = OpenSend()


@app.post("/api/send")
def send() -> dict[str, str]:
    email = opensend.emails.send(
        {
            "from": "Acme <hello@mail.example.com>",
            "to": "ada@example.com",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
        }
    )
    return {"id": email["id"], "status": email["status"]}


@app.post("/api/webhooks/email")
async def email_webhook(request: Request) -> str:
    try:
        event = verify_webhook(
            await request.body(), request.headers.get(SIGNATURE_HEADER), os.environ["WEBHOOK_SECRET"]
        )
    except OpenSendError as error:
        raise HTTPException(status_code=400, detail=error.message) from error
    if event["type"] == "email.bounced":
        print(event["data"]["emailId"], event["data"]["detail"])
    return "ok"
