import {
  DOCS_SAMPLE_API_KEYS_CREATE,
  DOCS_SAMPLE_API_KEYS_ENROLL,
  DOCS_SAMPLE_API_KEYS_LIST,
  DOCS_SAMPLE_API_KEYS_REMOVE,
} from '@/constants/docs-samples/api-keys.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_API_KEYS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_API_KEYS_CREATE,
    "call": "create",
    "scope": "api_keys:write",
    "alsoNeeds": null,
    "tool": "api_keys_create",
    "command": "opensend api-keys create",
    "sdk": true,
    "signedIn": false,
    "namespace": "apiKeys",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name to recognise the key by, such as the app that uses it.",
        "note": "Up to 120 characters."
      },
      {
        "path": "access",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What the key may do: `full` for everything, `sending` for sending email and nothing else. Without it the key gets `sending`.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the one domain the key may send from. Only for a key with `sending` access.",
        "note": "Up to 64 characters."
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`live` for a key that sends real email. `test` for a key of the sandbox: every email it sends is simulated, reaches nobody and needs no verified domain. A test key always has `sending` access, and it may also read test emails with `emails.get` and `emails.list`. Without it the key is `live`.",
        "values": [
          "live",
          "test"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"api_key\"",
        "required": true,
        "description": "Always `api_key`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the key."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name you gave the key."
      },
      {
        "path": "access",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the key may do: `full` for everything, `sending` for sending email and nothing else.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "preview",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The prefix and the last four characters of the key."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the one domain a sending key may send from, or `null` when it may send from any."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name of that domain, or `null`."
      },
      {
        "path": "lastUsedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the key last made a request, or `null` if it never has."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the key was made."
      },
      {
        "path": "token",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The key itself. It is shown this once and cannot be read again."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_API_KEYS_ENROLL,
    "call": "enroll",
    "scope": "api_keys:write",
    "alsoNeeds": null,
    "tool": "api_keys_enroll",
    "command": "opensend api-keys enroll",
    "sdk": true,
    "signedIn": false,
    "namespace": "apiKeys",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A name to recognise the key by, such as the app that holds it.",
        "note": "Up to 120 characters."
      },
      {
        "path": "token",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The key itself, as Resend gave it. It starts with `re_`. It is checked with Resend, kept as a hash and never shown again."
      },
      {
        "path": "access",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What the key may do here: `full` or `sending`. Without it the key keeps what it may do at Resend. A key that only sends there cannot be given `full`.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the one domain the key may send from. Only for a key with `sending` access.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"api_key\"",
        "required": true,
        "description": "Always `api_key`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the key."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name you gave the key."
      },
      {
        "path": "access",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the key may do: `full` for everything, `sending` for sending email and nothing else.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "preview",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The prefix and the last four characters of the key."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the one domain a sending key may send from, or `null` when it may send from any."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The name of that domain, or `null`."
      },
      {
        "path": "lastUsedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the key last made a request, or `null` if it never has."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the key was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_API_KEYS_LIST,
    "call": "list",
    "scope": "api_keys:read",
    "alsoNeeds": null,
    "tool": "api_keys_list",
    "command": "opensend api-keys list",
    "sdk": true,
    "signedIn": false,
    "namespace": "apiKeys",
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
        "path": "access",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only keys with this access: `full` or `sending`.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only keys in this mode: `live` or `test`.",
        "values": [
          "live",
          "test"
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
        "type": "\"api_key\"",
        "required": true,
        "description": "Always `api_key`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the key."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name you gave the key."
      },
      {
        "path": "data[].access",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the key may do: `full` for everything, `sending` for sending email and nothing else.",
        "values": [
          "full",
          "sending"
        ]
      },
      {
        "path": "data[].mode",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`live` for a key that sends real email, `test` for a key whose emails are simulated and reach nobody.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "data[].preview",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The prefix and the last four characters of the key."
      },
      {
        "path": "data[].domainId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the one domain a sending key may send from, or `null` when it may send from any."
      },
      {
        "path": "data[].domain",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The name of that domain, or `null`."
      },
      {
        "path": "data[].lastUsedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the key last made a request, or `null` if it never has."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the key was made."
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
    ...DOCS_SAMPLE_API_KEYS_REMOVE,
    "call": "remove",
    "scope": "api_keys:write",
    "alsoNeeds": null,
    "tool": "api_keys_remove",
    "command": "opensend api-keys remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "apiKeys",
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
