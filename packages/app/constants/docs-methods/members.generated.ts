import {
  DOCS_SAMPLE_MEMBERS_INVITE,
  DOCS_SAMPLE_MEMBERS_LIST,
  DOCS_SAMPLE_MEMBERS_UPDATE,
  DOCS_SAMPLE_MEMBERS_REMOVE,
  DOCS_SAMPLE_MEMBERS_INSPECT,
  DOCS_SAMPLE_MEMBERS_EDIT,
} from '@/constants/docs-samples/members.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_MEMBERS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_MEMBERS_INVITE,
    "call": "invite",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "members_invite",
    "command": "opensend members invite",
    "sdk": true,
    "signedIn": false,
    "namespace": "members",
    "input": [
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address to invite."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The name of the person, shown until they sign in."
      },
      {
        "path": "role",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What they may do: `admin`, `member` or `viewer`. Without it they join as a member.",
        "values": [
          "admin",
          "member",
          "viewer"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"member\"",
        "required": true,
        "description": "Always `member`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "role",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the member may do: `owner`, `admin`, `member` or `viewer`.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`invited` until the person signs in within 7 days of the invitation, `active` after that.",
        "values": [
          "active",
          "invited"
        ]
      },
      {
        "path": "invitedBy",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of who invited them."
      },
      {
        "path": "invitedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the invitation was sent, or `null` for the person who made the workspace."
      },
      {
        "path": "lastActiveAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the member last used the workspace, or `null`."
      },
      {
        "path": "invitationUrl",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "A link that lets an invited person choose a password and join without an emailed code, or `null`. Only the owner of a server a team hosts itself is given it, signed in, while the invitation is waiting."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the member was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_MEMBERS_LIST,
    "call": "list",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "members_list",
    "command": "opensend members list",
    "sdk": true,
    "signedIn": false,
    "namespace": "members",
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
        "path": "role",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only members with this role.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only members in this state: `active` or `invited`.",
        "values": [
          "active",
          "invited"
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
        "type": "\"member\"",
        "required": true,
        "description": "Always `member`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "data[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "data[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the member may do: `owner`, `admin`, `member` or `viewer`.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`invited` until the person signs in within 7 days of the invitation, `active` after that.",
        "values": [
          "active",
          "invited"
        ]
      },
      {
        "path": "data[].invitedBy",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of who invited them."
      },
      {
        "path": "data[].invitedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the invitation was sent, or `null` for the person who made the workspace."
      },
      {
        "path": "data[].lastActiveAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the member last used the workspace, or `null`."
      },
      {
        "path": "data[].invitationUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that lets an invited person choose a password and join without an emailed code, or `null`. Only the owner of a server a team hosts itself is given it, signed in, while the invitation is waiting."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the member was added."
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
    ...DOCS_SAMPLE_MEMBERS_UPDATE,
    "call": "update",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "members_update",
    "command": "opensend members update",
    "sdk": true,
    "signedIn": false,
    "namespace": "members",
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
        "path": "role",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new role: `admin`, `member` or `viewer`.",
        "values": [
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "resend",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Send the invitation again, which gives the person 7 days from now to join. Only for someone who has not joined yet."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"member\"",
        "required": true,
        "description": "Always `member`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "role",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the member may do: `owner`, `admin`, `member` or `viewer`.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`invited` until the person signs in within 7 days of the invitation, `active` after that.",
        "values": [
          "active",
          "invited"
        ]
      },
      {
        "path": "invitedBy",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of who invited them."
      },
      {
        "path": "invitedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the invitation was sent, or `null` for the person who made the workspace."
      },
      {
        "path": "lastActiveAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the member last used the workspace, or `null`."
      },
      {
        "path": "invitationUrl",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "A link that lets an invited person choose a password and join without an emailed code, or `null`. Only the owner of a server a team hosts itself is given it, signed in, while the invitation is waiting."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the member was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_MEMBERS_REMOVE,
    "call": "remove",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "members_remove",
    "command": "opensend members remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "members",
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
    ...DOCS_SAMPLE_MEMBERS_INSPECT,
    "call": "inspect",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "members",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"member_notices\"",
        "required": true,
        "description": "Always `member_notices`."
      },
      {
        "path": "workspaceId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The workspace these emails come from: the one the request acts in."
      },
      {
        "path": "usage",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether you get the email that says the workspace is close to a limit of its plan: four fifths of the emails of one kind in a month, or of its contacts. Only the owner and the admins are sent it."
      },
      {
        "path": "billing",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether you get the emails about the plan that ask nothing of you: it started, changed or renewed, an invoice was paid, a payment arrived after one failed, a plan paid by the year renews in seven days, or an invoice with extra emails comes in three. Only the owner and the billing email address are sent them."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_MEMBERS_EDIT,
    "call": "edit",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "members",
    "input": [
      {
        "path": "usage",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "`false` to stop the email about a limit that is close, `true` to get it again."
      },
      {
        "path": "billing",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "`false` to stop the emails about the plan that ask nothing of you, `true` to get them again."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"member_notices\"",
        "required": true,
        "description": "Always `member_notices`."
      },
      {
        "path": "workspaceId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The workspace these emails come from: the one the request acts in."
      },
      {
        "path": "usage",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether you get the email that says the workspace is close to a limit of its plan: four fifths of the emails of one kind in a month, or of its contacts. Only the owner and the admins are sent it."
      },
      {
        "path": "billing",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether you get the emails about the plan that ask nothing of you: it started, changed or renewed, an invoice was paid, a payment arrived after one failed, a plan paid by the year renews in seven days, or an invoice with extra emails comes in three. Only the owner and the billing email address are sent them."
      }
    ]
  },
]
