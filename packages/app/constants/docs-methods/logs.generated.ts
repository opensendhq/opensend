import {
  DOCS_SAMPLE_LOGS_LIST,
  DOCS_SAMPLE_LOGS_GET,
} from '@/constants/docs-samples/logs.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_LOGS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_LOGS_LIST,
    "call": "list",
    "scope": "logs:read",
    "alsoNeeds": null,
    "tool": "logs_list",
    "command": "opensend logs list",
    "sdk": true,
    "signedIn": false,
    "namespace": "logs",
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
        "path": "method",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only requests with this HTTP verb.",
        "values": [
          "GET",
          "POST",
          "PUT",
          "PATCH",
          "DELETE"
        ]
      },
      {
        "path": "outcome",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only requests that ended this way: `success`, `client_error` or `server_error`.",
        "values": [
          "success",
          "client_error",
          "server_error"
        ]
      },
      {
        "path": "keyId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only requests made with this API key."
      },
      {
        "path": "resourceId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only requests that made or changed the thing with this id, such as an email."
      },
      {
        "path": "tool",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only MCP requests that called this tool."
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
        "type": "\"log\"",
        "required": true,
        "description": "Always `log`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the log entry."
      },
      {
        "path": "data[].method",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The HTTP verb of the request.",
        "values": [
          "GET",
          "POST",
          "PUT",
          "PATCH",
          "DELETE"
        ]
      },
      {
        "path": "data[].path",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The path that was asked for."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The HTTP status of the answer."
      },
      {
        "path": "data[].outcome",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`success` for a 2xx answer, `client_error` for 4xx, `server_error` for 5xx.",
        "values": [
          "success",
          "client_error",
          "server_error"
        ]
      },
      {
        "path": "data[].durationMs",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How long the request took, in milliseconds."
      },
      {
        "path": "data[].keyId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the API key that made it, or `null`."
      },
      {
        "path": "data[].mode",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`test` when a test key made the request, otherwise `live`.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "data[].userAgent",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the client called itself."
      },
      {
        "path": "data[].requestId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id the answer carried in its request id header. Empty on an older entry."
      },
      {
        "path": "data[].error",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "Why the request failed, or `null` when it did not."
      },
      {
        "path": "data[].error.type",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The kind of error, as in the answer."
      },
      {
        "path": "data[].error.code",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The code of the error, as in the answer."
      },
      {
        "path": "data[].error.message",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the answer said was wrong."
      },
      {
        "path": "data[].resource",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "What a request that changed something made or changed, or `null`."
      },
      {
        "path": "data[].resource.object",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The kind of thing, such as `email` or `domain`."
      },
      {
        "path": "data[].resource.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Its id."
      },
      {
        "path": "data[].tool",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The tool an MCP request called, such as `emails_send`, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the request was made."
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
    ...DOCS_SAMPLE_LOGS_GET,
    "call": "get",
    "scope": "logs:read",
    "alsoNeeds": null,
    "tool": "logs_get",
    "command": "opensend logs get",
    "sdk": true,
    "signedIn": false,
    "namespace": "logs",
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
        "type": "\"log\"",
        "required": true,
        "description": "Always `log`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the log entry."
      },
      {
        "path": "method",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The HTTP verb of the request.",
        "values": [
          "GET",
          "POST",
          "PUT",
          "PATCH",
          "DELETE"
        ]
      },
      {
        "path": "path",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The path that was asked for."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The HTTP status of the answer."
      },
      {
        "path": "outcome",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`success` for a 2xx answer, `client_error` for 4xx, `server_error` for 5xx.",
        "values": [
          "success",
          "client_error",
          "server_error"
        ]
      },
      {
        "path": "durationMs",
        "depth": 0,
        "type": "number",
        "required": true,
        "description": "How long the request took, in milliseconds."
      },
      {
        "path": "keyId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the API key that made it, or `null`."
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`test` when a test key made the request, otherwise `live`.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "userAgent",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the client called itself."
      },
      {
        "path": "requestId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id the answer carried in its request id header. Empty on an older entry."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "Why the request failed, or `null` when it did not."
      },
      {
        "path": "error.type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The kind of error, as in the answer."
      },
      {
        "path": "error.code",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The code of the error, as in the answer."
      },
      {
        "path": "error.message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the answer said was wrong."
      },
      {
        "path": "resource",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "What a request that changed something made or changed, or `null`."
      },
      {
        "path": "resource.object",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The kind of thing, such as `email` or `domain`."
      },
      {
        "path": "resource.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its id."
      },
      {
        "path": "tool",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The tool an MCP request called, such as `emails_send`, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the request was made."
      }
    ]
  },
]
