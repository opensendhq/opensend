"""How the clients keep connections: shared, never written to twice, and dropped in time."""

from __future__ import annotations

import http.client
import os
import socket
import subprocess
import sys
import textwrap
import threading
import time
import unittest
from collections.abc import Callable
from pathlib import Path
from typing import Any
from unittest import mock

from _harness import Reply, Server
from opensend import OpenSend, OpenSendError
from opensend import _connections

SOURCES = Path(__file__).resolve().parents[1] / "src"
CALLS: dict[str, Callable[[OpenSend], object]] = {
    "a read": lambda client: client.emails.get("em_1"),
    "a send": lambda client: client.emails.send(
        {"from": "a@example.com", "to": "b@example.com", "subject": "Hi"}
    ),
    "a send with a key": lambda client: client.emails.send(
        {"from": "a@example.com", "to": "b@example.com", "subject": "Hi"}, idempotency_key="once"
    ),
    "a removal": lambda client: client.webhooks.remove("wh_1"),
}


class KeepAlive:
    """Answers each request with its path, and drops the connection when told to."""

    def __init__(self, *, answered: int = 1_000_000, per_connection: int = 1_000_000) -> None:
        self.answered = answered
        self.per_connection = per_connection
        self.requests: list[str] = []
        self.connections = 0
        self._lock = threading.Lock()
        self._listener = socket.create_server(("127.0.0.1", 0), backlog=64)
        threading.Thread(target=self._accept, daemon=True).start()

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self._listener.getsockname()[1]}"

    def _accept(self) -> None:
        while True:
            try:
                connection, _ = self._listener.accept()
            except OSError:
                return
            with self._lock:
                self.connections += 1
            threading.Thread(target=self._serve, args=(connection,), daemon=True).start()

    def _serve(self, connection: socket.socket) -> None:
        with connection, connection.makefile("rb") as reader:
            for _ in range(self.per_connection):
                line = reader.readline().decode()
                if not line:
                    return
                length = 0
                while (header := reader.readline().decode()) not in ("\r\n", ""):
                    name, _, value = header.partition(":")
                    if name.lower() == "content-length":
                        length = int(value)
                reader.read(length)
                path = line.split(" ")[1]
                with self._lock:
                    self.requests.append(path)
                    if len(self.requests) > self.answered:
                        return
                body = f'{{"path":"{path}"}}'.encode()
                connection.sendall(
                    b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n"
                    + f"Content-Length: {len(body)}\r\n\r\n".encode()
                    + body
                )

    def __enter__(self) -> KeepAlive:
        return self

    def __exit__(self, *_: object) -> None:
        self._listener.close()
        _connections.CONNECTIONS.clear()


class Kept(unittest.TestCase):
    def test_every_client_shares_one_connection(self) -> None:
        with KeepAlive() as server:
            for _ in range(3):
                client = OpenSend("os_key", base_url=server.url)
                for call in CALLS.values():
                    call(client)
            self.assertEqual((len(server.requests), server.connections), (12, 1))

    def test_a_call_on_a_connection_that_drops_is_never_sent_again(self) -> None:
        for name, call in CALLS.items():
            with self.subTest(name), KeepAlive(answered=1) as server:
                client = OpenSend("os_key", base_url=server.url)
                client.workspace.get()
                with self.assertRaises(OpenSendError) as raised:
                    call(client)
                self.assertEqual(raised.exception.code, "network_error")
                self.assertEqual((len(server.requests), server.connections), (2, 1))

    def test_a_connection_the_server_closed_is_not_used_again(self) -> None:
        with KeepAlive(per_connection=1) as server:
            client = OpenSend("os_key", base_url=server.url)
            for call in CALLS.values():
                call(client)
                time.sleep(0.02)
            self.assertEqual((len(server.requests), server.connections), (4, 4))

    def test_a_connection_is_not_used_after_its_time(self) -> None:
        with KeepAlive() as server, mock.patch.object(_connections, "_KEPT_SECONDS", 0.0):
            client = OpenSend("os_key", base_url=server.url)
            client.workspace.get()
            client.workspace.get()
            self.assertEqual(server.connections, 2)

    def test_threads_get_their_own_answers_and_never_share_a_connection(self) -> None:
        wrong: list[object] = []
        with KeepAlive() as server:
            client = OpenSend("os_key", base_url=server.url)

            def ask(thread: int) -> None:
                for number in range(40):
                    asked = f"em_{thread}_{number}"
                    answer = client.emails.get(asked)
                    if answer != {"path": f"/v1/emails/{asked}"}:
                        wrong.append((asked, answer))

            threads = [threading.Thread(target=ask, args=(number,)) for number in range(16)]
            for thread in threads:
                thread.start()
            for thread in threads:
                thread.join()
            self.assertEqual((wrong, len(server.requests)), ([], 640))
            self.assertLessEqual(server.connections, 640 // 4)
            self.assertLessEqual(len(_connections.CONNECTIONS._kept), _connections._KEPT_MAX)

    def test_a_call_that_ran_out_of_time_gives_its_connection_up(self) -> None:
        _connections.CONNECTIONS.clear()
        with Server(Reply(delay=0.4)) as server:
            client = OpenSend("os_key", base_url=server.url, timeout=0.1)
            with self.assertRaises(OpenSendError) as raised:
                client.workspace.get()
            self.assertEqual(raised.exception.code, "timeout")
            self.assertEqual(_connections.CONNECTIONS._kept, [])

    def test_a_class_put_in_the_place_of_the_connections_gets_every_call(self) -> None:
        asked: list[str] = []

        class Watched(http.client.HTTPConnection):
            def request(self, method: str, url: str, *rest: Any, **named: Any) -> None:
                asked.append(url)
                super().request(method, url, *rest, **named)

        with KeepAlive() as server:
            client = OpenSend("os_key", base_url=server.url)
            client.emails.get("before")
            with mock.patch.object(http.client, "HTTPConnection", Watched):
                client.emails.get("em_1")
                client.emails.get("em_2")
            client.emails.get("after")
            self.assertEqual(asked, ["/v1/emails/em_1", "/v1/emails/em_2"])
            self.assertEqual((len(server.requests), server.connections), (4, 2))

    @unittest.skipUnless(hasattr(os, "fork"), "needs fork")
    def test_a_forked_process_opens_a_connection_of_its_own(self) -> None:
        script = textwrap.dedent(
            """
            import os, sys
            from opensend import OpenSend

            client = OpenSend("os_key", base_url=sys.argv[1])
            client.emails.get("before")
            child = os.fork()
            if child == 0:
                client.emails.get("child")
                os._exit(0)
            os.waitpid(child, 0)
            client.emails.get("after")
            """
        )
        with KeepAlive() as server:
            subprocess.run(
                [sys.executable, "-B", "-c", script, server.url],
                check=True,
                env={**os.environ, "PYTHONPATH": str(SOURCES), "no_proxy": "*"},
            )
            self.assertEqual(
                (server.requests, server.connections),
                (["/v1/emails/before", "/v1/emails/child", "/v1/emails/after"], 2),
            )

    @unittest.skipUnless(hasattr(os, "fork"), "needs fork")
    def test_a_process_forked_behind_the_back_of_python_does_too(self) -> None:
        script = textwrap.dedent(
            """
            import ctypes, os, sys
            from opensend import OpenSend

            client = OpenSend("os_key", base_url=sys.argv[1])
            client.emails.get("before")
            child = ctypes.PyDLL(None).fork()
            if child == 0:
                client.emails.get("child")
                client.emails.get("child")
                os._exit(0)
            os.waitpid(child, 0)
            client.emails.get("after")
            """
        )
        with KeepAlive() as server:
            subprocess.run(
                [sys.executable, "-B", "-c", script, server.url],
                check=True,
                env={**os.environ, "PYTHONPATH": str(SOURCES), "no_proxy": "*"},
            )
            self.assertEqual((len(server.requests), server.connections), (4, 2))

    def test_an_address_without_a_port_gets_the_one_of_its_scheme(self) -> None:
        places = {
            "http://[::1]": ("http", "::1", 80),
            "https://[2001:db8::abcd]": ("https", "2001:db8::abcd", 443),
            "https://mail.example.com": ("https", "mail.example.com", 443),
            "https://mail.example.com:8443": ("https", "mail.example.com", 8443),
        }
        for address, place in places.items():
            self.assertEqual(OpenSend("os_key", base_url=address)._place, place)

    def test_goes_through_the_proxy_the_environment_names(self) -> None:
        with Server(Reply.json({"id": "em_1"})) as proxy:
            with mock.patch.dict(os.environ, {"http_proxy": proxy.url}, clear=False):
                os.environ.pop("no_proxy", None)
                os.environ.pop("NO_PROXY", None)
                client = OpenSend("os_key", base_url="http://127.0.0.1:9")
            self.assertEqual(client.emails.get("em_1"), {"id": "em_1"})
            self.assertEqual(proxy.seen[0].path, "http://127.0.0.1:9/v1/emails/em_1")

    def test_leaves_the_proxy_out_for_an_address_the_environment_excepts(self) -> None:
        settings = {"http_proxy": "http://127.0.0.1:9", "no_proxy": "127.0.0.1"}
        with KeepAlive() as server, mock.patch.dict(os.environ, settings, clear=False):
            client = OpenSend("os_key", base_url=server.url)
            self.assertEqual(client.emails.get("em_1"), {"path": "/v1/emails/em_1"})


if __name__ == "__main__":
    unittest.main()
