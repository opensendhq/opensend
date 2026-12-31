import {
  DOCS_SAMPLE_WEBHOOKS_CREATE,
  DOCS_SAMPLE_WEBHOOKS_LIST,
  DOCS_SAMPLE_WEBHOOKS_UPDATE,
  DOCS_SAMPLE_WEBHOOKS_REMOVE,
  DOCS_SAMPLE_WEBHOOKS_TEST,
  DOCS_SAMPLE_WEBHOOKS_DELIVERIES,
  DOCS_SAMPLE_WEBHOOKS_REDELIVER,
} from '@/constants/docs-samples/webhooks.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_WEBHOOKS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_WEBHOOKS_CREATE,
    "call": "create",
    "scope": "webhooks:write",
    "alsoNeeds": null,
    "tool": "webhooks_create",
    "command": "opensend webhooks create",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
    "input": [
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "A public `https://` address of yours that takes a POST.",
        "note": "Up to 500 characters."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "The events to be told about. Without it the webhook gets every event.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ],
        "note": "Default: `[\"email.sent\",\"email.delivered\",\"email.delayed\",\"email.bounced\",\"email.opened\",\"email.clicked\",\"email.complained\",\"email.failed\",\"email.received\",\"email.scheduled\",\"email.canceled\",\"automation.entered\",\"automation.finished\",\"automation.step\",\"contact.created\",\"contact.updated\",\"contact.deleted\",\"contact.topics.updated\",\"topic.created\",\"topic.updated\",\"topic.deleted\",\"domain.created\",\"domain.updated\",\"domain.deleted\",\"suppression.added\",\"suppression.removed\",\"inbox.created\",\"inbox.updated\",\"inbox.deleted\",\"inbox.thread.created\",\"inbox.thread.folder.updated\",\"inbox.thread.labels.updated\",\"inbox.thread.assigned\",\"inbox.thread.unassigned\",\"inbox.email.received\",\"inbox.email.sent\",\"inbox.draft.created\",\"inbox.draft.updated\",\"inbox.draft.deleted\",\"inbox.draft.sent\"]`."
      },
      {
        "path": "format",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "How an event is written and signed. `resend` sends the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body an endpoint built for Resend already reads. Without it, `native`.",
        "values": [
          "native",
          "resend"
        ]
      },
      {
        "path": "secret",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The signing secret the endpoint already checks with, as Resend gave it: `whsec_` and Base64. Only for the `resend` format. Without it a new secret is made."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"webhook\"",
        "required": true,
        "description": "Always `webhook`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the webhook."
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address events are posted to."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The events it is told about.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`enabled` while events are posted to it, `disabled` when it is switched off.",
        "values": [
          "enabled",
          "disabled"
        ]
      },
      {
        "path": "format",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects.",
        "values": [
          "native",
          "resend"
        ]
      },
      {
        "path": "lastDeliveryAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When an event was last posted to it, or `null`."
      },
      {
        "path": "lastStatus",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the webhook was added."
      },
      {
        "path": "secret",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The secret to check signatures with. It is shown this once and cannot be read again."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WEBHOOKS_LIST,
    "call": "list",
    "scope": "webhooks:read",
    "alsoNeeds": null,
    "tool": "webhooks_list",
    "command": "opensend webhooks list",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
        "description": "Only webhooks in this state: `enabled` or `disabled`.",
        "values": [
          "enabled",
          "disabled"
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
        "type": "\"webhook\"",
        "required": true,
        "description": "Always `webhook`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the webhook."
      },
      {
        "path": "data[].url",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address events are posted to."
      },
      {
        "path": "data[].events",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The events it is told about.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`enabled` while events are posted to it, `disabled` when it is switched off.",
        "values": [
          "enabled",
          "disabled"
        ]
      },
      {
        "path": "data[].format",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects.",
        "values": [
          "native",
          "resend"
        ]
      },
      {
        "path": "data[].lastDeliveryAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When an event was last posted to it, or `null`."
      },
      {
        "path": "data[].lastStatus",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the webhook was added."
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
    ...DOCS_SAMPLE_WEBHOOKS_UPDATE,
    "call": "update",
    "scope": "webhooks:write",
    "alsoNeeds": null,
    "tool": "webhooks_update",
    "command": "opensend webhooks update",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new address.",
        "note": "Up to 500 characters."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "The events to be told about from now on.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`enabled` to post events, `disabled` to stop.",
        "values": [
          "enabled",
          "disabled"
        ]
      },
      {
        "path": "format",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`native` or `resend`: how events are written and signed from now on.",
        "values": [
          "native",
          "resend"
        ]
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"webhook\"",
        "required": true,
        "description": "Always `webhook`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the webhook."
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address events are posted to."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The events it is told about.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`enabled` while events are posted to it, `disabled` when it is switched off.",
        "values": [
          "enabled",
          "disabled"
        ]
      },
      {
        "path": "format",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects.",
        "values": [
          "native",
          "resend"
        ]
      },
      {
        "path": "lastDeliveryAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When an event was last posted to it, or `null`."
      },
      {
        "path": "lastStatus",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the webhook was added."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WEBHOOKS_REMOVE,
    "call": "remove",
    "scope": "webhooks:write",
    "alsoNeeds": null,
    "tool": "webhooks_remove",
    "command": "opensend webhooks remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
    ...DOCS_SAMPLE_WEBHOOKS_TEST,
    "call": "test",
    "scope": "webhooks:write",
    "alsoNeeds": null,
    "tool": "webhooks_test",
    "command": "opensend webhooks test",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
        "type": "\"webhook_delivery\"",
        "required": true,
        "description": "Always `webhook_delivery`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the delivery."
      },
      {
        "path": "webhookId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the webhook it was for."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The event that was posted.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "state",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`pending` while it is still being tried, `delivered` once your address answered 2xx, `failed` after the last try.",
        "values": [
          "pending",
          "delivered",
          "failed"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The HTTP status of the last answer, or 0 when there was none."
      },
      {
        "path": "attempts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it has been tried."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What went wrong on the last try. Empty when nothing did."
      },
      {
        "path": "nextAttemptAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is tried again, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the event happened."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WEBHOOKS_DELIVERIES,
    "call": "deliveries",
    "scope": "webhooks:read",
    "alsoNeeds": null,
    "tool": "webhooks_deliveries",
    "command": "opensend webhooks deliveries",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
        "type": "\"webhook_delivery\"",
        "required": true,
        "description": "Always `webhook_delivery`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the delivery."
      },
      {
        "path": "data[].webhookId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the webhook it was for."
      },
      {
        "path": "data[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The event that was posted.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "data[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`pending` while it is still being tried, `delivered` once your address answered 2xx, `failed` after the last try.",
        "values": [
          "pending",
          "delivered",
          "failed"
        ]
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The HTTP status of the last answer, or 0 when there was none."
      },
      {
        "path": "data[].attempts",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many times it has been tried."
      },
      {
        "path": "data[].error",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What went wrong on the last try. Empty when nothing did."
      },
      {
        "path": "data[].nextAttemptAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it is tried again, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the event happened."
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
    ...DOCS_SAMPLE_WEBHOOKS_REDELIVER,
    "call": "redeliver",
    "scope": "webhooks:write",
    "alsoNeeds": null,
    "tool": "webhooks_redeliver",
    "command": "opensend webhooks redeliver",
    "sdk": true,
    "signedIn": false,
    "namespace": "webhooks",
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
        "path": "deliveryId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the delivery, as the list of deliveries gives it.",
        "note": "Up to 500 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"webhook_delivery\"",
        "required": true,
        "description": "Always `webhook_delivery`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the delivery."
      },
      {
        "path": "webhookId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the webhook it was for."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The event that was posted.",
        "values": [
          "email.sent",
          "email.delivered",
          "email.delayed",
          "email.bounced",
          "email.opened",
          "email.clicked",
          "email.complained",
          "email.failed",
          "email.received",
          "email.scheduled",
          "email.canceled",
          "automation.entered",
          "automation.finished",
          "automation.step",
          "contact.created",
          "contact.updated",
          "contact.deleted",
          "contact.topics.updated",
          "topic.created",
          "topic.updated",
          "topic.deleted",
          "domain.created",
          "domain.updated",
          "domain.deleted",
          "suppression.added",
          "suppression.removed",
          "inbox.created",
          "inbox.updated",
          "inbox.deleted",
          "inbox.thread.created",
          "inbox.thread.folder.updated",
          "inbox.thread.labels.updated",
          "inbox.thread.assigned",
          "inbox.thread.unassigned",
          "inbox.email.received",
          "inbox.email.sent",
          "inbox.draft.created",
          "inbox.draft.updated",
          "inbox.draft.deleted",
          "inbox.draft.sent"
        ]
      },
      {
        "path": "state",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`pending` while it is still being tried, `delivered` once your address answered 2xx, `failed` after the last try.",
        "values": [
          "pending",
          "delivered",
          "failed"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "The HTTP status of the last answer, or 0 when there was none."
      },
      {
        "path": "attempts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many times it has been tried."
      },
      {
        "path": "error",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What went wrong on the last try. Empty when nothing did."
      },
      {
        "path": "nextAttemptAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is tried again, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the event happened."
      }
    ]
  },
]
