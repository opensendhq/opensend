"""OpenSend for Python.

Send and receive email, and manage inboxes, broadcasts, contacts, templates,
automations and webhooks, with one typed call for every method an API key may call.
"""

from ._constants import SIGNATURE_HEADER, VERSION
from ._errors import OpenSendError
from ._paging import each
from ._resources import OpenSend
from ._webhooks import WebhookEvent, verify_webhook

__version__ = VERSION

__all__ = [
    "SIGNATURE_HEADER",
    "OpenSend",
    "OpenSendError",
    "WebhookEvent",
    "__version__",
    "each",
    "verify_webhook",
]
