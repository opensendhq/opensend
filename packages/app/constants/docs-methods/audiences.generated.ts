import {
  DOCS_SAMPLE_AUDIENCES_CREATE,
  DOCS_SAMPLE_AUDIENCES_LIST,
  DOCS_SAMPLE_AUDIENCES_GET,
  DOCS_SAMPLE_AUDIENCES_UPDATE,
  DOCS_SAMPLE_AUDIENCES_REMOVE,
  DOCS_SAMPLE_AUDIENCES_JOIN,
  DOCS_SAMPLE_AUDIENCES_LEAVE,
} from '@/constants/docs-samples/audiences.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_AUDIENCES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_AUDIENCES_CREATE,
    "call": "create",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "audiences_create",
    "command": "opensend audiences create",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name for the audience, such as `Newsletter`.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"audience\"",
        "required": true,
        "description": "Always `audience`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the audience."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the audience."
      },
      {
        "path": "contacts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many contacts are in it."
      },
      {
        "path": "subscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them are subscribed."
      },
      {
        "path": "unsubscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them have unsubscribed."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the audience was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUDIENCES_LIST,
    "call": "list",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "audiences_list",
    "command": "opensend audiences list",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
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
        "path": "contact",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the audiences this contact is in, by the id of the contact or their address. They come in the order the contact joined them.",
        "note": "Up to 120 characters."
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
        "type": "\"audience\"",
        "required": true,
        "description": "Always `audience`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the audience."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the audience."
      },
      {
        "path": "data[].contacts",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many contacts are in it."
      },
      {
        "path": "data[].subscribed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them are subscribed."
      },
      {
        "path": "data[].unsubscribed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many of them have unsubscribed."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the audience was made."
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
    ...DOCS_SAMPLE_AUDIENCES_GET,
    "call": "get",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "audiences_get",
    "command": "opensend audiences get",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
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
        "type": "\"audience\"",
        "required": true,
        "description": "Always `audience`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the audience."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the audience."
      },
      {
        "path": "contacts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many contacts are in it."
      },
      {
        "path": "subscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them are subscribed."
      },
      {
        "path": "unsubscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them have unsubscribed."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the audience was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUDIENCES_UPDATE,
    "call": "update",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "audiences_update",
    "command": "opensend audiences update",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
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
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The new name of the audience.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"audience\"",
        "required": true,
        "description": "Always `audience`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the audience."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the audience."
      },
      {
        "path": "contacts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many contacts are in it."
      },
      {
        "path": "subscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them are subscribed."
      },
      {
        "path": "unsubscribed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many of them have unsubscribed."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the audience was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUDIENCES_REMOVE,
    "call": "remove",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "audiences_remove",
    "command": "opensend audiences remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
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
  {
    ...DOCS_SAMPLE_AUDIENCES_JOIN,
    "call": "join",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "audiences_join",
    "command": "opensend audiences join",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "contact",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact, or their address.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "unsubscribedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "unsubscribeReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_AUDIENCES_LEAVE,
    "call": "leave",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "audiences_leave",
    "command": "opensend audiences leave",
    "sdk": true,
    "signedIn": false,
    "namespace": "audiences",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the audience.",
        "note": "Up to 64 characters."
      },
      {
        "path": "contact",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact, or their address.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "unsubscribedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "unsubscribeReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
      }
    ]
  },
]
