from __future__ import annotations

import hashlib
import hmac
import json
import time
import unittest

from opensend import SIGNATURE_HEADER, OpenSendError, verify_webhook

SECRET = "whsec_a_signing_secret"
EVENT = {
    "id": "evt_1",
    "type": "email.delivered",
    "createdAt": "2026-11-26T10:00:00.000Z",
    "data": {"emailId": "em_1"},
}
PAYLOAD = json.dumps(EVENT)


def signed(payload: str, secret: str = SECRET, at: float | None = None) -> str:
    seconds = str(int(time.time() if at is None else at))
    digest = hmac.new(secret.encode(), f"{seconds}.{payload}".encode(), hashlib.sha256)
    return f"t={seconds},v1={digest.hexdigest()}"


def refusal(**given: object) -> str:
    check = {"payload": PAYLOAD, "signature": signed(PAYLOAD), "secret": SECRET, **given}
    try:
        verify_webhook(check.pop("payload"), check.pop("signature"), check.pop("secret"), **check)
    except OpenSendError as error:
        return f"{error.code}: {error.message}"
    return "accepted"


class Webhooks(unittest.TestCase):
    def test_returns_the_event_of_a_delivery_the_api_signed(self) -> None:
        self.assertEqual(verify_webhook(PAYLOAD, signed(PAYLOAD), SECRET), EVENT)
        self.assertEqual(verify_webhook(PAYLOAD.encode(), signed(PAYLOAD), SECRET.encode()), EVENT)
        self.assertEqual(SIGNATURE_HEADER, "opensend-signature")

    def test_takes_any_one_of_several_signatures(self) -> None:
        right = signed(PAYLOAD)
        header = f"{right.split(',')[0]},v1=00ff,{right.split(',')[1]}"
        self.assertEqual(verify_webhook(PAYLOAD, header, SECRET)["id"], "evt_1")

    def test_refuses_a_changed_body_a_wrong_secret_and_an_old_delivery(self) -> None:
        now = time.time()
        self.assertIn("does not match", refusal(payload=PAYLOAD.replace("em_1", "em_2")))
        self.assertIn("invalid_signature", refusal(secret="whsec_another"))
        self.assertIn("too old", refusal(now=now + 3600))
        self.assertEqual(refusal(now=now + 3600, tolerance_seconds=7200), "accepted")

    def test_refuses_a_missing_or_unreadable_signature(self) -> None:
        self.assertIn("no signature", refusal(signature=None))
        self.assertIn("no signature", refusal(signature="t=abc,v1=00"))
        self.assertIn("no signature", refusal(signature=f"t={int(time.time())}"))

    def test_says_a_webhook_cannot_be_checked_without_its_secret(self) -> None:
        checked = refusal(secret="")
        self.assertTrue(checked.startswith("invalid_signature"))
        self.assertIn("signing secret", checked)

    def test_refuses_a_body_that_is_not_an_event(self) -> None:
        self.assertIn("not the JSON of an event", refusal(payload="[]", signature=signed("[]")))
        self.assertIn("not the JSON of an event", refusal(payload="{", signature=signed("{")))

    def test_refuses_a_tolerance_or_a_clock_that_would_turn_the_age_check_off(self) -> None:
        for given in [
            {"tolerance_seconds": float("nan")},
            {"tolerance_seconds": -1},
            {"tolerance_seconds": True},
            {"now": float("nan")},
        ]:
            self.assertTrue(refusal(**given).startswith("invalid_option"), given)


if __name__ == "__main__":
    unittest.main()
