"""The client: its settings, and how a call becomes a request and its answer."""

from __future__ import annotations

import http.client
import json
import math
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections.abc import Mapping
from contextvars import ContextVar
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Any

from ._connections import CONNECTIONS, Place
from ._constants import (
    AGENT,
    BROWSER_CODE,
    BROWSER_MESSAGE,
    DEFAULT_URL,
    IDEMPOTENCY_HEADER,
    INVALID_ADDRESS_MESSAGE,
    INVALID_KEY_MESSAGE,
    INVALID_OPTION_CODE,
    KEY_ENV,
    LISTS,
    MISSING_KEY_CODE,
    MISSING_PARAMETER_CODE,
    NAME,
    NETWORK_CODE,
    NETWORK_MESSAGE,
    RATE_LIMITED,
    REQUEST_ID_HEADER,
    RETRIES_MAX,
    RETRY_AFTER_HEADER,
    RETRY_BASE_SECONDS,
    RETRY_STATUSES,
    RETRY_WAIT_MAX_SECONDS,
    SAFE_VERBS,
    TIMEOUT_CODE,
    TIMEOUT_MESSAGE,
    TIMEOUT_SECONDS,
    UNEXPECTED_CODE,
    UNEXPECTED_MESSAGE,
    URL_ENV,
)
from ._errors import OpenSendError

_KEY = re.compile(r"[\x21-\x7e]+")
_PATH_PARAM = re.compile(r":([A-Za-z][A-Za-z0-9]*)")
_UNSAFE = re.compile(r"[\x00-\x20\x7f]")
_EXPONENT = re.compile(r"e([+-])0*(\d)")
_SECONDS = re.compile(r"[0-9]+")
_LOOPBACK = frozenset({"localhost", "127.0.0.1", "::1"})
_BODY_VERBS = frozenset({"POST", "PATCH", "PUT"})
_REDIRECTS = frozenset({301, 302, 303, 307, 308})
_OK = 200
_REDIRECTED_FROM = 300
_DOT_SEGMENTS = frozenset({".", ".."})
_BROWSER_GLOBALS = ("window", "document")
_HTTPS = "https"
_HTTP = "http"
_PORTS = {_HTTPS: 443, _HTTP: 80}
_JSON = "application/json"
_ID = "id"
_IDEMPOTENCY_FIELD = "idempotencyKey"
_TIMEOUT_MAX = 2147483.647
_READ_SIZE = 65536
_PATH_SAFE = "!~*'()"
_FORM_SAFE = "*"
_JS_LIMIT = 1e21

_MISSING_KEY = f"Give an API key: {NAME}(key), or set {KEY_ENV}."
_INVALID_TIMEOUT = "Give timeout as a number of seconds, above 0 and up to 2147483.647."
_INVALID_RETRIES = f"Give max_retries as a whole number from 0 to {RETRIES_MAX}."
_NOT_A_LIST = "each() takes a list call of the client, such as client.contacts.list, without before."
_REDIRECTED = (
    "The API answered with a redirect, which the client does not follow, so the key "
    f"never goes to another address. Check base_url or {URL_ENV}."
)


_LISTING: ContextVar[list[tuple[str, ...]] | None] = ContextVar("opensend_listing", default=None)


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_: object) -> None:
        return None


def _in_browser() -> bool:
    if sys.platform != "emscripten":
        return False
    try:
        import js
    except ImportError:
        return False
    return all(hasattr(js, name) for name in _BROWSER_GLOBALS)


def _invalid(message: str) -> OpenSendError:
    return OpenSendError(message, code=INVALID_OPTION_CODE)


def _text_setting(value: object, name: str) -> str:
    if not isinstance(value, str):
        raise TypeError(f"{name} must be a str, not {type(value).__name__}")
    return value.strip()


def _address(given: str) -> str:
    if not given:
        return DEFAULT_URL
    try:
        parts = urllib.parse.urlsplit(given)
        host = parts.hostname or ""
        port = parts.port
    except ValueError:
        raise _invalid(INVALID_ADDRESS_MESSAGE) from None
    secure = parts.scheme == _HTTPS or (parts.scheme == _HTTP and host in _LOOPBACK)
    if not host or not secure or _UNSAFE.search(given) or (port is not None and port < 1):
        raise _invalid(INVALID_ADDRESS_MESSAGE)
    return given


def _timeout(value: object) -> float:
    if value is None:
        return float(TIMEOUT_SECONDS)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise _invalid(_INVALID_TIMEOUT)
    if not math.isfinite(value) or value <= 0 or value > _TIMEOUT_MAX:
        raise _invalid(_INVALID_TIMEOUT)
    return float(value)


def _retries(value: object) -> int:
    if value is None:
        return 0
    if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= RETRIES_MAX:
        raise _invalid(_INVALID_RETRIES)
    return value


def _not_a_list() -> OpenSendError:
    return OpenSendError(_NOT_A_LIST, code=INVALID_OPTION_CODE)


def _listed(name: str) -> None:
    waiting = _LISTING.get()
    if waiting is None or waiting:
        return
    fields = LISTS.get(name)
    if fields is None:
        raise _not_a_list()
    waiting.append(fields)


def _retry_after(headers: Any) -> int | None:
    given = (headers.get(RETRY_AFTER_HEADER) or "").strip() if headers else ""
    if _SECONDS.fullmatch(given):
        return int(given)
    try:
        at = parsedate_to_datetime(given)
    except (TypeError, ValueError, IndexError, OverflowError):
        return None
    if at.tzinfo is None:
        at = at.replace(tzinfo=timezone.utc)
    return max(0, math.ceil((at - datetime.now(timezone.utc)).total_seconds()))


def _keyed(*given: object) -> bool:
    for fields in given:
        key = fields.get(_IDEMPOTENCY_FIELD) if isinstance(fields, Mapping) else None
        if isinstance(key, str) and key:
            return True
    return False


def _retryable(error: OpenSendError, verb: str, keyed: bool) -> bool:
    if error.status == RATE_LIMITED:
        return True
    if verb not in SAFE_VERBS and not keyed:
        return False
    if error.status is None:
        return error.code in (NETWORK_CODE, TIMEOUT_CODE)
    return error.status in RETRY_STATUSES


def _wait(error: OpenSendError, attempt: int) -> float:
    if error.retry_after is not None:
        return float(min(error.retry_after, RETRY_WAIT_MAX_SECONDS))
    grown = min(RETRY_BASE_SECONDS * 2**attempt, RETRY_WAIT_MAX_SECONDS)
    return grown / 2 + random.random() * (grown / 2)


def _number_text(value: float) -> str:
    if math.isnan(value):
        return "NaN"
    if math.isinf(value):
        return "Infinity" if value > 0 else "-Infinity"
    if value.is_integer() and abs(value) < _JS_LIMIT:
        return str(int(value))
    return _EXPONENT.sub(r"e\1\2", repr(value))


def _json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def _text(value: object) -> str:
    if value is True:
        return "true"
    if value is False:
        return "false"
    if value is None:
        return "null"
    if isinstance(value, float):
        return _number_text(value)
    if isinstance(value, (int, str)):
        return str(value)
    return _json(value)


def _form(text: str) -> str:
    return urllib.parse.quote_plus(text, safe=_FORM_SAFE).replace("~", "%7E")


def _query(fields: Mapping[str, Any]) -> str:
    pairs: list[tuple[str, str]] = []
    for name, value in fields.items():
        if value is None:
            continue
        if isinstance(value, (list, tuple)):
            pairs.extend((name, _text(item)) for item in value)
        elif isinstance(value, Mapping):
            pairs.append((name, _json(value)))
        else:
            pairs.append((name, _text(value)))
    text = "&".join(f"{_form(name)}={_form(value)}" for name, value in pairs)
    return f"?{text}" if text else ""


def _request(
    name: str, verb: str, path: str, id: object, given: object
) -> tuple[str, bytes | None]:
    if isinstance(id, Mapping) and given is None:
        id, given = None, id
    fields: dict[str, Any] = dict(given) if isinstance(given, Mapping) else {}
    if isinstance(id, str):
        fields[_ID] = id

    def filled(match: re.Match[str]) -> str:
        param = match.group(1)
        value = fields.get(param)
        if value is None or value == "":
            raise OpenSendError(f"{name} needs {param}.", code=MISSING_PARAMETER_CODE)
        text = _text(value)
        if text in _DOT_SEGMENTS:
            raise OpenSendError(
                f"{name} cannot take . or .. as {param}.", code=MISSING_PARAMETER_CODE
            )
        del fields[param]
        return urllib.parse.quote(text, safe=_PATH_SAFE)

    target = _PATH_PARAM.sub(filled, path)
    if verb in _BODY_VERBS:
        return target, _json(fields).encode("utf-8")
    return f"{target}{_query(fields)}", None


def _read(stream: Any, deadline: float) -> bytes:
    chunks: list[bytes] = []
    while True:
        if time.monotonic() > deadline:
            raise TimeoutError
        chunk = stream.read(_READ_SIZE)
        if not chunk:
            return b"".join(chunks)
        chunks.append(chunk)


def _textual(value: object) -> str | None:
    return value if isinstance(value, str) and value else None


def _refusal(
    refused: urllib.error.HTTPError | http.client.HTTPResponse, deadline: float
) -> OpenSendError:
    status = refused.status
    request_id = refused.headers.get(REQUEST_ID_HEADER) if refused.headers else None
    if status in _REDIRECTS:
        return OpenSendError(
            _REDIRECTED, code=UNEXPECTED_CODE, status=status, request_id=request_id
        )
    try:
        parsed = json.loads(_read(refused, deadline))
    except (ValueError, OSError, http.client.HTTPException):
        parsed = None
    error = parsed.get("error") if isinstance(parsed, dict) else None
    detail: dict[str, Any] = error if isinstance(error, dict) else {}
    return OpenSendError(
        _textual(detail.get("message")) or UNEXPECTED_MESSAGE,
        code=_textual(detail.get("code")) or UNEXPECTED_CODE,
        status=status,
        type=_textual(detail.get("type")),
        request_id=_textual(detail.get("requestId")) or request_id,
        retry_after=_retry_after(refused.headers),
    )


def _answered(answer: http.client.HTTPResponse, deadline: float) -> Any:
    status = answer.status
    request_id = answer.headers.get(REQUEST_ID_HEADER)
    try:
        text = _read(answer, deadline)
    except TimeoutError as cause:
        raise OpenSendError(TIMEOUT_MESSAGE, code=TIMEOUT_CODE) from cause
    except (OSError, http.client.HTTPException) as cause:
        raise OpenSendError(
            UNEXPECTED_MESSAGE, code=UNEXPECTED_CODE, status=status, request_id=request_id
        ) from cause
    try:
        return json.loads(text)
    except ValueError as cause:
        raise OpenSendError(
            UNEXPECTED_MESSAGE, code=UNEXPECTED_CODE, status=status, request_id=request_id
        ) from cause


class Client:
    """What every client holds: the key, the address of the API and how long to wait.

    The key is ``api_key``, or the environment's ``KEY_ENV`` when it is not given. The
    address is ``base_url``, or the environment's ``URL_ENV``, or the cloud's own when
    both are empty: it must be ``https``, or ``http`` on this computer. ``timeout`` is
    how long to wait for an answer, in seconds. ``max_retries`` is how many times a call
    is tried again, from 0 to 10, and 0 unless it is given: a call refused for going too
    fast after the wait the API names, and a call that failed on the way or on the
    server only when it is a read or carries an idempotency key. A setting that breaks
    these rules raises ``invalid_option`` when the client is made.
    """

    def __init__(
        self,
        api_key: str | None = None,
        *,
        base_url: str | None = None,
        timeout: float | None = None,
        max_retries: int | None = None,
    ) -> None:
        if _in_browser():
            raise OpenSendError(BROWSER_MESSAGE, code=BROWSER_CODE)
        key = _text_setting(os.environ.get(KEY_ENV, "") if api_key is None else api_key, "api_key")
        if not key:
            raise OpenSendError(_MISSING_KEY, code=MISSING_KEY_CODE)
        if not _KEY.fullmatch(key):
            raise _invalid(INVALID_KEY_MESSAGE)
        given = _text_setting(
            os.environ.get(URL_ENV, "") if base_url is None else base_url, "base_url"
        )
        self._base_url = _address(given.rstrip("/"))
        self._timeout = _timeout(timeout)
        self._max_retries = _retries(max_retries)
        self.__key = key
        parts = urllib.parse.urlsplit(self._base_url)
        self._place = Place(parts.scheme, parts.hostname or "", parts.port or _PORTS[parts.scheme])
        self._prefix = parts.path
        self._proxied = parts.scheme in urllib.request.getproxies() and not (
            urllib.request.proxy_bypass(parts.netloc)
        )
        self._opener = urllib.request.build_opener(_NoRedirect) if self._proxied else None

    @property
    def base_url(self) -> str:
        """The address of the API this client calls."""
        return self._base_url

    @property
    def timeout(self) -> float:
        """How long this client waits for an answer, in seconds."""
        return self._timeout

    @property
    def max_retries(self) -> int:
        """How many times this client tries a call again."""
        return self._max_retries

    def __repr__(self) -> str:
        return f"{type(self).__name__}(base_url={self._base_url!r})"

    def _send(
        self,
        name: str,
        verb: str,
        path: str,
        id: object,
        given: object,
        idempotency_key: str | None,
    ) -> Any:
        _listed(name)
        target, body = _request(name, verb, path, id, given)
        headers = {"Authorization": f"Bearer {self.__key}", "Accept": _JSON, "User-Agent": AGENT}
        if body is not None:
            headers["Content-Type"] = _JSON
        if idempotency_key:
            headers[IDEMPOTENCY_HEADER] = idempotency_key
        keyed = bool(idempotency_key) or _keyed(id, given)
        attempt = 0
        while True:
            try:
                return self._once(verb, target, body, headers)
            except OpenSendError as error:
                if attempt >= self._max_retries or not _retryable(error, verb, keyed):
                    raise
                time.sleep(_wait(error, attempt))
                attempt += 1

    def _once(
        self, verb: str, target: str, body: bytes | None, headers: dict[str, str]
    ) -> Any:
        if self._opener is not None:
            return self._through_proxy(self._opener, verb, target, body, headers)
        deadline = time.monotonic() + self._timeout
        connection = CONNECTIONS.take(self._place, self._timeout)
        answer: http.client.HTTPResponse | None = None
        try:
            connection.request(verb, f"{self._prefix}{target}", body, headers)
            answer = connection.getresponse()
            if not _OK <= answer.status < _REDIRECTED_FROM:
                raise _refusal(answer, deadline)
            return _answered(answer, deadline)
        except TimeoutError as cause:
            raise OpenSendError(TIMEOUT_MESSAGE, code=TIMEOUT_CODE) from cause
        except (OSError, http.client.HTTPException) as cause:
            raise OpenSendError(NETWORK_MESSAGE, code=NETWORK_CODE) from cause
        finally:
            if answer is not None and answer.isclosed() and connection.sock is not None:
                CONNECTIONS.keep(self._place, connection)
            else:
                connection.close()

    def _through_proxy(
        self,
        opener: urllib.request.OpenerDirector,
        verb: str,
        target: str,
        body: bytes | None,
        headers: dict[str, str],
    ) -> Any:
        request = urllib.request.Request(
            f"{self._base_url}{target}", data=body, headers=headers, method=verb
        )
        deadline = time.monotonic() + self._timeout
        try:
            answer = opener.open(request, timeout=self._timeout)
        except urllib.error.HTTPError as refused:
            with refused:
                raise _refusal(refused, deadline) from None
        except TimeoutError as cause:
            raise OpenSendError(TIMEOUT_MESSAGE, code=TIMEOUT_CODE) from cause
        except urllib.error.URLError as cause:
            if isinstance(cause.reason, TimeoutError):
                raise OpenSendError(TIMEOUT_MESSAGE, code=TIMEOUT_CODE) from cause
            raise OpenSendError(NETWORK_MESSAGE, code=NETWORK_CODE) from cause
        except (OSError, http.client.HTTPException) as cause:
            raise OpenSendError(NETWORK_MESSAGE, code=NETWORK_CODE) from cause
        with answer:
            return _answered(answer, deadline)


class Resource:
    """A resource of the API, with one method for each of its calls."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def __repr__(self) -> str:
        return f"<{type(self).__name__} of {self._client!r}>"

    def _call(
        self,
        name: str,
        verb: str,
        path: str,
        id: object,
        given: object,
        idempotency_key: str | None = None,
    ) -> Any:
        return self._client._send(name, verb, path, id, given, idempotency_key)
