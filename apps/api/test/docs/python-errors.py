from opensend import OpenSend, OpenSendError

opensend = OpenSend()

try:
    opensend.domains.create({"name": "mail.example.com"})
except OpenSendError as error:
    if error.code != "domain_taken":
        raise
    print(error.message, error.status, error.request_id)
