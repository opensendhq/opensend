import {
  DOCS_SAMPLE_DOMAINS_CREATE,
  DOCS_SAMPLE_DOMAINS_VERIFY,
  DOCS_SAMPLE_DOMAINS_CONNECTIONS,
  DOCS_SAMPLE_DOMAINS_CONNECT,
  DOCS_SAMPLE_DOMAINS_DISCONNECT,
  DOCS_SAMPLE_DOMAINS_GET,
  DOCS_SAMPLE_DOMAINS_LIST,
  DOCS_SAMPLE_DOMAINS_UPDATE,
  DOCS_SAMPLE_DOMAINS_REMOVE,
  DOCS_SAMPLE_DOMAINS_DNS,
  DOCS_SAMPLE_DOMAINS_PUBLISH,
  DOCS_SAMPLE_DOMAINS_CLAIM,
} from '@/constants/docs-samples/domains.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_DOMAINS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_DOMAINS_CREATE,
    "call": "create",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_create",
    "command": "opensend domains create",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain to send from, such as `mail.example.com`. A subdomain keeps your main domain apart from your sending.",
        "note": "Up to 120 characters."
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The region kept on the domain: `us-east-1`, `eu-west-1` or `ap-northeast-1`. It does not change how mail is sent. Without it, `us-east-1`.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether to count opens for mail from this domain. Without it, yes.",
        "note": "Default: `true`."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether to count clicks for mail from this domain. Without it, no.",
        "note": "Default: `false`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "records",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "records[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "records[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "records[].host",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "records[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "records[].priority",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "records[].ttl",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "records[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "events[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "events[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_VERIFY,
    "call": "verify",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_verify",
    "command": "opensend domains verify",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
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
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "records",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "records[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "records[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "records[].host",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "records[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "records[].priority",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "records[].ttl",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "records[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "events[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "events[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_CONNECTIONS,
    "call": "connections",
    "scope": "domains:read",
    "alsoNeeds": null,
    "tool": "domains_connections",
    "command": "opensend domains connections",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [],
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
        "description": "The connections of the workspace, newest first."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"dns_connection\"",
        "required": true,
        "description": "Always `dns_connection`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the connection."
      },
      {
        "path": "data[].provider",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The DNS provider it reaches, such as `cloudflare`."
      },
      {
        "path": "data[].account",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who allowed it at the DNS provider: the address they signed in with there."
      },
      {
        "path": "data[].accounts",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The accounts at the DNS provider whose zones it can write, by name."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`active` while it works, `needs_reauth` when the provider wants it allowed again, `revoked` once it was taken back, `error` when the provider refused it.",
        "values": [
          "active",
          "needs_reauth",
          "revoked",
          "error"
        ]
      },
      {
        "path": "data[].domains",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The domains whose records it writes."
      },
      {
        "path": "data[].records",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many records it has written and still keeps."
      },
      {
        "path": "data[].error",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What the provider last refused, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was made."
      },
      {
        "path": "connected",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether DNS connections are available here. Without them the list is empty and records are published by hand."
      },
      {
        "path": "connectable",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether `domains.connect` can start a connection from here. `false` where the sending platform cannot finish a connection started here, which is when `domains.connect` answers `dns_connect_unavailable`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_CONNECT,
    "call": "connect",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_connect",
    "command": "opensend domains connect",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"dns_connection_start\"",
        "required": true,
        "description": "Always `dns_connection_start`."
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The page where a person signs in to the DNS provider and allows the sending platform to write records. Open it in a browser, as a member of the workspace who is signed in to the dashboard: the provider sends them back to the dashboard, which finishes the connection for that workspace. It works once and runs out after 30 minutes."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_DISCONNECT,
    "call": "disconnect",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_disconnect",
    "command": "opensend domains disconnect",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the DNS connection, from `domains.connections`.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"dns_connection\"",
        "required": true,
        "description": "Always `dns_connection`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the connection that was removed."
      },
      {
        "path": "deleted",
        "depth": 0,
        "type": "true",
        "required": true,
        "description": "Always `true`: it is gone for good."
      },
      {
        "path": "removed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many records it had written that were taken out of the zones."
      },
      {
        "path": "restored",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many records it had replaced that were put back as they were."
      },
      {
        "path": "left",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Records that could not be taken out, each with why. Remove them at the provider."
      },
      {
        "path": "left[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name the record is at."
      },
      {
        "path": "left[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of the record, such as `TXT` or `MX`."
      },
      {
        "path": "left[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record holds."
      },
      {
        "path": "left[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Why it was left there, and what to do about it."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_GET,
    "call": "get",
    "scope": "domains:read",
    "alsoNeeds": null,
    "tool": "domains_get",
    "command": "opensend domains get",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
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
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "records",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "records[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "records[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "records[].host",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "records[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "records[].priority",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "records[].ttl",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "records[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "events[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "events[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_LIST,
    "call": "list",
    "scope": "domains:read",
    "alsoNeeds": null,
    "tool": "domains_list",
    "command": "opensend domains list",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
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
        "description": "Only domains in this state: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only domains in this region.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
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
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "data[].region",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "data[].openTracking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "data[].clickTracking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "data[].records",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "data[].records[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "data[].records[].type",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "data[].records[].host",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "data[].records[].value",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "data[].records[].priority",
        "depth": 2,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "data[].records[].ttl",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "data[].records[].status",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "data[].events",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "data[].events[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "data[].events[].title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "data[].events[].at",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "data[].events[].status",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "data[].events[].detail",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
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
    ...DOCS_SAMPLE_DOMAINS_UPDATE,
    "call": "update",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_update",
    "command": "opensend domains update",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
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
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether to count opens for mail from this domain."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether to count clicks for mail from this domain."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "region",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "openTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "clickTracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "records",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "records[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "records[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "records[].host",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "records[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "records[].priority",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "records[].ttl",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "records[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "events[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "events[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_REMOVE,
    "call": "remove",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_remove",
    "command": "opensend domains remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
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
    ...DOCS_SAMPLE_DOMAINS_DNS,
    "call": "dns",
    "scope": "domains:read",
    "alsoNeeds": null,
    "tool": "domains_dns",
    "command": "opensend domains dns",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"domain_dns\"",
        "required": true,
        "description": "Always `domain_dns`."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "connected",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether `domains.publish` has something to do here: it writes the records through a DNS connection, and on a server of your own that sends through Cloudflare Email or OpenEmail it turns receiving on. Without it nothing below is known."
      },
      {
        "path": "zone",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "`resolved` when one connection can write the zone of the domain, `ambiguous` when several can and one has to be chosen, `none` when none can, `unusable` when the one that could must be allowed again. `null` while it is not known, and with OpenEmail, which writes no records.",
        "values": [
          "resolved",
          "ambiguous",
          "none",
          "unusable"
        ]
      },
      {
        "path": "zoneName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The zone that holds the domain, or `null`."
      },
      {
        "path": "connectionId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The connection that writes it, or `null` while none is chosen or where none is needed."
      },
      {
        "path": "account",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The account at the DNS provider that holds the zone."
      },
      {
        "path": "candidates",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The connections that could write the zone. Pass one as `connectionId` to `domains.publish` when there are several."
      },
      {
        "path": "candidates[].connectionId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the connection."
      },
      {
        "path": "candidates[].account",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The account at the DNS provider that holds the zone."
      },
      {
        "path": "candidates[].zoneName",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The zone it would write, such as `example.com`."
      },
      {
        "path": "state",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the last publish left: `ready` when every record is in place, `awaiting_sync` when it should run again, `awaiting_signing` while the signing keys are made, `conflict` when a record stood in the way, `blocked` when the zone cannot be written, `unmanaged` before the first one. With OpenEmail it is `ready` once receiving is turned on and `unmanaged` until then. `null` while it is not known.",
        "values": [
          "unmanaged",
          "ready",
          "awaiting_sync",
          "awaiting_signing",
          "conflict",
          "blocked"
        ]
      },
      {
        "path": "publishedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the records were last published, or `null`."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What went wrong the last time, or `null`."
      },
      {
        "path": "setupUrl",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The page at the DNS provider where you approve the records for sending, with Amazon SES, or `null`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_PUBLISH,
    "call": "publish",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": "domains_publish",
    "command": "opensend domains publish",
    "sdk": true,
    "signedIn": false,
    "namespace": "domains",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain.",
        "note": "Up to 64 characters."
      },
      {
        "path": "replace",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether to replace the records that stand where these go. Without it nothing is replaced: the answer lists them as `conflicts` and nothing is written, so you can choose.",
        "note": "Default: `false`."
      },
      {
        "path": "connectionId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The connection to publish through, when more than one can write the zone. `domains.dns` lists them as `candidates`.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"domain_publish\"",
        "required": true,
        "description": "Always `domain_publish`."
      },
      {
        "path": "domainId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "outcome",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`published` when the records were written, `needs_choice` when records stand in the way and nothing was written: call again with `replace: true` to replace them.",
        "values": [
          "published",
          "needs_choice"
        ]
      },
      {
        "path": "zoneName",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The zone the records went into, or `null`."
      },
      {
        "path": "connectionId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The connection they went through, or `null` where none is needed."
      },
      {
        "path": "written",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The records that were written."
      },
      {
        "path": "written[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name the record was written at."
      },
      {
        "path": "written[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of the record, such as `TXT` or `MX`."
      },
      {
        "path": "written[].purpose",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it is for, such as `dkim`, `spf`, `mx`, `mail_from` or `dmarc`."
      },
      {
        "path": "written[].merged",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it was added to a record that was there, as an SPF include is, rather than written on its own."
      },
      {
        "path": "kept",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many records were already right and were left as they were."
      },
      {
        "path": "conflicts",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What stood in the way. With `needs_choice` these are what `replace: true` replaces."
      },
      {
        "path": "conflicts[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name where something is in the way."
      },
      {
        "path": "conflicts[].type",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The type of our record there, or `null` when it is not known."
      },
      {
        "path": "conflicts[].purpose",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "What our record there is for, or `null`."
      },
      {
        "path": "conflicts[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What is in the way: `different_value` for a record the platform would replace, or what kept it from writing one: `name_taken`, `foreign_mx`, `email_routing_locked`, `spf_duplicate`, `spf_redirect`, `spf_lookup_limit`, `zone_not_active`, `delegated` or `cname_flattening`."
      },
      {
        "path": "conflicts[].value",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The value our record has to hold, or `null`."
      },
      {
        "path": "conflicts[].found",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "What is published there now."
      },
      {
        "path": "conflicts[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it means and what to do about it."
      },
      {
        "path": "conflicts[].replaceable",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether publishing again with `replace: true` replaces it. `false` means it has to be changed at the DNS provider."
      },
      {
        "path": "failures",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Records the DNS provider refused. Publish again, or add them yourself."
      },
      {
        "path": "failures[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the record."
      },
      {
        "path": "failures[].purpose",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it is for."
      },
      {
        "path": "failures[].error",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the DNS provider answered."
      },
      {
        "path": "left",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Records from an earlier publish that were left in the zone, each with why."
      },
      {
        "path": "left[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name the record is at."
      },
      {
        "path": "left[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The type of the record, such as `TXT` or `MX`."
      },
      {
        "path": "left[].value",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the record holds."
      },
      {
        "path": "left[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Why it was left there, and what to do about it."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The domain, checked again only when the records were written."
      },
      {
        "path": "domain.object",
        "depth": 1,
        "type": "\"domain\"",
        "required": true,
        "description": "Always `domain`."
      },
      {
        "path": "domain.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the domain."
      },
      {
        "path": "domain.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The domain name, such as `mail.example.com`."
      },
      {
        "path": "domain.status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where verification stands: `pending` until the records for sending are found, `verified` once the domain can send, `failed` when the platform refused it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "domain.region",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The region kept on the domain. It does not change how mail is sent.",
        "values": [
          "us-east-1",
          "eu-west-1",
          "ap-northeast-1"
        ]
      },
      {
        "path": "domain.openTracking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether opens are counted for mail from this domain."
      },
      {
        "path": "domain.clickTracking",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether clicks are counted for mail from this domain."
      },
      {
        "path": "domain.records",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The DNS records to publish, each with whether it was found."
      },
      {
        "path": "domain.records[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the record."
      },
      {
        "path": "domain.records[].type",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The type of DNS record: `MX`, `TXT` or `CNAME`.",
        "values": [
          "MX",
          "TXT",
          "CNAME"
        ]
      },
      {
        "path": "domain.records[].host",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name to publish the record under."
      },
      {
        "path": "domain.records[].value",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What the record has to hold."
      },
      {
        "path": "domain.records[].priority",
        "depth": 2,
        "type": "integer | null",
        "required": true,
        "description": "The priority of an `MX` record, and `null` for the other types."
      },
      {
        "path": "domain.records[].ttl",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "How long resolvers may keep the record, as your DNS provider writes it."
      },
      {
        "path": "domain.records[].status",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Whether the record was found: `pending`, `verified` or `failed`.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "domain.events",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the domain since it was added."
      },
      {
        "path": "domain.events[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the event."
      },
      {
        "path": "domain.events[].title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What happened, in a few words."
      },
      {
        "path": "domain.events[].at",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "domain.events[].status",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Where verification stood after it.",
        "values": [
          "pending",
          "verified",
          "failed"
        ]
      },
      {
        "path": "domain.events[].detail",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "More about what happened."
      },
      {
        "path": "domain.createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the domain was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DOMAINS_CLAIM,
    "call": "claim",
    "scope": "domains:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "domains",
    "input": [
      {
        "path": "code",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The one-time code the DNS provider sent the person back with, in `dnsClaim`.",
        "note": "Up to 512 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"dns_connection\"",
        "required": true,
        "description": "Always `dns_connection`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the connection."
      },
      {
        "path": "provider",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The DNS provider it reaches, such as `cloudflare`."
      },
      {
        "path": "account",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Who allowed it at the DNS provider: the address they signed in with there."
      },
      {
        "path": "accounts",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The accounts at the DNS provider whose zones it can write, by name."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`active` while it works, `needs_reauth` when the provider wants it allowed again, `revoked` once it was taken back, `error` when the provider refused it.",
        "values": [
          "active",
          "needs_reauth",
          "revoked",
          "error"
        ]
      },
      {
        "path": "domains",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The domains whose records it writes."
      },
      {
        "path": "records",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many records it has written and still keeps."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the provider last refused, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was made."
      }
    ]
  },
]
