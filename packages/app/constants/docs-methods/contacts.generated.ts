import {
  DOCS_SAMPLE_CONTACTS_CREATE,
  DOCS_SAMPLE_CONTACTS_LIST,
  DOCS_SAMPLE_CONTACTS_GET,
  DOCS_SAMPLE_CONTACTS_UPDATE,
  DOCS_SAMPLE_CONTACTS_REMOVE,
} from '@/constants/docs-samples/contacts.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_CONTACTS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_CONTACTS_CREATE,
    "call": "create",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contacts_create",
    "command": "opensend contacts create",
    "sdk": true,
    "signedIn": false,
    "namespace": "contacts",
    "input": [
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once.",
        "note": "Up to 120 characters."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The first name, used for `{{first_name}}` in broadcasts.",
        "note": "Up to 120 characters."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The last name, used for `{{last_name}}` in broadcasts.",
        "note": "Up to 120 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`subscribed` or `unsubscribed`. Without it the contact is subscribed.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": false,
        "description": "Values of your own, by name, such as `{ \"plan\": \"pro\" }`: text, numbers and true or false. Up to 50.",
        "note": "Default: `{}`."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "The ids of the audiences to put the contact in. Without it, in none.",
        "note": "Up to 50 items. Default: `[]`."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic left out follows its own default.",
        "note": "Default: `{}`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "unsubscribedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "unsubscribeReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACTS_LIST,
    "call": "list",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "contacts_list",
    "command": "opensend contacts list",
    "sdk": true,
    "signedIn": false,
    "namespace": "contacts",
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
        "path": "audienceId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the contacts in this audience. Without it, every contact of the workspace.",
        "note": "Up to 64 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only contacts in this state: `subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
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
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "data[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "data[].firstName",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "data[].lastName",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "data[].unsubscribedAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "data[].unsubscribeReason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "data[].properties",
        "depth": 1,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "data[].audienceIds",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "data[].topics",
        "depth": 1,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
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
    ...DOCS_SAMPLE_CONTACTS_GET,
    "call": "get",
    "scope": "audiences:read",
    "alsoNeeds": null,
    "tool": "contacts_get",
    "command": "opensend contacts get",
    "sdk": true,
    "signedIn": false,
    "namespace": "contacts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact, or their address.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "unsubscribedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "unsubscribeReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACTS_UPDATE,
    "call": "update",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contacts_update",
    "command": "opensend contacts update",
    "sdk": true,
    "signedIn": false,
    "namespace": "contacts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact, or their address.",
        "note": "Up to 120 characters."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new first name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new last name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`subscribed` or `unsubscribed`.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean | null>",
        "required": false,
        "description": "Properties to set, by name. `null` removes one. The others stay as they are. A contact holds up to 50, and a change that would leave it with more is refused."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string | null>",
        "required": false,
        "description": "Choices to set, by the id of the topic: `opt_in` or `opt_out`. `null` goes back to the default of the topic. The others stay as they are."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"contact\"",
        "required": true,
        "description": "Always `contact`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the contact. A workspace holds an address once."
      },
      {
        "path": "firstName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first name of the contact. Empty when it is not known."
      },
      {
        "path": "lastName",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The last name of the contact. Empty when it is not known."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.",
        "values": [
          "subscribed",
          "unsubscribed"
        ]
      },
      {
        "path": "unsubscribedAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When the contact unsubscribed, or `null`."
      },
      {
        "path": "unsubscribeReason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.",
        "values": [
          "too_many_emails",
          "not_for_me",
          "never_signed_up",
          "other"
        ]
      },
      {
        "path": "properties",
        "depth": 0,
        "type": "Record<string, string | number | boolean>",
        "required": true,
        "description": "Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them."
      },
      {
        "path": "audienceIds",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "The ids of the audiences the contact is in."
      },
      {
        "path": "topics",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact was added."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the contact last changed."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_CONTACTS_REMOVE,
    "call": "remove",
    "scope": "audiences:write",
    "alsoNeeds": null,
    "tool": "contacts_remove",
    "command": "opensend contacts remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "contacts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the contact, or their address.",
        "note": "Up to 120 characters."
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
