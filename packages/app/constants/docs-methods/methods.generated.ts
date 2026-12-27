import {
  DOCS_SAMPLE_METHODS_LIST,
} from '@/constants/docs-samples/methods.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_METHODS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_METHODS_LIST,
    "call": "list",
    "scope": "methods:read",
    "tool": "methods_list",
    "command": "opensend methods list",
    "sdk": true,
    "signedIn": false,
    "namespace": "methods",
    "input": [
      {
        "path": "namespace",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the methods of this group.",
        "values": [
          "emails",
          "broadcasts",
          "audiences",
          "templates",
          "automations",
          "metrics",
          "domains",
          "apiKeys",
          "webhooks",
          "logs",
          "workspace",
          "members",
          "methods",
          "account",
          "inbound",
          "contacts",
          "billing",
          "ask",
          "suppressions",
          "runs",
          "events",
          "imports",
          "topics",
          "contactProperties",
          "images",
          "server"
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
        "type": "\"method\"",
        "required": true,
        "description": "Always `method`."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the method, such as `emails.send`."
      },
      {
        "path": "data[].namespace",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The group the method belongs to.",
        "values": [
          "emails",
          "broadcasts",
          "audiences",
          "templates",
          "automations",
          "metrics",
          "domains",
          "apiKeys",
          "webhooks",
          "logs",
          "workspace",
          "members",
          "methods",
          "account",
          "inbound",
          "contacts",
          "billing",
          "ask",
          "suppressions",
          "runs",
          "events",
          "imports",
          "topics",
          "contactProperties",
          "images",
          "server"
        ]
      },
      {
        "path": "data[].call",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the method does within its group.",
        "values": [
          "send",
          "create",
          "get",
          "list",
          "update",
          "remove",
          "verify",
          "publish",
          "pause",
          "resume",
          "invite",
          "test",
          "deliveries",
          "redeliver",
          "plans",
          "checkout",
          "portal",
          "close",
          "invoices",
          "batch",
          "cancel",
          "retry",
          "chats",
          "chat",
          "save",
          "forget",
          "duplicate",
          "enroll",
          "versions",
          "version",
          "starters",
          "starter",
          "restore",
          "backfill",
          "inspect",
          "render",
          "edit",
          "join",
          "leave",
          "add",
          "upload",
          "attachments",
          "attachment",
          "connections",
          "connect",
          "disconnect",
          "claim",
          "dns",
          "decline"
        ]
      },
      {
        "path": "data[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`query` for a method that only reads and is called with GET, `mutation` for every other method.",
        "values": [
          "query",
          "mutation"
        ]
      },
      {
        "path": "data[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The method in a few words."
      },
      {
        "path": "data[].description",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the method does."
      },
      {
        "path": "data[].ask",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "A sentence a person could say to the assistant to have it use this method. The assistant uses only the methods that have a `tool`."
      },
      {
        "path": "data[].effect",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it does to your data: `read`, `write`, `send` or `destroy`.",
        "values": [
          "read",
          "write",
          "send",
          "destroy"
        ]
      },
      {
        "path": "data[].scope",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The permission the caller needs. A method that answers a signed-in person only says so in its description, and no key can call it.",
        "values": [
          "emails:send",
          "emails:read",
          "emails:write",
          "broadcasts:read",
          "broadcasts:write",
          "audiences:read",
          "audiences:write",
          "templates:read",
          "templates:write",
          "automations:read",
          "automations:write",
          "metrics:read",
          "domains:read",
          "domains:write",
          "api_keys:read",
          "api_keys:write",
          "webhooks:read",
          "webhooks:write",
          "logs:read",
          "workspace:read",
          "workspace:write",
          "methods:read",
          "account:read",
          "suppressions:read",
          "suppressions:write",
          "events:read",
          "events:write",
          "imports:read",
          "imports:write",
          "images:read",
          "images:write"
        ]
      },
      {
        "path": "data[].http",
        "depth": 1,
        "type": "object",
        "required": true,
        "description": "How to call it over HTTP."
      },
      {
        "path": "data[].http.method",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The HTTP verb.",
        "values": [
          "GET",
          "POST",
          "PATCH",
          "DELETE"
        ]
      },
      {
        "path": "data[].http.path",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The path, with each value to fill in written in braces, such as `{id}` or `{automationId}`."
      },
      {
        "path": "data[].tool",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The name of the same method as an MCP tool, or null for the few that are not tools."
      },
      {
        "path": "data[].sample",
        "depth": 1,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "An input that works, to start from."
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
]
