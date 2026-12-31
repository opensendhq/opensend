import {
  DOCS_SAMPLE_LABELS_CREATE,
  DOCS_SAMPLE_LABELS_UPDATE,
  DOCS_SAMPLE_LABELS_REMOVE,
} from '@/constants/docs-samples/labels.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_LABELS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_LABELS_CREATE,
    "call": "create",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "labels_create",
    "command": "opensend labels create",
    "sdk": true,
    "signedIn": false,
    "namespace": "labels",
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
        "required": true,
        "description": "The name of the label, 64 characters at most. No two labels share one."
      },
      {
        "path": "color",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Its colour, as a hex colour such as `#2563EB`. Without it one is picked."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbox_label\"",
        "required": true,
        "description": "Always `inbox_label`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "color",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the label was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_LABELS_UPDATE,
    "call": "update",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "labels_update",
    "command": "opensend labels update",
    "sdk": true,
    "signedIn": false,
    "namespace": "labels",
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
        "path": "label",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the label.",
        "note": "Up to 64 characters."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The new name.",
        "note": "Up to 64 characters."
      },
      {
        "path": "color",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The new colour, as a hex colour such as `#2563EB`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"inbox_label\"",
        "required": true,
        "description": "Always `inbox_label`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "color",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the label was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_LABELS_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "labels_remove",
    "command": "opensend labels remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "labels",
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
        "path": "label",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the label.",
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
