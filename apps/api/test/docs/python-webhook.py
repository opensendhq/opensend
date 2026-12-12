import os
from collections.abc import Mapping

from opensend import SIGNATURE_HEADER, OpenSendError, verify_webhook


def handle(body: bytes, headers: Mapping[str, str]) -> tuple[int, str]:
    try:
        event = verify_webhook(body, headers.get(SIGNATURE_HEADER), os.environ["WEBHOOK_SECRET"])
    except OpenSendError as error:
        return 400, error.message
    if event["type"] == "email.bounced":
        print(event["data"]["emailId"], event["data"]["detail"])
    return 200, "ok"
