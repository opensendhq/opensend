import {
  DOCS_SAMPLE_TOPICS_CREATE,
  DOCS_SAMPLE_TOPICS_LIST,
  DOCS_SAMPLE_TOPICS_GET,
  DOCS_SAMPLE_TOPICS_UPDATE,
  DOCS_SAMPLE_TOPICS_REMOVE,
} from '@/constants/docs-samples/topics.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_TOPICS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_TOPICS_CREATE,
    "call": "create",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "topics_create",
    "command": "opensend topics create",
    "sdk": true,
    "signedIn": false,
    "namespace": "topics",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name for the topic, such as `Product news`.",
        "note": "Up to 120 characters."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A line about what the topic is, shown to readers.",
        "note": "Up to 300 characters."
      },
      {
        "path": "defaultSubscription",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`opt_in` when contacts get the topic unless they say no, `opt_out` when they only get it after they say yes. Without it, `opt_in`. It cannot be changed later.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "visibility",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`public` or `private`. Without it, `public`.",
        "values": [
          "public",
          "private"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"topic\"",
        "required": true,
        "description": "Always `topic`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the topic."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the topic, as readers see it."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the topic is about, as readers see it. Empty when not set."
      },
      {
        "path": "defaultSubscription",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "visibility",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do.",
        "values": [
          "public",
          "private"
        ]
      },
      {
        "path": "subscription",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TOPICS_LIST,
    "call": "list",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "topics_list",
    "command": "opensend topics list",
    "sdk": true,
    "signedIn": false,
    "namespace": "topics",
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
        "path": "contact",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of a contact, or their address. Each topic then says in `subscription` what that contact chose, or its default.",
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
        "type": "\"topic\"",
        "required": true,
        "description": "Always `topic`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the topic."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the topic, as readers see it."
      },
      {
        "path": "data[].description",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the topic is about, as readers see it. Empty when not set."
      },
      {
        "path": "data[].defaultSubscription",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "data[].visibility",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do.",
        "values": [
          "public",
          "private"
        ]
      },
      {
        "path": "data[].subscription",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the topic was made."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the topic last changed."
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
    ...DOCS_SAMPLE_TOPICS_GET,
    "call": "get",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "topics_get",
    "command": "opensend topics get",
    "sdk": true,
    "signedIn": false,
    "namespace": "topics",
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
        "type": "\"topic\"",
        "required": true,
        "description": "Always `topic`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the topic."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the topic, as readers see it."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the topic is about, as readers see it. Empty when not set."
      },
      {
        "path": "defaultSubscription",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "visibility",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do.",
        "values": [
          "public",
          "private"
        ]
      },
      {
        "path": "subscription",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TOPICS_UPDATE,
    "call": "update",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "topics_update",
    "command": "opensend topics update",
    "sdk": true,
    "signedIn": false,
    "namespace": "topics",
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
        "required": false,
        "description": "A new name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new description.",
        "note": "Up to 300 characters."
      },
      {
        "path": "visibility",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`public` or `private`.",
        "values": [
          "public",
          "private"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"topic\"",
        "required": true,
        "description": "Always `topic`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the topic."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the topic, as readers see it."
      },
      {
        "path": "description",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the topic is about, as readers see it. Empty when not set."
      },
      {
        "path": "defaultSubscription",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "visibility",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do.",
        "values": [
          "public",
          "private"
        ]
      },
      {
        "path": "subscription",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact.",
        "values": [
          "opt_in",
          "opt_out"
        ]
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the topic last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_TOPICS_REMOVE,
    "call": "remove",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "topics_remove",
    "command": "opensend topics remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "topics",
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
