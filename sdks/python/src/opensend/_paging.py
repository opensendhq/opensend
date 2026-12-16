"""Every page of a list, one item at a time."""

from __future__ import annotations

from collections.abc import Callable, Iterator, Mapping
from typing import Any

from ._client import _LISTING, _not_a_list
from ._constants import PAGE_LIMIT

_LIMIT = "limit"
_OFFSET = "offset"
_AFTER = "after"
_BEFORE = "before"
_CURSOR = "cursor"
_DATA = "data"
_HAS_MORE = "hasMore"
_NEXT = "next"
_ID = "id"


def _first(
    call: Callable[[dict[str, Any]], Any], asked: dict[str, Any]
) -> tuple[Any, tuple[str, ...]]:
    waiting: list[tuple[str, ...]] = []
    token = _LISTING.set(waiting)
    try:
        page = call(dict(asked))
    finally:
        _LISTING.reset(token)
    if not waiting:
        raise _not_a_list()
    return page, waiting[0]


def _items(page: Any) -> list[Any]:
    data = page.get(_DATA) if isinstance(page, Mapping) else None
    return data if isinstance(data, list) else []


def _id_of(item: Any) -> str | None:
    found = item.get(_ID) if isinstance(item, Mapping) else None
    return found if isinstance(found, str) else None


def each(
    call: Callable[[dict[str, Any]], Any], input: Mapping[str, Any] | None = None, /
) -> Iterator[Any]:
    """Every item of a list, fetched a page at a time as the loop gets to it.

    ``call`` is a list call of the client, such as ``client.contacts.list``, or a
    function that makes one with the input it is given. The list goes on by the cursor
    it takes: ``after`` with the id of the last item, ``cursor`` with the ``next`` of the
    page, or ``offset``. The first page asks for 100 items unless ``limit`` says
    otherwise. A call that is not a list, or an input with ``before``, raises
    ``invalid_option`` and sends nothing.
    """
    asked: dict[str, Any] = dict(input) if input else {}
    if asked.get(_BEFORE) is not None:
        raise _not_a_list()
    if asked.get(_LIMIT) is None:
        asked[_LIMIT] = PAGE_LIMIT
    offset = asked.get(_OFFSET) or 0
    page, fields = _first(call, asked)
    while True:
        items = _items(page)
        yield from items
        if not items:
            return
        if _CURSOR in fields:
            following = page.get(_NEXT)
            if not following:
                return
            asked[_CURSOR] = following
        elif page.get(_HAS_MORE) is False:
            return
        elif _AFTER in fields and _id_of(items[-1]) is not None:
            asked[_AFTER] = _id_of(items[-1])
            asked.pop(_OFFSET, None)
        elif _OFFSET in fields:
            offset = int(offset) + len(items)
            asked[_OFFSET] = offset
        else:
            return
        page = call(dict(asked))
