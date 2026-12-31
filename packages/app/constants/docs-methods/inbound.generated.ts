import {
  DOCS_SAMPLE_INBOUND_LIST,
  DOCS_SAMPLE_INBOUND_GET,
  DOCS_SAMPLE_INBOUND_ATTACHMENTS,
  DOCS_SAMPLE_INBOUND_ATTACHMENT,
  DOCS_SAMPLE_INBOUND_UPDATE,
  DOCS_SAMPLE_INBOUND_REMOVE,
} from '@/constants/docs-samples/inbound.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_INBOUND: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_INBOUND_LIST,
    "call": "list",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inbound_list",
    "command": "opensend inbound list",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Text to search for. Only items that contain it are returned.",
        "note": "Up to 40 characters."
      },
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "offset",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many items to skip. Use it with `limit` to read the next page.",
        "note": "Default: `0`."
      },
      {
        "path": "after",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the last item you have. The answer starts with the item that follows it, which reads a long list without skipping or repeating when it changes meanwhile.",
        "note": "Up to 64 characters."
      },
      {
        "path": "before",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the first item you have. The answer ends with the item just before it. Give this or `after`, not both.",
        "note": "Up to 64 characters."
      },
      {
        "path": "range",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.",
        "values": [
          "today",
          "week",
          "month",
          "year",
          "all",
          "custom"
        ]
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The first day of a `custom` period, as a date such as `2026-11-01`."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The last day of a `custom` period, as a date such as `2026-11-30`."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only mail received on this domain."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"inbound_email\"",
        "required": true,
        "description": "Always `inbound_email`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the received email."
      },
      {
        "path": "data[].from",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address it came from."
      },
      {
        "path": "data[].fromName",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The name of the sender, or `null` when the message gave none."
      },
      {
        "path": "data[].to",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address it was sent to, on one of your domains."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "data[].domain",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The domain of yours that received it."
      },
      {
        "path": "data[].spam",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it was judged to be spam."
      },
      {
        "path": "data[].senderCheck",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent.",
        "values": [
          "verified",
          "failed",
          "unknown"
        ]
      },
      {
        "path": "data[].size",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The size of the whole message in bytes."
      },
      {
        "path": "data[].attachments",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many files were attached."
      },
      {
        "path": "data[].files",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The attached files. `inbound.attachments` answers a link to download each one."
      },
      {
        "path": "data[].files[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "data[].files[].filename",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "data[].files[].mimeType",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The media type of the file, as the message named it."
      },
      {
        "path": "data[].files[].size",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "The size of the file in bytes."
      },
      {
        "path": "data[].files[].state",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.",
        "values": [
          "pending",
          "stored",
          "too_large",
          "not_kept",
          "removed"
        ]
      },
      {
        "path": "data[].files[].reason",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`."
      },
      {
        "path": "data[].files[].contentId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise."
      },
      {
        "path": "data[].files[].disposition",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.",
        "values": [
          "inline",
          "attachment"
        ]
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it arrived."
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOUND_GET,
    "call": "get",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inbound_get",
    "command": "opensend inbound get",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbound_email\"",
        "required": true,
        "description": "Always `inbound_email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the received email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it came from."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name of the sender, or `null` when the message gave none."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it was sent to, on one of your domains."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain of yours that received it."
      },
      {
        "path": "spam",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether it was judged to be spam."
      },
      {
        "path": "senderCheck",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent.",
        "values": [
          "verified",
          "failed",
          "unknown"
        ]
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The size of the whole message in bytes."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many files were attached."
      },
      {
        "path": "files",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The attached files. `inbound.attachments` answers a link to download each one."
      },
      {
        "path": "files[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "files[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "files[].mimeType",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The media type of the file, as the message named it."
      },
      {
        "path": "files[].size",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The size of the file in bytes."
      },
      {
        "path": "files[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.",
        "values": [
          "pending",
          "stored",
          "too_large",
          "not_kept",
          "removed"
        ]
      },
      {
        "path": "files[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`."
      },
      {
        "path": "files[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise."
      },
      {
        "path": "files[].disposition",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.",
        "values": [
          "inline",
          "attachment"
        ]
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it arrived."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "truncated",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the message was too long to keep whole."
      },
      {
        "path": "bodyReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why `text` and `html` are both `null`, in words. Either the storage of the plan was full when it arrived, and the sender, the recipient, the subject and the files are kept as always. Or it is an email from OpenSend with a secret in it, such as a sign-in code: its subject is masked, and only the person it was sent to can read it, signed in to the dashboard. `null` when the message was kept."
      },
      {
        "path": "messageId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The `Message-ID` header of the message."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread the email is in, or `null` when no inbox has it."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOUND_ATTACHMENTS,
    "call": "attachments",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inbound_attachments",
    "command": "opensend inbound attachments",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"list\"",
        "required": true,
        "description": "Always `list`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The items on this page."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"attachment\"",
        "required": true,
        "description": "Always `attachment`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "data[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "data[].mimeType",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The media type of the file, as the message named it."
      },
      {
        "path": "data[].size",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The size of the file in bytes."
      },
      {
        "path": "data[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.",
        "values": [
          "pending",
          "stored",
          "too_large",
          "not_kept",
          "removed"
        ]
      },
      {
        "path": "data[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`."
      },
      {
        "path": "data[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise."
      },
      {
        "path": "data[].disposition",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.",
        "values": [
          "inline",
          "attachment"
        ]
      },
      {
        "path": "data[].downloadUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file itself, as a download. It needs no key, so it can be handed on. `null` unless the file is `stored`."
      },
      {
        "path": "data[].inlineUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file as an image to show in place, where the HTML names it by `cid:`. Only for a stored PNG, JPEG, GIF or WebP file, and `null` otherwise."
      },
      {
        "path": "data[].expiresAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When `downloadUrl` and `inlineUrl` stop working. `null` when there is no link."
      },
      {
        "path": "total",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many items match in all, on every page together."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more items follow this page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOUND_ATTACHMENT,
    "call": "attachment",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inbound_attachment",
    "command": "opensend inbound attachment",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "attachment",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of one file of the email, such as `att_01_0`.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"attachment\"",
        "required": true,
        "description": "Always `attachment`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "filename",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "mimeType",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The media type of the file, as the message named it."
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The size of the file in bytes."
      },
      {
        "path": "state",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.",
        "values": [
          "pending",
          "stored",
          "too_large",
          "not_kept",
          "removed"
        ]
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`."
      },
      {
        "path": "contentId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise."
      },
      {
        "path": "disposition",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.",
        "values": [
          "inline",
          "attachment"
        ]
      },
      {
        "path": "downloadUrl",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file itself, as a download. It needs no key, so it can be handed on. `null` unless the file is `stored`."
      },
      {
        "path": "inlineUrl",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file as an image to show in place, where the HTML names it by `cid:`. Only for a stored PNG, JPEG, GIF or WebP file, and `null` otherwise."
      },
      {
        "path": "expiresAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When `downloadUrl` and `inlineUrl` stop working. `null` when there is no link."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOUND_UPDATE,
    "call": "update",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "inbound_update",
    "command": "opensend inbound update",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      },
      {
        "path": "removeAttachments",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of files to delete. Each stays in `files` with the state `removed`, so the email still lists what arrived.",
        "note": "Up to 50 items."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbound_email\"",
        "required": true,
        "description": "Always `inbound_email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the received email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it came from."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name of the sender, or `null` when the message gave none."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it was sent to, on one of your domains."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain of yours that received it."
      },
      {
        "path": "spam",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether it was judged to be spam."
      },
      {
        "path": "senderCheck",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent.",
        "values": [
          "verified",
          "failed",
          "unknown"
        ]
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The size of the whole message in bytes."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many files were attached."
      },
      {
        "path": "files",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The attached files. `inbound.attachments` answers a link to download each one."
      },
      {
        "path": "files[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "files[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "files[].mimeType",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The media type of the file, as the message named it."
      },
      {
        "path": "files[].size",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The size of the file in bytes."
      },
      {
        "path": "files[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the file is kept: `stored` when it can be downloaded, `pending` while it waits to be copied, `too_large` when it is over the limit, `not_kept` when it was not copied (`reason` says why), `removed` once it was deleted.",
        "values": [
          "pending",
          "stored",
          "too_large",
          "not_kept",
          "removed"
        ]
      },
      {
        "path": "files[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why the file is not kept, in words, such as a full storage. `null` while it is `stored` or `pending`."
      },
      {
        "path": "files[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The `Content-ID` the message gave the file, without its angle brackets. The HTML of the message names the file as `cid:` and this id to show it in place. Read only from a message whose HTML does that, and `null` otherwise."
      },
      {
        "path": "files[].disposition",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How the message meant the file: `inline` to be shown inside its HTML, `attachment` to be downloaded. Read like `contentId`, and `null` when the message said nothing.",
        "values": [
          "inline",
          "attachment"
        ]
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it arrived."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "truncated",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the message was too long to keep whole."
      },
      {
        "path": "bodyReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why `text` and `html` are both `null`, in words. Either the storage of the plan was full when it arrived, and the sender, the recipient, the subject and the files are kept as always. Or it is an email from OpenSend with a secret in it, such as a sign-in code: its subject is masked, and only the person it was sent to can read it, signed in to the dashboard. `null` when the message was kept."
      },
      {
        "path": "messageId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The `Message-ID` header of the message."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOUND_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "inbound_remove",
    "command": "opensend inbound remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "inbound",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the item.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What kind of thing was removed.",
        "values": [
          "list",
          "email",
          "broadcast",
          "audience",
          "template",
          "template_version",
          "automation_version",
          "template_starter",
          "automation",
          "metrics",
          "domain",
          "api_key",
          "webhook",
          "log",
          "workspace",
          "member",
          "method",
          "account",
          "inbound_email",
          "webhook_delivery",
          "contact",
          "plan",
          "plan_change",
          "checkout",
          "invoice",
          "ask_answer",
          "suppression",
          "chat",
          "automation_run",
          "event",
          "event_receipt",
          "import",
          "import_inventory",
          "topic",
          "contact_property",
          "image",
          "server",
          "statistics",
          "attachment",
          "dns_connection",
          "dns_connection_start",
          "domain_dns",
          "domain_publish",
          "inbox",
          "inbox_label",
          "thread",
          "thread_email",
          "note",
          "draft",
          "draft_text"
        ]
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of what was removed."
      },
      {
        "path": "deleted",
        "depth": 0,
        "type": "true",
        "required": true,
        "description": "Always `true`: it is gone for good."
      }
    ]
  },
]
