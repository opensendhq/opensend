import {
  DOCS_SAMPLE_CONTACT_PROPERTIES_CREATE,
  DOCS_SAMPLE_CONTACT_PROPERTIES_LIST,
  DOCS_SAMPLE_CONTACT_PROPERTIES_GET,
  DOCS_SAMPLE_CONTACT_PROPERTIES_UPDATE,
  DOCS_SAMPLE_CONTACT_PROPERTIES_REMOVE,
} from '@/constants/docs-samples/contact-properties.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_CONTACT_PROPERTIES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_CONTACT_PROPERTIES_CREATE,
    "call": "create",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contact_properties_create",
    "command": "opensend contact-properties create",
    "sdk": true,
    "signedIn": false,
    "namespace": "contactProperties",
    "input": [
      {
        "path": "key",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the property, such as `plan`: letters, digits and underscores, not starting with a digit.",
        "note": "Up to 48 characters."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What its values are: `string`, `number` or `boolean`. Without it, `string`.",
        "values": [
          "string",
          "number",
          "boolean"
        ]
      },
      {
        "path": "fallback",
        "depth": 0,
        "type": "string | number | boolean | null",
        "required": false,
        "description": "What fills `{{key}}` for a contact with no value, of the same type as the property. Without it, nothing.",
        "note": "Default: `null`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact_property\"",
        "required": true,
        "description": "Always `contact_property`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the property."
      },
      {
        "path": "key",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name contacts hold a value under, and the name of its `{{slot}}`."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What its values are: `string`, `number` or `boolean`.",
        "values": [
          "string",
          "number",
          "boolean"
        ]
      },
      {
        "path": "fallback",
        "depth": 0,
        "type": "string | number | boolean | null",
        "required": true,
        "description": "What fills its slot for a contact with no value, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the property was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACT_PROPERTIES_LIST,
    "call": "list",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "contact_properties_list",
    "command": "opensend contact-properties list",
    "sdk": true,
    "signedIn": false,
    "namespace": "contactProperties",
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
        "type": "\"contact_property\"",
        "required": true,
        "description": "Always `contact_property`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the property."
      },
      {
        "path": "data[].key",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name contacts hold a value under, and the name of its `{{slot}}`."
      },
      {
        "path": "data[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What its values are: `string`, `number` or `boolean`.",
        "values": [
          "string",
          "number",
          "boolean"
        ]
      },
      {
        "path": "data[].fallback",
        "depth": 1,
        "type": "string | number | boolean | null",
        "required": true,
        "description": "What fills its slot for a contact with no value, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the property was made."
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
    ...DOCS_SAMPLE_CONTACT_PROPERTIES_GET,
    "call": "get",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "contact_properties_get",
    "command": "opensend contact-properties get",
    "sdk": true,
    "signedIn": false,
    "namespace": "contactProperties",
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
        "type": "\"contact_property\"",
        "required": true,
        "description": "Always `contact_property`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the property."
      },
      {
        "path": "key",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name contacts hold a value under, and the name of its `{{slot}}`."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What its values are: `string`, `number` or `boolean`.",
        "values": [
          "string",
          "number",
          "boolean"
        ]
      },
      {
        "path": "fallback",
        "depth": 0,
        "type": "string | number | boolean | null",
        "required": true,
        "description": "What fills its slot for a contact with no value, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the property was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACT_PROPERTIES_UPDATE,
    "call": "update",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contact_properties_update",
    "command": "opensend contact-properties update",
    "sdk": true,
    "signedIn": false,
    "namespace": "contactProperties",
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
        "path": "fallback",
        "depth": 0,
        "type": "string | number | boolean | null",
        "required": true,
        "description": "The new fallback, of the same type as the property, or `null` for none."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact_property\"",
        "required": true,
        "description": "Always `contact_property`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the property."
      },
      {
        "path": "key",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name contacts hold a value under, and the name of its `{{slot}}`."
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What its values are: `string`, `number` or `boolean`.",
        "values": [
          "string",
          "number",
          "boolean"
        ]
      },
      {
        "path": "fallback",
        "depth": 0,
        "type": "string | number | boolean | null",
        "required": true,
        "description": "What fills its slot for a contact with no value, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the property was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACT_PROPERTIES_REMOVE,
    "call": "remove",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contact_properties_remove",
    "command": "opensend contact-properties remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "contactProperties",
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
