import {
  DOCS_SAMPLE_NOTES_CREATE,
  DOCS_SAMPLE_NOTES_REMOVE,
} from '@/constants/docs-samples/notes.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_NOTES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_NOTES_CREATE,
    "call": "create",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "notes_create",
    "command": "opensend notes create",
    "sdk": true,
    "signedIn": false,
    "namespace": "notes",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread.",
        "note": "Up to 64 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What to note, 10,000 characters at most."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"note\"",
        "required": true,
        "description": "Always `note`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the note."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread it is on."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What it says."
      },
      {
        "path": "author",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Who wrote it: a member, or the API key that did."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was written."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_NOTES_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "notes_remove",
    "command": "opensend notes remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "notes",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread.",
        "note": "Up to 64 characters."
      },
      {
        "path": "note",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the note.",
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
