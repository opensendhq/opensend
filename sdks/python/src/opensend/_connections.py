"""The connections the clients keep, so that only the first call to an address opens one."""

from __future__ import annotations

import atexit
import functools
import http.client
import os
import select
import ssl
import threading
import time
from typing import NamedTuple

_HTTPS = "https"
_PROTOCOLS = ["http/1.1"]
_KEPT_SECONDS = 30.0
_KEPT_MAX = 10


class Place(NamedTuple):
    """Where a connection goes."""

    scheme: str
    host: str
    port: int


class _Way(NamedTuple):
    place: Place
    made_by: type[http.client.HTTPConnection]


class _Kept(NamedTuple):
    way: _Way
    since: float
    connection: http.client.HTTPConnection


@functools.cache
def _context() -> ssl.SSLContext:
    made: ssl.SSLContext = getattr(
        ssl, "_create_default_https_context", ssl.create_default_context
    )()
    made.set_alpn_protocols(_PROTOCOLS)
    return made


def _way(place: Place) -> _Way:
    secure = place.scheme == _HTTPS
    return _Way(place, http.client.HTTPSConnection if secure else http.client.HTTPConnection)


def _opened(place: Place, timeout: float) -> http.client.HTTPConnection:
    if place.scheme == _HTTPS:
        return http.client.HTTPSConnection(
            place.host, place.port, timeout=timeout, context=_context()
        )
    return http.client.HTTPConnection(place.host, place.port, timeout=timeout)


def _dropped(connection: http.client.HTTPConnection) -> bool:
    if hasattr(select, "poll"):
        watch = select.poll()
        watch.register(connection.sock, select.POLLIN)
        return bool(watch.poll(0))
    return bool(select.select([connection.sock], [], [], 0)[0])


class Connections:
    """The open connections nobody is using, at most ten, the last one used at the end.

    One is handed out again for 30 seconds after its last answer, to one caller at a
    time, and only while the other side has not closed it. A call is written to it once,
    and nothing here ever sends a call again. A process that was forked starts with none,
    and so does a test that puts a class of its own in the place of ``HTTPConnection``.
    """

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._kept: list[_Kept] = []
        self._process = os.getpid()

    def take(self, place: Place, timeout: float) -> http.client.HTTPConnection:
        """Give an open connection to the place, or a new one that opens on its first call."""
        while True:
            held = self._newest(_way(place))
            if held is None:
                return _opened(place, timeout)
            connection = held.connection
            if time.monotonic() - held.since < _KEPT_SECONDS and not _dropped(connection):
                connection.timeout = timeout
                connection.sock.settimeout(timeout)
                return connection
            connection.close()

    def keep(self, place: Place, connection: http.client.HTTPConnection) -> None:
        """Take back a connection whose last answer was read to its end."""
        given_up: list[_Kept] = []
        with self._own_lock():
            now = time.monotonic()
            kept = self._kept
            kept.append(_Kept(_way(place), now, connection))
            while kept and (len(kept) > _KEPT_MAX or now - kept[0].since >= _KEPT_SECONDS):
                given_up.append(kept.pop(0))
        for held in given_up:
            held.connection.close()

    def clear(self) -> None:
        """Close every connection nobody is using."""
        with self._lock:
            given_up, self._kept = self._kept, []
        for held in given_up:
            held.connection.close()

    def start_over(self) -> None:
        """Forget what a forked process was born with: its connections belong to its parent."""
        self._lock = threading.Lock()
        self.clear()
        self._process = os.getpid()

    def _own_lock(self) -> threading.Lock:
        if self._process != os.getpid():
            self.start_over()
        return self._lock

    def _newest(self, way: _Way) -> _Kept | None:
        with self._own_lock():
            for index in reversed(range(len(self._kept))):
                if self._kept[index].way == way:
                    return self._kept.pop(index)
        return None


CONNECTIONS = Connections()

atexit.register(CONNECTIONS.clear)
if hasattr(os, "register_at_fork"):
    os.register_at_fork(after_in_child=CONNECTIONS.start_over)
