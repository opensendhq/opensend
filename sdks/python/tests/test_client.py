from __future__ import annotations

import os
import pickle
import sys
import types
import unittest
from unittest import mock

from _harness import Reply, Server, closed_port

from opensend import OpenSend, OpenSendError

KEY = "os_test_key"


def code_of(make: object) -> str:
    try:
        make()
    except OpenSendError as error:
        return error.code
    return ""


class Settings(unittest.TestCase):
    def test_reads_the_key_and_the_address_from_the_environment(self) -> None:
        with Server(Reply.json({"object": "account"})) as server:
            env = {"OPENSEND_API_KEY": "os_from_env", "OPENSEND_API_URL": f"{server.url}/"}
            with mock.patch.dict(os.environ, env):
                client = OpenSend()
                self.assertEqual(client.base_url, server.url)
                self.assertEqual(client.account.get(), {"object": "account"})
            self.assertEqual(server.seen[0].headers["authorization"], "Bearer os_from_env")

    def test_calls_the_cloud_when_no_address_is_given(self) -> None:
        with mock.patch.dict(os.environ, {"OPENSEND_API_URL": ""}):
            self.assertEqual(OpenSend(KEY).base_url, "https://api.opensend.sh")
            self.assertEqual(OpenSend(KEY, base_url="").base_url, "https://api.opensend.sh")

    def test_what_is_passed_wins_over_the_environment(self) -> None:
        env = {"OPENSEND_API_KEY": "os_env", "OPENSEND_API_URL": "https://env.example.com"}
        with mock.patch.dict(os.environ, env):
            client = OpenSend(KEY, base_url="https://mail.example.com")
            self.assertEqual(client.base_url, "https://mail.example.com")

    def test_refuses_a_missing_key(self) -> None:
        with mock.patch.dict(os.environ, {"OPENSEND_API_KEY": ""}):
            with self.assertRaises(OpenSendError) as caught:
                OpenSend()
            self.assertEqual(caught.exception.code, "missing_api_key")
            self.assertIn("OPENSEND_API_KEY", caught.exception.message)
            self.assertEqual(code_of(lambda: OpenSend("  ")), "missing_api_key")

    def test_refuses_a_key_a_header_cannot_carry_and_never_repeats_it(self) -> None:
        for key in ["os_live_first\nos_live_second", "os_live_key​", "os live key", "os_live_kéy"]:
            with self.assertRaises(OpenSendError) as caught:
                OpenSend(key)
            self.assertEqual(caught.exception.code, "invalid_option")
            self.assertNotIn("os_live", caught.exception.message)
            self.assertIsNone(caught.exception.__cause__)
            self.assertIsNone(caught.exception.__context__)

    def test_refuses_an_address_that_is_not_https_unless_it_is_this_computer(self) -> None:
        for address in [
            "api.opensend.sh",
            "http://api.opensend.sh",
            "ftp://api.opensend.sh",
            "https://",
            "https://exa mple.com",
            "https://example.com:99999",
            "http://localhost.example.com",
        ]:
            self.assertEqual(code_of(lambda: OpenSend(KEY, base_url=address)), "invalid_option", address)
        for address in [
            "http://localhost:2222",
            "http://127.0.0.1",
            "http://[::1]:8080",
            "https://mail.example.com",
            "HTTPS://Mail.Example.com/api",
        ]:
            self.assertEqual(code_of(lambda: OpenSend(KEY, base_url=address)), "", address)
        self.assertEqual(OpenSend(KEY, base_url="https://mail.example.com//").base_url, "https://mail.example.com")

    def test_refuses_a_timeout_that_is_not_seconds_above_zero(self) -> None:
        for timeout in [0, -1, float("inf"), float("nan"), True, "30", 2147484]:
            self.assertEqual(code_of(lambda: OpenSend(KEY, timeout=timeout)), "invalid_option", timeout)
        for timeout in [0.5, 30, 2147483.647]:
            self.assertEqual(OpenSend(KEY, timeout=timeout).timeout, float(timeout))
        self.assertEqual(OpenSend(KEY).timeout, 30.0)

    def test_refuses_to_start_in_a_web_page_where_anyone_could_read_the_key(self) -> None:
        page = types.SimpleNamespace(window=object(), document=object())
        worker = types.SimpleNamespace(self=object())
        with mock.patch.object(sys, "platform", "emscripten"):
            with mock.patch.dict(sys.modules, {"js": page}):
                self.assertEqual(code_of(lambda: OpenSend(KEY)), "browser_refused")
            with mock.patch.dict(sys.modules, {"js": worker}):
                self.assertEqual(code_of(lambda: OpenSend(KEY)), "")
        self.assertEqual(code_of(lambda: OpenSend(KEY)), "")

    def test_never_shows_the_key(self) -> None:
        client = OpenSend("os_secret_value", base_url="https://mail.example.com")
        self.assertNotIn("os_secret_value", repr(client))
        self.assertNotIn("os_secret_value", repr(client.emails))


class Requests(unittest.TestCase):
    def test_sends_a_call_as_one_request_with_its_idempotency_key(self) -> None:
        with Server(Reply.json({"object": "email", "id": "em_1"})) as server:
            client = OpenSend(KEY, base_url=server.url)
            email = client.emails.send(
                {"from": "Acme <a@example.com>", "to": "b@example.com", "subject": "Café"},
                idempotency_key="order-1042",
            )
            self.assertEqual(email, {"object": "email", "id": "em_1"})
            seen = server.seen[0]
            self.assertEqual((seen.method, seen.path), ("POST", "/v1/emails"))
            self.assertEqual(
                seen.json(),
                {"from": "Acme <a@example.com>", "to": "b@example.com", "subject": "Café"},
            )
            self.assertIn("Café".encode(), seen.body)
            self.assertEqual(seen.headers["authorization"], f"Bearer {KEY}")
            self.assertEqual(seen.headers["accept"], "application/json")
            self.assertEqual(seen.headers["content-type"], "application/json")
            self.assertEqual(seen.headers["idempotency-key"], "order-1042")
            self.assertRegex(seen.headers["user-agent"], r"^opensend-python/\d+\.\d+\.\d+$")

    def test_sends_no_idempotency_header_when_none_is_given(self) -> None:
        with Server(Reply.json({})) as server:
            OpenSend(KEY, base_url=server.url).emails.send({"to": "b@example.com"})
            self.assertNotIn("idempotency-key", server.seen[0].headers)

    def test_reads_by_id_with_no_query_and_no_body(self) -> None:
        with Server(Reply.json({"id": "em_1"}), Reply.json({"id": "em_1"})) as server:
            client = OpenSend(KEY, base_url=server.url)
            client.emails.get("em_1")
            client.emails.get({"id": "em_1"})
            for seen in server.seen:
                self.assertEqual((seen.method, seen.path, seen.body), ("GET", "/v1/emails/em_1", b""))
                self.assertNotIn("content-type", seen.headers)

    def test_fills_every_path_parameter_and_encodes_it(self) -> None:
        with Server(Reply.json({}), Reply.json({})) as server:
            client = OpenSend(KEY, base_url=server.url)
            client.audiences.leave("aud 1", {"contact": "ada@example.com"})
            client.runs.get("run_1", {"automationId": "auto/1"})
            self.assertEqual(server.seen[0].method, "DELETE")
            self.assertEqual(server.seen[0].path, "/v1/audiences/aud%201/contacts/ada%40example.com")
            self.assertEqual(server.seen[1].path, "/v1/automations/auto%2F1/runs/run_1")

    def test_puts_the_input_of_a_read_in_the_query_as_the_typescript_sdk_does(self) -> None:
        with Server(Reply.json({})) as server:
            OpenSend(KEY, base_url=server.url).emails.list(
                {
                    "limit": 2,
                    "q": "a b~*",
                    "tags": ["x", "y"],
                    "skip": None,
                    "deep": {"a": 1},
                    "on": True,
                    "ratio": 2.0,
                }
            )
            self.assertEqual(
                server.seen[0].path,
                "/v1/emails?limit=2&q=a+b%7E*&tags=x&tags=y&deep=%7B%22a%22%3A1%7D&on=true&ratio=2",
            )

    def test_refuses_a_missing_parameter_and_a_dot_segment(self) -> None:
        client = OpenSend(KEY, base_url="https://mail.example.com")
        for given in ["", None, {}]:
            with self.assertRaises(OpenSendError) as caught:
                client.emails.get(given)
            self.assertEqual(caught.exception.code, "missing_parameter")
            self.assertEqual(caught.exception.message, "emails.get needs id.")
        for given in [".", ".."]:
            with self.assertRaises(OpenSendError) as caught:
                client.api_keys.remove(given)
            self.assertEqual(caught.exception.code, "missing_parameter")
            self.assertEqual(caught.exception.message, "api_keys.remove cannot take . or .. as id.")


class Answers(unittest.TestCase):
    def test_keeps_the_code_type_status_and_request_id_the_api_gave(self) -> None:
        error = {
            "error": {
                "type": "not_found_error",
                "code": "not_found",
                "message": "No such email.",
                "requestId": "req_1",
            }
        }
        with Server(Reply.json(error, status=404)) as server:
            with self.assertRaises(OpenSendError) as caught:
                OpenSend(KEY, base_url=server.url).emails.get("em_0")
        refused = caught.exception
        self.assertEqual(
            (refused.status, refused.code, refused.type, refused.request_id, refused.message),
            (404, "not_found", "not_found_error", "req_1", "No such email."),
        )
        self.assertEqual(str(refused), "No such email.")
        self.assertIsNone(refused.__cause__)

    def test_turns_any_error_answer_into_its_error_whatever_its_body(self) -> None:
        bodies = [b"null", b"[]", b'{"error":null}', b'{"error":{"code":7,"message":["x"]}}', b"oops"]
        for body in bodies:
            reply = Reply(status=500, body=body, headers={"x-request-id": "req_9"})
            with Server(reply) as server:
                with self.assertRaises(OpenSendError) as caught:
                    OpenSend(KEY, base_url=server.url).emails.get("em_1")
            self.assertEqual(
                (caught.exception.code, caught.exception.status, caught.exception.request_id),
                ("unexpected_response", 500, "req_9"),
                body,
            )

    def test_follows_no_redirect_so_the_key_never_reaches_another_address(self) -> None:
        moved = Reply(status=302, headers={"Location": "https://elsewhere.example/v1/emails"})
        with Server(moved, Reply.json({})) as server:
            with self.assertRaises(OpenSendError) as caught:
                OpenSend(KEY, base_url=server.url).emails.send({"to": "b@example.com"})
            self.assertEqual(len(server.seen), 1)
        self.assertEqual((caught.exception.code, caught.exception.status), ("unexpected_response", 302))
        self.assertIn("redirect", caught.exception.message)

    def test_says_when_an_answer_is_not_json(self) -> None:
        with Server(Reply(body=b"<html>", headers={"x-request-id": "req_2"})) as server:
            with self.assertRaises(OpenSendError) as caught:
                OpenSend(KEY, base_url=server.url).emails.get("em_1")
        self.assertEqual(
            (caught.exception.code, caught.exception.status, caught.exception.request_id),
            ("unexpected_response", 200, "req_2"),
        )
        self.assertIsNotNone(caught.exception.__cause__)

    def test_tells_a_timeout_from_a_lost_network_and_keeps_the_cause(self) -> None:
        with Server(Reply(delay=1.5)) as server:
            with self.assertRaises(OpenSendError) as late:
                OpenSend(KEY, base_url=server.url, timeout=0.2).emails.get("em_1")
        self.assertEqual(late.exception.code, "timeout")
        self.assertIsNotNone(late.exception.__cause__)
        with self.assertRaises(OpenSendError) as lost:
            OpenSend(KEY, base_url=closed_port()).emails.get("em_1")
        self.assertEqual(lost.exception.code, "network_error")
        self.assertIsNone(lost.exception.status)
        self.assertIsNotNone(lost.exception.__cause__)

    def test_an_error_survives_pickling(self) -> None:
        error = OpenSendError("No.", code="not_found", status=404, type="not_found_error", request_id="req_1")
        again = pickle.loads(pickle.dumps(error))
        self.assertEqual(
            (again.message, again.code, again.status, again.type, again.request_id),
            ("No.", "not_found", 404, "not_found_error", "req_1"),
        )
        self.assertIn("not_found", repr(again))


if __name__ == "__main__":
    unittest.main()
