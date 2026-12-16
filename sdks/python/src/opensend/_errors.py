"""The one error every failed call raises."""

from __future__ import annotations


def _rebuilt(
    message: str,
    code: str,
    status: int | None,
    kind: str | None,
    request_id: str | None,
    retry_after: int | None = None,
) -> OpenSendError:
    return OpenSendError(
        message,
        code=code,
        status=status,
        type=kind,
        request_id=request_id,
        retry_after=retry_after,
    )


class OpenSendError(Exception):
    """A call that failed, before the API answered or because of what it answered.

    ``code`` is the one to branch on: the API's own code, or one the client adds when
    the API could not be reached or did not answer as it should. ``status`` is the HTTP
    status, or ``None`` when there was no answer. ``type`` is the family the code
    belongs to, and ``request_id`` finds the request in the logs. ``retry_after`` is
    the wait in seconds the API named in its ``Retry-After`` header, or ``None`` when
    it named none. When the API could not be reached, ``__cause__`` holds what failed.
    """

    def __init__(
        self,
        message: str,
        *,
        code: str,
        status: int | None = None,
        type: str | None = None,
        request_id: str | None = None,
        retry_after: int | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status = status
        self.type = type
        self.request_id = request_id
        self.retry_after = retry_after

    def __reduce__(self) -> tuple[object, ...]:
        return (
            _rebuilt,
            (self.message, self.code, self.status, self.type, self.request_id, self.retry_after),
        )

    def __repr__(self) -> str:
        return (
            f"{type(self).__name__}({self.message!r}, code={self.code!r}, "
            f"status={self.status!r}, request_id={self.request_id!r})"
        )
