"""What the SDK shares with the API and the TypeScript SDK.

Generated from them. Do not edit it by hand.
"""

NAME = "OpenSend"
VERSION = "1.5.0"
AGENT = "opensend-python/1.5.0"
DEFAULT_URL = "https://api.opensend.sh"
KEY_ENV = "OPENSEND_API_KEY"
URL_ENV = "OPENSEND_API_URL"
SIGNATURE_HEADER = "opensend-signature"
REQUEST_ID_HEADER = "x-request-id"
IDEMPOTENCY_HEADER = "idempotency-key"
TIMEOUT_SECONDS = 30
TOLERANCE_SECONDS = 300
RETRIES_MAX = 10
RETRY_BASE_SECONDS = 0.5
RETRY_WAIT_MAX_SECONDS = 30
RETRY_AFTER_HEADER = "retry-after"
RETRY_STATUSES = (429, 500, 502, 503, 504)
RATE_LIMITED = 429
SAFE_VERBS = ("GET",)
PAGE_LIMIT = 100
MISSING_KEY_CODE = "missing_api_key"
MISSING_PARAMETER_CODE = "missing_parameter"
NETWORK_CODE = "network_error"
TIMEOUT_CODE = "timeout"
UNEXPECTED_CODE = "unexpected_response"
INVALID_SIGNATURE_CODE = "invalid_signature"
INVALID_OPTION_CODE = "invalid_option"
BROWSER_CODE = "browser_refused"
NETWORK_MESSAGE = "The API could not be reached."
TIMEOUT_MESSAGE = "The API did not answer in time."
UNEXPECTED_MESSAGE = "The API answered with something unexpected."
INVALID_ADDRESS_MESSAGE = "Give the API an address that starts with https://, or http:// on this computer."
INVALID_KEY_MESSAGE = "The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard."
BROWSER_MESSAGE = "The SDK runs on a server. In a web page anyone could read your API key, so call your own server from the page and the SDK from there."
NO_SECRET_MESSAGE = "No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint."
SIGNATURE_MISSING_MESSAGE = "The webhook has no signature, or one that cannot be read."
SIGNATURE_OLD_MESSAGE = "The webhook is too old, or the clocks are too far apart."
SIGNATURE_WRONG_MESSAGE = "The signature does not match: the secret is wrong or the body was changed."
SIGNATURE_BODY_MESSAGE = "The webhook body is not the JSON of an event."
LISTS = {
    "emails.list": ("limit", "offset", "after", "before"),
    "broadcasts.list": ("limit", "offset", "after", "before"),
    "audiences.list": ("limit", "offset", "after", "before"),
    "templates.list": ("limit", "offset", "after", "before"),
    "templates.versions": ("limit", "offset"),
    "templates.starters": ("limit", "offset"),
    "automations.list": ("limit", "offset", "after", "before"),
    "automations.versions": ("limit", "offset"),
    "runs.list": ("limit", "offset", "after", "before"),
    "events.list": ("limit", "offset", "after", "before"),
    "domains.list": ("limit", "offset", "after", "before"),
    "api_keys.list": ("limit", "offset", "after", "before"),
    "webhooks.list": ("limit", "offset", "after", "before"),
    "webhooks.deliveries": ("limit", "offset", "after", "before"),
    "imports.list": ("limit", "offset", "after", "before"),
    "images.list": ("limit", "offset", "after", "before"),
    "contacts.list": ("limit", "offset", "after", "before"),
    "contact_properties.list": ("limit", "offset", "after", "before"),
    "topics.list": ("limit", "offset", "after", "before"),
    "suppressions.list": ("limit", "cursor"),
    "inbound.list": ("limit", "offset", "after", "before"),
    "inboxes.list": ("limit", "offset", "after", "before"),
    "threads.list": ("limit", "offset", "after", "before"),
    "threads.emails": ("limit", "offset", "after", "before"),
    "drafts.list": ("limit", "offset", "after", "before"),
    "logs.list": ("limit", "offset", "after", "before"),
    "members.list": ("limit", "offset", "after", "before"),
}
