from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime

from _harness import Reply, Server

from opensend import OpenSend, OpenSendError

KEY = "os_test_key"
BUSY = json.dumps({"error": {"code": "busy", "message": "Busy."}}).encode()
NOW = {"retry-after": "0"}
LIST = {"object": "list", "data": [], "total": 0, "hasMore": False}


def busy(status: int, headers: dict[str, str] | None = None) -> Reply:
    return Reply(status=status, body=BUSY, headers=NOW if headers is None else headers)


def failure(work: object) -> OpenSendError:
    try:
        work()
    except OpenSendError as error:
        return error
    raise AssertionError("the call did not fail")


class Retries(unittest.TestCase):
    def test_sends_a_call_once_unless_asked(self) -> None:
        with Server(busy(503)) as server:
            error = failure(lambda: OpenSend(KEY, base_url=server.url).domains.list())
            self.assertEqual((error.status, len(server.seen)), (503, 1))

    def test_tries_a_refusal_for_going_too_fast_again_after_the_wait_it_names(self) -> None:
        with Server(busy(429), busy(429), Reply.json(LIST)) as server:
            client = OpenSend(KEY, base_url=server.url, max_retries=2)
            self.assertEqual(client.domains.list()["object"], "list")
            self.assertEqual([seen.method for seen in server.seen], ["GET", "GET", "GET"])

    def test_gives_up_after_the_last_try_with_the_wait_the_api_named(self) -> None:
        with Server(busy(429), busy(429), busy(429)) as server:
            error = failure(lambda: OpenSend(KEY, base_url=server.url, max_retries=2).domains.list())
            self.assertEqual((error.status, error.retry_after, len(server.seen)), (429, 0, 3))

    def test_never_tries_a_write_again_after_a_server_error_without_an_idempotency_key(self) -> None:
        with Server(busy(500)) as server:
            client = OpenSend(KEY, base_url=server.url, max_retries=3)
            error = failure(lambda: client.domains.create({"name": "mail.example.com"}))
            self.assertEqual((error.status, len(server.seen)), (500, 1))

    def test_tries_a_write_with_an_idempotency_key_again(self) -> None:
        with Server(busy(500), Reply.json({"id": "em_1"})) as server:
            client = OpenSend(KEY, base_url=server.url, max_retries=3)
            client.emails.send({"to": "b@example.com"}, idempotency_key="order-1")
            self.assertEqual([seen.method for seen in server.seen], ["POST", "POST"])
            self.assertEqual([seen.headers["idempotency-key"] for seen in server.seen], ["order-1", "order-1"])
        with Server(busy(502), Reply.json({"id": "em_1"})) as server:
            client = OpenSend(KEY, base_url=server.url, max_retries=1)
            client.emails.send({"to": "b@example.com", "idempotencyKey": "order-2"})
            self.assertEqual([seen.method for seen in server.seen], ["POST", "POST"])

    def test_reads_retry_after_as_seconds_or_as_a_date(self) -> None:
        later = format_datetime(datetime.now(timezone.utc) + timedelta(hours=1), usegmt=True)
        past = {"retry-after": "Wed, 21 Oct 2015 07:28:00 GMT"}
        with Server(busy(429, {"retry-after": later}), busy(503, past), busy(500, {})) as server:
            client = OpenSend(KEY, base_url=server.url)
            self.assertIn(failure(client.domains.list).retry_after, range(3500, 3601))
            self.assertEqual(failure(client.domains.list).retry_after, 0)
            self.assertIsNone(failure(client.domains.list).retry_after)

    def test_refuses_a_number_of_tries_outside_zero_to_ten(self) -> None:
        for given in [-1, 11, 1.5, "2", True]:
            with self.assertRaises(OpenSendError) as caught:
                OpenSend(KEY, max_retries=given)
            self.assertEqual(caught.exception.code, "invalid_option", given)
        self.assertEqual([OpenSend(KEY, max_retries=given).max_retries for given in [0, 10, None]], [0, 10, 0])


if __name__ == "__main__":
    unittest.main()
