import {
  DOCS_SAMPLE_IMPORTS_INSPECT,
  DOCS_SAMPLE_IMPORTS_CREATE,
  DOCS_SAMPLE_IMPORTS_GET,
  DOCS_SAMPLE_IMPORTS_LIST,
  DOCS_SAMPLE_IMPORTS_CANCEL,
} from '@/constants/docs-samples/imports.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_IMPORTS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_IMPORTS_INSPECT,
    "call": "inspect",
    "scope": "imports:write",
    "alsoNeeds": null,
    "tool": "imports_inspect",
    "command": "opensend imports inspect",
    "sdk": true,
    "signedIn": false,
    "namespace": "imports",
    "input": [
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The service to read the account from. Without it, `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "apiKey",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"import_inventory\"",
        "required": true,
        "description": "Always `import_inventory`."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The service whose account was looked into: `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "resources",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Everything the key can read there, with how much of it there is."
      },
      {
        "path": "resources[].resource",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What was counted.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "resources[].count",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many the first page holds, up to 100."
      },
      {
        "path": "resources[].more",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether there are more than that."
      },
      {
        "path": "resources[].importable",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether an import brings it over."
      },
      {
        "path": "resources[].note",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What to know before bringing it over: why it stays behind when it does, or how it arrives. Empty when there is nothing to add."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMPORTS_CREATE,
    "call": "create",
    "scope": "imports:write",
    "alsoNeeds": null,
    "tool": "imports_create",
    "command": "opensend imports create",
    "sdk": true,
    "signedIn": false,
    "namespace": "imports",
    "input": [
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The service to read the account from. Without it, `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "apiKey",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A key of the other account with full access. At Resend it starts with `re_`. It is used to read, never to send or to change anything there."
      },
      {
        "path": "resources",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "What to bring over: any of `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` and `api_keys`. Without it, all of them.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"import\"",
        "required": true,
        "description": "Always `import`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the import."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The service it reads the account from: `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`.",
        "values": [
          "queued",
          "running",
          "completed",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "resources",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "What was asked for, in the order it is done.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "step",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What is being read right now, or `null`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One entry for each thing that was asked for, with what came over and what did not."
      },
      {
        "path": "report[].resource",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report[].found",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many the other account has, as far as the import has read."
      },
      {
        "path": "report[].created",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were made here."
      },
      {
        "path": "report[].reused",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were here already, from an earlier import or under the same name."
      },
      {
        "path": "report[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were left out. The notes say why."
      },
      {
        "path": "report[].notes",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "What was left out or changed on the way, each with its reason. The first 50 are kept."
      },
      {
        "path": "report[].notes[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the note is about: a domain, a template, an address."
      },
      {
        "path": "report[].notes[].reason",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What happened to it, and what to do about it when there is something."
      },
      {
        "path": "report[].notes[].domainId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it failed, or what it is waiting on before it tries again. `null` otherwise."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the import was started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMPORTS_GET,
    "call": "get",
    "scope": "imports:read",
    "alsoNeeds": null,
    "tool": "imports_get",
    "command": "opensend imports get",
    "sdk": true,
    "signedIn": false,
    "namespace": "imports",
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
        "type": "\"import\"",
        "required": true,
        "description": "Always `import`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the import."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The service it reads the account from: `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`.",
        "values": [
          "queued",
          "running",
          "completed",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "resources",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "What was asked for, in the order it is done.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "step",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What is being read right now, or `null`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One entry for each thing that was asked for, with what came over and what did not."
      },
      {
        "path": "report[].resource",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report[].found",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many the other account has, as far as the import has read."
      },
      {
        "path": "report[].created",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were made here."
      },
      {
        "path": "report[].reused",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were here already, from an earlier import or under the same name."
      },
      {
        "path": "report[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were left out. The notes say why."
      },
      {
        "path": "report[].notes",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "What was left out or changed on the way, each with its reason. The first 50 are kept."
      },
      {
        "path": "report[].notes[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the note is about: a domain, a template, an address."
      },
      {
        "path": "report[].notes[].reason",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What happened to it, and what to do about it when there is something."
      },
      {
        "path": "report[].notes[].domainId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it failed, or what it is waiting on before it tries again. `null` otherwise."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the import was started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMPORTS_LIST,
    "call": "list",
    "scope": "imports:read",
    "alsoNeeds": null,
    "tool": "imports_list",
    "command": "opensend imports list",
    "sdk": true,
    "signedIn": false,
    "namespace": "imports",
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
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only imports in this state.",
        "values": [
          "queued",
          "running",
          "completed",
          "failed",
          "canceled"
        ]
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
        "type": "\"import\"",
        "required": true,
        "description": "Always `import`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the import."
      },
      {
        "path": "data[].source",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The service it reads the account from: `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`.",
        "values": [
          "queued",
          "running",
          "completed",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "data[].resources",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "What was asked for, in the order it is done.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "data[].step",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What is being read right now, or `null`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "data[].report",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "One entry for each thing that was asked for, with what came over and what did not."
      },
      {
        "path": "data[].report[].resource",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "data[].report[].found",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many the other account has, as far as the import has read."
      },
      {
        "path": "data[].report[].created",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many were made here."
      },
      {
        "path": "data[].report[].reused",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many were here already, from an earlier import or under the same name."
      },
      {
        "path": "data[].report[].skipped",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "How many were left out. The notes say why."
      },
      {
        "path": "data[].report[].notes",
        "depth": 2,
        "type": "object[]",
        "required": true,
        "description": "What was left out or changed on the way, each with its reason. The first 50 are kept."
      },
      {
        "path": "data[].report[].notes[].name",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What the note is about: a domain, a template, an address."
      },
      {
        "path": "data[].report[].notes[].reason",
        "depth": 3,
        "type": "string",
        "required": true,
        "description": "What happened to it, and what to do about it when there is something."
      },
      {
        "path": "data[].report[].notes[].domainId",
        "depth": 3,
        "type": "string | null",
        "required": true,
        "description": "The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note."
      },
      {
        "path": "data[].error",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why it failed, or what it is waiting on before it tries again. `null` otherwise."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the import was started."
      },
      {
        "path": "data[].finishedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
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
    ...DOCS_SAMPLE_IMPORTS_CANCEL,
    "call": "cancel",
    "scope": "imports:write",
    "alsoNeeds": null,
    "tool": "imports_cancel",
    "command": "opensend imports cancel",
    "sdk": true,
    "signedIn": false,
    "namespace": "imports",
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
        "type": "\"import\"",
        "required": true,
        "description": "Always `import`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the import."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The service it reads the account from: `resend`.",
        "values": [
          "resend"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where it stands: `queued` before it starts, `running` while it reads, then `completed`, `failed` or `canceled`.",
        "values": [
          "queued",
          "running",
          "completed",
          "failed",
          "canceled"
        ]
      },
      {
        "path": "resources",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "What was asked for, in the order it is done.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "step",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What is being read right now, or `null`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One entry for each thing that was asked for, with what came over and what did not."
      },
      {
        "path": "report[].resource",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What was read: `domains`, `inboxes`, `suppressions`, `audiences`, `contacts`, `contact_properties`, `topics`, `templates`, `broadcasts`, `webhooks`, `events`, `automations` or `api_keys`.",
        "values": [
          "domains",
          "suppressions",
          "audiences",
          "contacts",
          "templates",
          "broadcasts",
          "webhooks",
          "api_keys",
          "topics",
          "contact_properties",
          "automations",
          "events",
          "inboxes"
        ]
      },
      {
        "path": "report[].found",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many the other account has, as far as the import has read."
      },
      {
        "path": "report[].created",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were made here."
      },
      {
        "path": "report[].reused",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were here already, from an earlier import or under the same name."
      },
      {
        "path": "report[].skipped",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were left out. The notes say why."
      },
      {
        "path": "report[].notes",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "What was left out or changed on the way, each with its reason. The first 50 are kept."
      },
      {
        "path": "report[].notes[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the note is about: a domain, a template, an address."
      },
      {
        "path": "report[].notes[].reason",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What happened to it, and what to do about it when there is something."
      },
      {
        "path": "report[].notes[].domainId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The id of a domain here whose records a DNS connection can publish: pass it to `domains.publish`. `null` for every other note."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why it failed, or what it is waiting on before it tries again. `null` otherwise."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the import was started."
      },
      {
        "path": "finishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it ended, or `null` while it runs."
      }
    ]
  },
]
