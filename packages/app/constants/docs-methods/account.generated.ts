import {
  DOCS_SAMPLE_ACCOUNT_GET,
  DOCS_SAMPLE_ACCOUNT_UPDATE,
  DOCS_SAMPLE_ACCOUNT_EDIT,
  DOCS_SAMPLE_ACCOUNT_VERIFY,
  DOCS_SAMPLE_ACCOUNT_REMOVE,
  DOCS_SAMPLE_ACCOUNT_INSPECT,
  DOCS_SAMPLE_ACCOUNT_JOIN,
  DOCS_SAMPLE_ACCOUNT_DECLINE,
} from '@/constants/docs-samples/account.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_ACCOUNT: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_ACCOUNT_GET,
    "call": "get",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": "account_get",
    "command": "opensend account get",
    "sdk": true,
    "signedIn": false,
    "namespace": "account",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the request was signed: `session` for a signed-in person, `key` for an API key.",
        "values": [
          "session",
          "key",
          "demo"
        ]
      },
      {
        "path": "user",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The signed-in person, or `null` when an API key is asking."
      },
      {
        "path": "user.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the person."
      },
      {
        "path": "user.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "user.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "user.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of their picture, or `null`."
      },
      {
        "path": "workspaces",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The workspaces this credential can act in."
      },
      {
        "path": "workspaces[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "workspaces[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "workspaces[].image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "workspaces[].plan",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan."
      },
      {
        "path": "workspaces[].role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The role of the person there, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "workspaces[].current",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this is the workspace the request acts in."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_UPDATE,
    "call": "update",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new name for the person.",
        "note": "Up to 120 characters."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "A new picture for the person: the content of a square WebP file in base64, at most 256 by 256 pixels and 64 KB. `null` removes the picture.",
        "note": "Up to 87,384 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the request was signed: `session` for a signed-in person, `key` for an API key.",
        "values": [
          "session",
          "key",
          "demo"
        ]
      },
      {
        "path": "user",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The signed-in person, or `null` when an API key is asking."
      },
      {
        "path": "user.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the person."
      },
      {
        "path": "user.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "user.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "user.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of their picture, or `null`."
      },
      {
        "path": "workspaces",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The workspaces this credential can act in."
      },
      {
        "path": "workspaces[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "workspaces[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "workspaces[].image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "workspaces[].plan",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan."
      },
      {
        "path": "workspaces[].role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The role of the person there, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "workspaces[].current",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this is the workspace the request acts in."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_EDIT,
    "call": "edit",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
    "input": [
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address to sign in with from now on.",
        "note": "Up to 254 characters."
      },
      {
        "path": "twoFactorCode",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A code from the authenticator app, or a backup code. Needed only while two-factor authentication is on for the account.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address the code went to. The account signs in with it once `account.verify` takes the code."
      },
      {
        "path": "expiresAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the code stops working, as an ISO 8601 time."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_VERIFY,
    "call": "verify",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
    "input": [
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The new address, as it was sent to `account.edit`.",
        "note": "Up to 254 characters."
      },
      {
        "path": "code",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The six digits of the email sent to the new address."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the request was signed: `session` for a signed-in person, `key` for an API key.",
        "values": [
          "session",
          "key",
          "demo"
        ]
      },
      {
        "path": "user",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The signed-in person, or `null` when an API key is asking."
      },
      {
        "path": "user.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the person."
      },
      {
        "path": "user.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "user.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "user.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of their picture, or `null`."
      },
      {
        "path": "workspaces",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The workspaces this credential can act in."
      },
      {
        "path": "workspaces[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "workspaces[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "workspaces[].image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "workspaces[].plan",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan."
      },
      {
        "path": "workspaces[].role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The role of the person there, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "workspaces[].current",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this is the workspace the request acts in."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_REMOVE,
    "call": "remove",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
    "input": [
      {
        "path": "confirm",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address the account signs in with, exactly as it is written.",
        "note": "Up to 254 characters."
      },
      {
        "path": "twoFactorCode",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A code from the authenticator app, or a backup code. Needed only while two-factor authentication is on for the account.",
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
    ...DOCS_SAMPLE_ACCOUNT_INSPECT,
    "call": "inspect",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "invitations",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The invitations to the address of the signed-in person that still work."
      },
      {
        "path": "invitations[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the invitation, which `account.join` and `account.decline` take."
      },
      {
        "path": "invitations[].workspace",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "invitations[].image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "invitations[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The role the person would have there.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "invitations[].invitedBy",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person or of the API key that sent the invitation."
      },
      {
        "path": "invitations[].expiresAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the invitation stops working, as an ISO 8601 time, or `null` when it does not."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_JOIN,
    "call": "join",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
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
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "plan",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan."
      },
      {
        "path": "role",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The role of the person there, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "current",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether this is the workspace the request acts in."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ACCOUNT_DECLINE,
    "call": "decline",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "account",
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
        "type": "\"account\"",
        "required": true,
        "description": "Always `account`."
      },
      {
        "path": "invitations",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The invitations to the address of the signed-in person that still work."
      },
      {
        "path": "invitations[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the invitation, which `account.join` and `account.decline` take."
      },
      {
        "path": "invitations[].workspace",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "invitations[].image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "invitations[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The role the person would have there.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "invitations[].invitedBy",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person or of the API key that sent the invitation."
      },
      {
        "path": "invitations[].expiresAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the invitation stops working, as an ISO 8601 time, or `null` when it does not."
      }
    ]
  },
]
