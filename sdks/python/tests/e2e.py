"""Calls every method of the SDK against the API's own handler, and runs every example the docs print.

The harness in the API starts the server, writes the plan to standard input and reads the summary this
program prints as its last line. Run it with ``bun run sdk:python`` in apps/api.
"""

from __future__ import annotations

import contextlib
import io
import json
import keyword
import os
import re
import sys
import urllib.request
from typing import Any

_HUMP = re.compile(r"([A-Z])")
_WORLD_WAIT = 120


def python_name(name: str) -> str:
    snake = _HUMP.sub(r"_\1", name).lower()
    return f"{snake}_" if keyword.iskeyword(snake) else snake


def difference(got: Any, wanted: Any, path: str = "") -> str:
    if isinstance(got, dict) and isinstance(wanted, dict):
        for key in sorted(set(got) | set(wanted)):
            if key not in got:
                return f"{path}.{key} is missing"
            if key not in wanted:
                return f"{path}.{key} was not expected"
            found = difference(got[key], wanted[key], f"{path}.{key}")
            if found:
                return found
        return ""
    if isinstance(got, list) and isinstance(wanted, list):
        if len(got) != len(wanted):
            return f"{path} holds {len(got)} items, not {len(wanted)}"
        for index, (one, other) in enumerate(zip(got, wanted)):
            found = difference(one, other, f"{path}[{index}]")
            if found:
                return found
        return ""
    if isinstance(got, bool) != isinstance(wanted, bool) or got != wanted:
        return f"{path or 'the answer'} is {got!r}, not {wanted!r}"
    return ""


def main() -> int:
    sys.path.insert(0, sys.argv[1])
    from opensend import SIGNATURE_HEADER, OpenSend, OpenSendError, verify_webhook
    from opensend._constants import KEY_ENV, URL_ENV

    plan = json.load(sys.stdin)
    base = os.environ["SDK_E2E_URL"]
    failures: list[str] = []
    counts = {"methods": 0, "examples": 0, "snippets": 0, "webhooks": 0}

    def world(method: str | None) -> str:
        request = urllib.request.Request(
            base + plan["control"],
            data=json.dumps({"method": method}).encode(),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(request, timeout=_WORLD_WAIT) as answer:
            return json.load(answer)["key"]

    def checked(name: str, answer: Any, wanted: Any) -> None:
        found = difference(answer, wanted)
        if found:
            failures.append(f"{name}: {found}")

    for method in plan["methods"]:
        name = method["name"]
        try:
            client = OpenSend(world(name), base_url=base)
            resource = getattr(client, python_name(method["namespace"]))
            call = getattr(resource, python_name(method["call"]))
            sample = dict(method["sample"])
            if method["idOnly"]:
                answer = call(sample["id"])
            elif method["idFirst"]:
                ident = sample.pop("id")
                answer = call(ident, sample) if sample else call(ident)
            else:
                answer = call(sample) if sample else call()
            checked(name, answer, method["expected"])
            counts["methods"] += 1
        except Exception as error:
            failures.append(f"{name}: {type(error).__name__}: {error}")

    for method in plan["methods"]:
        name = method["name"]
        if method["example"] is None:
            continue
        try:
            client = OpenSend(world(name), base_url=base)
            code = compile(method["example"], f"<the example of {name}>", "eval")
            checked(f"the example of {name}", eval(code, {plan["client"]: client}), method["expected"])
            counts["examples"] += 1
        except Exception as error:
            failures.append(f"the example of {name}: {type(error).__name__}: {error}")

    delivery = plan["delivery"]
    for snippet in plan["snippets"]:
        name = snippet["name"]
        try:
            os.environ[KEY_ENV] = world(None)
            os.environ[URL_ENV] = base
            os.environ["WEBHOOK_SECRET"] = delivery["secret"]
            printed = io.StringIO()
            code = compile(f"{snippet['code']}\n{snippet['tail']}", f"<{name}>", "exec")
            with contextlib.redirect_stdout(printed):
                exec(code, {"__name__": "__main__", "DELIVERY": delivery})
            lines = printed.getvalue().splitlines()
            wanted = snippet["lines"]
            if len(lines) != len(wanted) or not all(
                re.fullmatch(pattern, line) for pattern, line in zip(wanted, lines)
            ):
                failures.append(f"{name} printed {lines!r}, not lines like {wanted!r}")
            counts["snippets"] += 1
        except Exception as error:
            failures.append(f"{name}: {type(error).__name__}: {error}")

    event = json.loads(delivery["body"])["id"]
    for signature, now in ((delivery["printed"], delivery["printedAt"]), (delivery["fresh"], None)):
        try:
            verified = verify_webhook(delivery["body"], signature, delivery["secret"], now=now)
            if verified["id"] != event:
                failures.append(f"the delivery {signature} gave the event {verified['id']}")
            counts["webhooks"] += 1
        except Exception as error:
            failures.append(f"the delivery {signature}: {type(error).__name__}: {error}")
    try:
        verify_webhook(f"{delivery['body']} ", delivery["fresh"], delivery["secret"])
        failures.append("a changed delivery was taken")
    except OpenSendError as error:
        if error.code != "invalid_signature":
            failures.append(f"a changed delivery was refused with {error.code}")
    if SIGNATURE_HEADER.lower() != SIGNATURE_HEADER:
        failures.append(f"the signature header {SIGNATURE_HEADER} is not lower case")

    print(json.dumps({**counts, "failures": failures}))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
