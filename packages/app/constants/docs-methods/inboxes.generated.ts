import {
  DOCS_SAMPLE_INBOXES_CREATE,
  DOCS_SAMPLE_INBOXES_LIST,
  DOCS_SAMPLE_INBOXES_GET,
  DOCS_SAMPLE_INBOXES_UPDATE,
  DOCS_SAMPLE_INBOXES_REMOVE,
} from '@/constants/docs-samples/inboxes.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_INBOXES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_INBOXES_CREATE,
    "call": "create",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "inboxes_create",
    "command": "opensend inboxes create",
    "sdk": true,
    "signedIn": false,
    "namespace": "inboxes",
    "input": [
      {
        "path": "address",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address, such as `support@example.com`, on a verified domain of the workspace."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What your team calls it, 64 characters at most. Without it, the address."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The name readers see beside the address, such as `Acme Support`.",
        "note": "Up to 78 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbox\"",
        "required": true,
        "description": "Always `inbox`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox."
      },
      {
        "path": "address",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it receives at and answers from."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What your team calls it. The address, until you name it."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name readers see beside the address on mail from it, or `null`."
      },
      {
        "path": "unread",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many threads of its Inbox folder are unread."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When mail that is not spam last arrived, or `null` if none has."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the inbox was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its name, sender name, labels or agent last changed."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the domain its address is on, or `null` once that domain is gone."
      },
      {
        "path": "receiving",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether mail to it arrives here, which the MX record of its domain decides."
      },
      {
        "path": "drafts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait to be sent."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The labels its threads can have, oldest first."
      },
      {
        "path": "labels[].object",
        "depth": 1,
        "type": "\"inbox_label\"",
        "required": true,
        "description": "Always `inbox_label`."
      },
      {
        "path": "labels[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "labels[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "labels[].color",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "labels[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the label was made."
      },
      {
        "path": "agent",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The agent of the inbox, which sorts new mail and drafts answers."
      },
      {
        "path": "agent.instructions",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What the agent was told about handling the mail of this inbox, or `null`."
      },
      {
        "path": "agent.tone",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How its drafts sound, or `null` when that is left to it.",
        "values": [
          "concise_professional",
          "concise_casual",
          "expanded_professional",
          "expanded_casual"
        ]
      },
      {
        "path": "agent.actions",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "What it may do. It works once it has instructions and at least one action.",
        "values": [
          "draft_reply",
          "forward_thread",
          "add_labels",
          "assign_thread",
          "mark_as_spam",
          "archive",
          "move_to_trash"
        ]
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOXES_LIST,
    "call": "list",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inboxes_list",
    "command": "opensend inboxes list",
    "sdk": true,
    "signedIn": false,
    "namespace": "inboxes",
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
        "type": "\"inbox\"",
        "required": true,
        "description": "Always `inbox`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the inbox."
      },
      {
        "path": "data[].address",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address it receives at and answers from."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What your team calls it. The address, until you name it."
      },
      {
        "path": "data[].fromName",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The name readers see beside the address on mail from it, or `null`."
      },
      {
        "path": "data[].unread",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many threads of its Inbox folder are unread."
      },
      {
        "path": "data[].lastReceivedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When mail that is not spam last arrived, or `null` if none has."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the inbox was made."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When its name, sender name, labels or agent last changed."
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
    ...DOCS_SAMPLE_INBOXES_GET,
    "call": "get",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "inboxes_get",
    "command": "opensend inboxes get",
    "sdk": true,
    "signedIn": false,
    "namespace": "inboxes",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox, or its address.",
        "note": "Up to 254 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbox\"",
        "required": true,
        "description": "Always `inbox`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox."
      },
      {
        "path": "address",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it receives at and answers from."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What your team calls it. The address, until you name it."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name readers see beside the address on mail from it, or `null`."
      },
      {
        "path": "unread",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many threads of its Inbox folder are unread."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When mail that is not spam last arrived, or `null` if none has."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the inbox was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its name, sender name, labels or agent last changed."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the domain its address is on, or `null` once that domain is gone."
      },
      {
        "path": "receiving",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether mail to it arrives here, which the MX record of its domain decides."
      },
      {
        "path": "drafts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait to be sent."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The labels its threads can have, oldest first."
      },
      {
        "path": "labels[].object",
        "depth": 1,
        "type": "\"inbox_label\"",
        "required": true,
        "description": "Always `inbox_label`."
      },
      {
        "path": "labels[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "labels[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "labels[].color",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "labels[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the label was made."
      },
      {
        "path": "agent",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The agent of the inbox, which sorts new mail and drafts answers."
      },
      {
        "path": "agent.instructions",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What the agent was told about handling the mail of this inbox, or `null`."
      },
      {
        "path": "agent.tone",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How its drafts sound, or `null` when that is left to it.",
        "values": [
          "concise_professional",
          "concise_casual",
          "expanded_professional",
          "expanded_casual"
        ]
      },
      {
        "path": "agent.actions",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "What it may do. It works once it has instructions and at least one action.",
        "values": [
          "draft_reply",
          "forward_thread",
          "add_labels",
          "assign_thread",
          "mark_as_spam",
          "archive",
          "move_to_trash"
        ]
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOXES_UPDATE,
    "call": "update",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "inboxes_update",
    "command": "opensend inboxes update",
    "sdk": true,
    "signedIn": false,
    "namespace": "inboxes",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox, or its address.",
        "note": "Up to 254 characters."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What your team calls it, 64 characters at most."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The name readers see beside the address. `null` leaves only the address.",
        "note": "Up to 78 characters."
      },
      {
        "path": "agent",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "The agent that sorts new mail and drafts answers, a language model reached through OpenRouter in the hosted service. It sends nothing. What you leave out stays as it is."
      },
      {
        "path": "agent.instructions",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "What to do with new mail, in your own words, 4,000 characters at most. `null` turns the agent off."
      },
      {
        "path": "agent.tone",
        "depth": 1,
        "type": "string | null",
        "required": false,
        "description": "How its drafts sound. `null` leaves that to it.",
        "values": [
          "concise_professional",
          "concise_casual",
          "expanded_professional",
          "expanded_casual"
        ]
      },
      {
        "path": "agent.actions",
        "depth": 1,
        "type": "string[]",
        "required": false,
        "description": "Everything it may do. It never sends: an answer or a forward waits as a draft. An empty list turns it off.",
        "values": [
          "draft_reply",
          "forward_thread",
          "add_labels",
          "assign_thread",
          "mark_as_spam",
          "archive",
          "move_to_trash"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbox\"",
        "required": true,
        "description": "Always `inbox`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox."
      },
      {
        "path": "address",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address it receives at and answers from."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What your team calls it. The address, until you name it."
      },
      {
        "path": "fromName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name readers see beside the address on mail from it, or `null`."
      },
      {
        "path": "unread",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many threads of its Inbox folder are unread."
      },
      {
        "path": "lastReceivedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When mail that is not spam last arrived, or `null` if none has."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the inbox was made."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its name, sender name, labels or agent last changed."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the domain its address is on, or `null` once that domain is gone."
      },
      {
        "path": "receiving",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether mail to it arrives here, which the MX record of its domain decides."
      },
      {
        "path": "drafts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait to be sent."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The labels its threads can have, oldest first."
      },
      {
        "path": "labels[].object",
        "depth": 1,
        "type": "\"inbox_label\"",
        "required": true,
        "description": "Always `inbox_label`."
      },
      {
        "path": "labels[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "labels[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "labels[].color",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "labels[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the label was made."
      },
      {
        "path": "agent",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The agent of the inbox, which sorts new mail and drafts answers."
      },
      {
        "path": "agent.instructions",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What the agent was told about handling the mail of this inbox, or `null`."
      },
      {
        "path": "agent.tone",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How its drafts sound, or `null` when that is left to it.",
        "values": [
          "concise_professional",
          "concise_casual",
          "expanded_professional",
          "expanded_casual"
        ]
      },
      {
        "path": "agent.actions",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "What it may do. It works once it has instructions and at least one action.",
        "values": [
          "draft_reply",
          "forward_thread",
          "add_labels",
          "assign_thread",
          "mark_as_spam",
          "archive",
          "move_to_trash"
        ]
      }
    ]
  },
  {
    ...DOCS_SAMPLE_INBOXES_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "inboxes_remove",
    "command": "opensend inboxes remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "inboxes",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox, or its address.",
        "note": "Up to 254 characters."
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
