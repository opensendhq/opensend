import os

from django.http import HttpRequest, HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from opensend import SIGNATURE_HEADER, OpenSend, OpenSendError, verify_webhook

opensend = OpenSend()


@require_POST
def send(request: HttpRequest) -> JsonResponse:
    email = opensend.emails.send(
        {
            "from": "Acme <hello@mail.example.com>",
            "to": "ada@example.com",
            "subject": "Your receipt for November",
            "html": "<p>Thanks for your order.</p>",
        }
    )
    return JsonResponse({"id": email["id"], "status": email["status"]})


@csrf_exempt
@require_POST
def email_webhook(request: HttpRequest) -> HttpResponse:
    try:
        event = verify_webhook(
            request.body, request.headers.get(SIGNATURE_HEADER), os.environ["WEBHOOK_SECRET"]
        )
    except OpenSendError as error:
        return HttpResponse(error.message, status=400)
    if event["type"] == "email.bounced":
        print(event["data"]["emailId"], event["data"]["detail"])
    return HttpResponse("ok")
