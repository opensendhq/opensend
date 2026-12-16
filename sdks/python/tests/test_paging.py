from __future__ import annotations

import unittest
from itertools import islice
from typing import Any

from _harness import Reply, Server

from opensend import OpenSend, OpenSendError, each

KEY = "os_test_key"
NONE = object()


def page(ids: list[str], more: bool | None = None, following: Any = NONE) -> Reply:
    body: dict[str, Any] = {"object": "list", "data": [{"object": "contact", "id": id} for id in ids]}
    if more is not None:
        body["hasMore"] = more
    if following is not NONE:
        body["next"] = following
    return Reply.json(body)


class Paging(unittest.TestCase):
    def test_walks_a_list_by_the_id_of_the_last_item(self) -> None:
        with Server(page(["ct_1", "ct_2"], True), page(["ct_3"], False)) as server:
            client = OpenSend(KEY, base_url=server.url)
            walked = [contact["id"] for contact in each(client.contacts.list, {"limit": 2, "q": "ada"})]
            self.assertEqual(walked, ["ct_1", "ct_2", "ct_3"])
            self.assertEqual(
                [seen.path for seen in server.seen],
                ["/v1/contacts?limit=2&q=ada", "/v1/contacts?limit=2&q=ada&after=ct_2"],
            )

    def test_starts_at_an_offset_once_and_goes_on_by_the_id_of_the_last_item(self) -> None:
        with Server(page(["ct_3", "ct_4"], True), page(["ct_5"], False)) as server:
            client = OpenSend(KEY, base_url=server.url)
            walked = [contact["id"] for contact in each(client.contacts.list, {"limit": 2, "offset": 2})]
            self.assertEqual(walked, ["ct_3", "ct_4", "ct_5"])
            self.assertEqual(
                [seen.path for seen in server.seen],
                ["/v1/contacts?limit=2&offset=2", "/v1/contacts?limit=2&after=ct_4"],
            )

    def test_walks_the_suppressions_by_the_cursor_each_page_names(self) -> None:
        with Server(page(["sup_1"], True, "n1"), page(["sup_2"], False, None)) as server:
            client = OpenSend(KEY, base_url=server.url)
            self.assertEqual([entry["id"] for entry in each(client.suppressions.list)], ["sup_1", "sup_2"])
            self.assertEqual(
                [seen.path for seen in server.seen],
                ["/v1/suppressions?limit=100", "/v1/suppressions?limit=100&cursor=n1"],
            )

    def test_walks_a_list_with_no_cursor_by_offset(self) -> None:
        with Server(page(["v_1", "v_2"], True), page(["v_3"], True), page([])) as server:
            client = OpenSend(KEY, base_url=server.url)
            walked = [version["id"] for version in each(client.templates.versions, {"id": "tpl_1", "limit": 2})]
            self.assertEqual(walked, ["v_1", "v_2", "v_3"])
            self.assertEqual(
                [seen.path for seen in server.seen],
                [
                    "/v1/templates/tpl_1/versions?limit=2",
                    "/v1/templates/tpl_1/versions?limit=2&offset=2",
                    "/v1/templates/tpl_1/versions?limit=2&offset=3",
                ],
            )

    def test_asks_for_the_next_page_only_when_the_loop_gets_there(self) -> None:
        with Server(page(["ct_1", "ct_2"], True), page(["ct_3"], False)) as server:
            client = OpenSend(KEY, base_url=server.url)
            pages = each(client.contacts.list)
            self.assertEqual(server.seen, [])
            self.assertEqual([contact["id"] for contact in islice(pages, 1)], ["ct_1"])
            self.assertEqual([seen.path for seen in server.seen], ["/v1/contacts?limit=100"])

    def test_takes_a_function_that_makes_one_list_call(self) -> None:
        with Server(page(["dl_1"], False)) as server:
            client = OpenSend(KEY, base_url=server.url)
            walked = each(lambda asked: client.webhooks.deliveries("wh_1", asked))
            self.assertEqual([delivery["id"] for delivery in walked], ["dl_1"])
            self.assertEqual([seen.path for seen in server.seen], ["/v1/webhooks/wh_1/deliveries?limit=100"])

    def test_refuses_what_is_not_a_list_and_sends_nothing(self) -> None:
        with Server() as server:
            client = OpenSend(KEY, base_url=server.url)
            for walked in [
                each(client.domains.create, {"name": "mail.example.com"}),
                each(client.contacts.list, {"before": "ct_9"}),
                each(lambda asked: {"data": []}),
            ]:
                with self.assertRaises(OpenSendError) as caught:
                    list(walked)
                self.assertEqual(caught.exception.code, "invalid_option")
            self.assertEqual(server.seen, [])


if __name__ == "__main__":
    unittest.main()
