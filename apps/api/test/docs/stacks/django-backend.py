import base64
from collections.abc import Iterable, Sequence
from email.utils import getaddresses

from django.core.mail import EmailMessage, EmailMultiAlternatives
from django.core.mail.backends.base import BaseEmailBackend
from opensend import OpenSend, OpenSendError


def bare(addresses: Iterable[str]) -> list[str]:
    return [address for _, address in getaddresses(list(addresses))]


class EmailBackend(BaseEmailBackend):
    def __init__(self, fail_silently: bool = False, **options: object) -> None:
        super().__init__(**options)
        self.fail_silently = fail_silently
        self.client = OpenSend()

    def send_messages(self, email_messages: Sequence[EmailMessage]) -> int:
        sent = 0
        for message in email_messages:
            if not message.recipients():
                continue
            try:
                self.client.emails.send(self.input_of(message))
                sent += 1
            except OpenSendError:
                if not self.fail_silently:
                    raise
        return sent

    def input_of(self, message: EmailMessage) -> dict[str, object]:
        body = {"html" if message.content_subtype == "html" else "text": message.body}
        if isinstance(message, EmailMultiAlternatives):
            body |= {"html": part.content for part in message.alternatives if part.mimetype == "text/html"}
        given = {
            "from": message.from_email,
            "to": bare(message.to),
            "cc": bare(message.cc),
            "bcc": bare(message.bcc),
            "replyTo": next(iter(bare(message.reply_to)), None),
            "subject": message.subject,
            "headers": message.extra_headers,
            "attachments": [self.file_of(part) for part in message.attachments],
            **body,
        }
        return {name: value for name, value in given.items() if value}

    def file_of(self, part: tuple[str, bytes | str, str]) -> dict[str, str]:
        name, content, kind = part
        data = content.encode() if isinstance(content, str) else content
        return {"filename": name, "content": base64.b64encode(data).decode(), "contentType": kind}
