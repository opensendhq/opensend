"""Checking the signature of a webhook delivery."""

from __future__ import annotations

import hashlib
import hmac
import json
import math
import time
from typing import Any, TypedDict

from ._constants import (
    INVALID_OPTION_CODE,
    INVALID_SIGNATURE_CODE,
    NO_SECRET_MESSAGE,
    SIGNATURE_BODY_MESSAGE,
    SIGNATURE_MISSING_MESSAGE,
    SIGNATURE_OLD_MESSAGE,
    SIGNATURE_WRONG_MESSAGE,
    TOLERANCE_SECONDS,
)
from ._errors import OpenSendError

_TIME = "t"
_VERSION = "v1"
_PART = ","
_PAIR = "="
_INVALID_TOLERANCE = (
    "Give tolerance_seconds as a number of 0 or more, and now as a number of seconds."
)


class WebhookEvent(TypedDict):
    """An event a webhook delivers."""

    id: str
    """The id of the event. A delivery that is tried again keeps it."""
    type: str
    """What happened, such as ``email.delivered``."""
    createdAt: str
    """When it happened."""
    data: dict[str, Any]
    """What it happened to."""


def _refused(message: str) -> OpenSendError:
    return OpenSendError(message, code=INVALID_SIGNATURE_CODE)


def _finite(value: object) -> bool:
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
    )


def _bytes(value: str | bytes) -> bytes:
    return value.encode("utf-8") if isinstance(value, str) else bytes(value)


def verify_webhook(
    payload: str | bytes,
    signature: str | None,
    secret: str | bytes,
    *,
    tolerance_seconds: float = TOLERANCE_SECONDS,
    now: float | None = None,
) -> WebhookEvent:
    """Check a webhook delivery and return its event.

    ``payload`` is the raw body of the request, as it arrived, ``signature`` is its
    signature header and ``secret`` is the signing secret of the endpoint. A delivery
    signed more than ``tolerance_seconds`` away from ``now`` (seconds since the epoch,
    the clock of this computer when not given) is refused too. Anything wrong raises
    ``OpenSendError`` with the code ``invalid_signature``.
    """
    moment = time.time() if now is None else now
    if not _finite(tolerance_seconds) or tolerance_seconds < 0 or not _finite(moment):
        raise OpenSendError(_INVALID_TOLERANCE, code=INVALID_OPTION_CODE)
    parts = [part.strip().split(_PAIR) for part in (signature or "").split(_PART)]
    seconds = next((part[1] if len(part) > 1 else "" for part in parts if part[0] == _TIME), "")
    given = [part[1] for part in parts if part[0] == _VERSION and len(part) > 1 and part[1]]
    try:
        at = float(seconds) if seconds else math.nan
    except ValueError:
        at = math.nan
    if not seconds or not math.isfinite(at) or not given:
        raise _refused(SIGNATURE_MISSING_MESSAGE)
    if abs(moment - at) > tolerance_seconds:
        raise _refused(SIGNATURE_OLD_MESSAGE)
    if not secret:
        raise _refused(NO_SECRET_MESSAGE)
    body = _bytes(payload)
    expected = hmac.new(
        _bytes(secret), seconds.encode("utf-8") + b"." + body, hashlib.sha256
    ).hexdigest()
    if not any(hmac.compare_digest(value.encode("utf-8"), expected.encode()) for value in given):
        raise _refused(SIGNATURE_WRONG_MESSAGE)
    try:
        event = json.loads(body)
    except ValueError:
        raise _refused(SIGNATURE_BODY_MESSAGE) from None
    if (
        not isinstance(event, dict)
        or not isinstance(event.get("id"), str)
        or not isinstance(event.get("type"), str)
    ):
        raise _refused(SIGNATURE_BODY_MESSAGE)
    return event
