import {
  DOCS_SAMPLE_SUPPRESSIONS_CREATE,
  DOCS_SAMPLE_SUPPRESSIONS_LIST,
  DOCS_SAMPLE_SUPPRESSIONS_REMOVE,
} from '@/constants/docs-samples/suppressions.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_SUPPRESSIONS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_SUPPRESSIONS_CREATE,
    "call": "create",
    "scope": "suppressions:write",
    "alsoNeeds": null,
    "tool": "suppressions_create",
    "command": "opensend suppressions create",
    "sdk": true,
    "signedIn": false,
    "namespace": "suppressions",
    "input": [
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address to stop sending to.",
        "note": "Up to 500 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"suppression\"",
        "required": true,
        "description": "Always `suppression`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the entry."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address that is not sent to."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Why it is on the list: `bounce`, `complaint` or `manual` when you put it there.",
        "values": [
          "bounce",
          "complaint",
          "manual"
        ]
      },
      {
        "path": "detail",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "More about the reason, or `null`."
      },
      {
        "path": "removable",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the entry can be removed. One that complained cannot, unless the service a server of your own sends through allows it."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the address was put on the list."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_SUPPRESSIONS_LIST,
    "call": "list",
    "scope": "suppressions:read",
    "alsoNeeds": null,
    "tool": "suppressions_list",
    "command": "opensend suppressions list",
    "sdk": true,
    "signedIn": false,
    "namespace": "suppressions",
    "input": [
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only addresses that contain this text.",
        "note": "Up to 500 characters."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only entries with this reason: `bounce`, `complaint` or `manual`.",
        "values": [
          "bounce",
          "complaint",
          "manual"
        ]
      },
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many entries to return, from 1 to 100. Without it you get 25."
      },
      {
        "path": "cursor",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The `next` value of the page before, to read the page after it.",
        "note": "Up to 2,500 characters."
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
        "description": "The entries on this page, newest first."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"suppression\"",
        "required": true,
        "description": "Always `suppression`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the entry."
      },
      {
        "path": "data[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address that is not sent to."
      },
      {
        "path": "data[].reason",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Why it is on the list: `bounce`, `complaint` or `manual` when you put it there.",
        "values": [
          "bounce",
          "complaint",
          "manual"
        ]
      },
      {
        "path": "data[].detail",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "More about the reason, or `null`."
      },
      {
        "path": "data[].removable",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the entry can be removed. One that complained cannot, unless the service a server of your own sends through allows it."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the address was put on the list."
      },
      {
        "path": "hasMore",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether more entries follow this page."
      },
      {
        "path": "next",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The value to send as `cursor` for the next page, or `null` at the end."
      },
      {
        "path": "connected",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether sending is connected. Without it the list is empty."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_SUPPRESSIONS_REMOVE,
    "call": "remove",
    "scope": "suppressions:write",
    "alsoNeeds": null,
    "tool": "suppressions_remove",
    "command": "opensend suppressions remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "suppressions",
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
