import {
  DOCS_SAMPLE_EVENTS_SEND,
  DOCS_SAMPLE_EVENTS_CREATE,
  DOCS_SAMPLE_EVENTS_LIST,
  DOCS_SAMPLE_EVENTS_GET,
  DOCS_SAMPLE_EVENTS_UPDATE,
  DOCS_SAMPLE_EVENTS_REMOVE,
} from '@/constants/docs-samples/events.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_EVENTS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_EVENTS_SEND,
    "call": "send",
    "scope": "events:write",
    "alsoNeeds": null,
    "tool": "events_send",
    "command": "opensend events send",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the event, such as `order.paid`. A new name is defined as it is sent. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The address of the person it is about. Give this or `contactId`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the contact it is about. Give this or `email`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "Values that come with the event, up to 10 KB. They fill `{{name}}` slots in emails and can be tested by conditions."
      },
      {
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own that makes a repeat of this request answer with the first result and start nothing. The `Idempotency-Key` header does the same."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"event_receipt\"",
        "required": true,
        "description": "Always `event_receipt`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of this one event that was sent."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the event."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person it was about."
      },
      {
        "path": "contactId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null`."
      },
      {
        "path": "data",
        "depth": 0,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data that came with it."
      },
      {
        "path": "started",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many runs it started."
      },
      {
        "path": "resumed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many waiting runs it let go on."
      },
      {
        "path": "exited",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many runs it ended."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was received."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EVENTS_CREATE,
    "call": "create",
    "scope": "events:write",
    "alsoNeeds": null,
    "tool": "events_create",
    "command": "opensend events create",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name for the event, such as `order.paid`: up to 64 letters, digits, dots, dashes, colons and underscores, starting with a letter or a digit. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused."
      },
      {
        "path": "schema",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "The type each value of its data has to have when it is given, by name: `string`, `number`, `boolean` or `date`. A value that reads as its type, such as `\"49\"` for a number, is turned into it. Without it the event takes any data."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"event\"",
        "required": true,
        "description": "Always `event`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the event, such as `order.paid`."
      },
      {
        "path": "schema",
        "depth": 0,
        "type": "Record<string, string> | null",
        "required": true,
        "description": "The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data."
      },
      {
        "path": "received",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it has been sent."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last sent, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the event was first defined or sent."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EVENTS_LIST,
    "call": "list",
    "scope": "events:read",
    "alsoNeeds": null,
    "tool": "events_list",
    "command": "opensend events list",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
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
        "type": "\"event\"",
        "required": true,
        "description": "Always `event`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the event, such as `order.paid`."
      },
      {
        "path": "data[].schema",
        "depth": 1,
        "type": "Record<string, string> | null",
        "required": true,
        "description": "The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data."
      },
      {
        "path": "data[].received",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many times it has been sent."
      },
      {
        "path": "data[].lastReceivedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it was last sent, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the event was first defined or sent."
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
    ...DOCS_SAMPLE_EVENTS_GET,
    "call": "get",
    "scope": "events:read",
    "alsoNeeds": null,
    "tool": "events_get",
    "command": "opensend events get",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id or the name of the event.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"event\"",
        "required": true,
        "description": "Always `event`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the event, such as `order.paid`."
      },
      {
        "path": "schema",
        "depth": 0,
        "type": "Record<string, string> | null",
        "required": true,
        "description": "The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data."
      },
      {
        "path": "received",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it has been sent."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last sent, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the event was first defined or sent."
      },
      {
        "path": "recent",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The latest times it was sent, newest first, with what each one set off."
      },
      {
        "path": "recent[].object",
        "depth": 1,
        "type": "\"event_receipt\"",
        "required": true,
        "description": "Always `event_receipt`."
      },
      {
        "path": "recent[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of this one event that was sent."
      },
      {
        "path": "recent[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the event."
      },
      {
        "path": "recent[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person it was about."
      },
      {
        "path": "recent[].contactId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of their contact, or `null`."
      },
      {
        "path": "recent[].data",
        "depth": 1,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The data that came with it."
      },
      {
        "path": "recent[].started",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs it started."
      },
      {
        "path": "recent[].resumed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many waiting runs it let go on."
      },
      {
        "path": "recent[].exited",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many runs it ended."
      },
      {
        "path": "recent[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was received."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EVENTS_UPDATE,
    "call": "update",
    "scope": "events:write",
    "alsoNeeds": null,
    "tool": "events_update",
    "command": "opensend events update",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id or the name of the event.",
        "note": "Up to 120 characters."
      },
      {
        "path": "schema",
        "depth": 0,
        "type": "Record<string, string> | null",
        "required": true,
        "description": "The type each value of its data has to have when it is given, by name, or `null` to take any data."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"event\"",
        "required": true,
        "description": "Always `event`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the event, such as `order.paid`."
      },
      {
        "path": "schema",
        "depth": 0,
        "type": "Record<string, string> | null",
        "required": true,
        "description": "The type each value of its data has to have when it is given: `string`, `number`, `boolean` or `date`. `null` takes any data."
      },
      {
        "path": "received",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it has been sent."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it was last sent, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the event was first defined or sent."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EVENTS_REMOVE,
    "call": "remove",
    "scope": "events:write",
    "alsoNeeds": null,
    "tool": "events_remove",
    "command": "opensend events remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "events",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id or the name of the event.",
        "note": "Up to 120 characters."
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
