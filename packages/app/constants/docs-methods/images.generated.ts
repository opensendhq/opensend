import {
  DOCS_SAMPLE_IMAGES_ADD,
  DOCS_SAMPLE_IMAGES_UPLOAD,
  DOCS_SAMPLE_IMAGES_LIST,
  DOCS_SAMPLE_IMAGES_GET,
  DOCS_SAMPLE_IMAGES_REMOVE,
} from '@/constants/docs-samples/images.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_IMAGES: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_IMAGES_ADD,
    "call": "add",
    "scope": "images:write",
    "alsoNeeds": null,
    "tool": "images_add",
    "command": "opensend images add",
    "sdk": true,
    "signedIn": false,
    "namespace": "images",
    "input": [
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The public `https://` address of the file: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most.",
        "note": "Up to 2,048 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"image\"",
        "required": true,
        "description": "Always `image`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the image or font."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the file is: `image`, or `font` for a font an email loads. Once the file is copied it is what the file turned out to be; until then it comes from where the address was found, or from the end of the address.",
        "values": [
          "image",
          "font"
        ]
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address the file is served at. Emails link it in place of `source` when the file was copied, and it is the address to write in an email when it was uploaded. `null` until the file is `ready`."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the file came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded."
      },
      {
        "path": "origin",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file.",
        "values": [
          "address",
          "upload"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once.",
        "values": [
          "pending",
          "ready",
          "failed"
        ]
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file: `image/png`, `image/jpeg`, `image/gif` or `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf` for a font. `null` until it is `ready`.",
        "values": [
          "image/png",
          "image/jpeg",
          "image/gif",
          "image/webp",
          "font/woff2",
          "font/woff",
          "font/ttf",
          "font/otf"
        ]
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` until it is `ready`."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the last try to copy it did not work, in words, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the file was first seen."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last copied or tried."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMAGES_UPLOAD,
    "call": "upload",
    "scope": "images:write",
    "alsoNeeds": null,
    "tool": "images_upload",
    "command": "opensend images upload",
    "sdk": true,
    "signedIn": false,
    "namespace": "images",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the file, such as `logo.png` or `brand.woff2`. The file is listed and found by it. What kind of file it is, is read from the file itself, never from the name.",
        "note": "Up to 255 characters."
      },
      {
        "path": "content",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The file itself, encoded as Base64 with no `data:` prefix: a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"image\"",
        "required": true,
        "description": "Always `image`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the image or font."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the file is: `image`, or `font` for a font an email loads. Once the file is copied it is what the file turned out to be; until then it comes from where the address was found, or from the end of the address.",
        "values": [
          "image",
          "font"
        ]
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address the file is served at. Emails link it in place of `source` when the file was copied, and it is the address to write in an email when it was uploaded. `null` until the file is `ready`."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the file came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded."
      },
      {
        "path": "origin",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file.",
        "values": [
          "address",
          "upload"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once.",
        "values": [
          "pending",
          "ready",
          "failed"
        ]
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file: `image/png`, `image/jpeg`, `image/gif` or `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf` for a font. `null` until it is `ready`.",
        "values": [
          "image/png",
          "image/jpeg",
          "image/gif",
          "image/webp",
          "font/woff2",
          "font/woff",
          "font/ttf",
          "font/otf"
        ]
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` until it is `ready`."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the last try to copy it did not work, in words, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the file was first seen."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last copied or tried."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMAGES_LIST,
    "call": "list",
    "scope": "images:read",
    "alsoNeeds": null,
    "tool": "images_list",
    "command": "opensend images list",
    "sdk": true,
    "signedIn": false,
    "namespace": "images",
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
        "description": "Only files in this state: `pending`, `ready` or `failed`.",
        "values": [
          "pending",
          "ready",
          "failed"
        ]
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only images, with `image`, or only fonts, with `font`.",
        "values": [
          "image",
          "font"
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
        "type": "\"image\"",
        "required": true,
        "description": "Always `image`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the image or font."
      },
      {
        "path": "data[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the file is: `image`, or `font` for a font an email loads. Once the file is copied it is what the file turned out to be; until then it comes from where the address was found, or from the end of the address.",
        "values": [
          "image",
          "font"
        ]
      },
      {
        "path": "data[].url",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address the file is served at. Emails link it in place of `source` when the file was copied, and it is the address to write in an email when it was uploaded. `null` until the file is `ready`."
      },
      {
        "path": "data[].source",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where the file came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded."
      },
      {
        "path": "data[].origin",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file.",
        "values": [
          "address",
          "upload"
        ]
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once.",
        "values": [
          "pending",
          "ready",
          "failed"
        ]
      },
      {
        "path": "data[].type",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file: `image/png`, `image/jpeg`, `image/gif` or `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf` for a font. `null` until it is `ready`.",
        "values": [
          "image/png",
          "image/jpeg",
          "image/gif",
          "image/webp",
          "font/woff2",
          "font/woff",
          "font/ttf",
          "font/otf"
        ]
      },
      {
        "path": "data[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` until it is `ready`."
      },
      {
        "path": "data[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why the last try to copy it did not work, in words, or `null`."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the file was first seen."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was last copied or tried."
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
    ...DOCS_SAMPLE_IMAGES_GET,
    "call": "get",
    "scope": "images:read",
    "alsoNeeds": null,
    "tool": "images_get",
    "command": "opensend images get",
    "sdk": true,
    "signedIn": false,
    "namespace": "images",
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
        "type": "\"image\"",
        "required": true,
        "description": "Always `image`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the image or font."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the file is: `image`, or `font` for a font an email loads. Once the file is copied it is what the file turned out to be; until then it comes from where the address was found, or from the end of the address.",
        "values": [
          "image",
          "font"
        ]
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address the file is served at. Emails link it in place of `source` when the file was copied, and it is the address to write in an email when it was uploaded. `null` until the file is `ready`."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the file came from: the address it was copied from, as it is written in your emails, or the name of the file that was uploaded."
      },
      {
        "path": "origin",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How the image got here: `address` when it was copied from an address, `upload` when it was sent as a file.",
        "values": [
          "address",
          "upload"
        ]
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`pending` while it waits to be copied, `ready` once it is served, `failed` when it could not be copied. An uploaded image is `ready` at once.",
        "values": [
          "pending",
          "ready",
          "failed"
        ]
      },
      {
        "path": "type",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file: `image/png`, `image/jpeg`, `image/gif` or `image/webp` for an image, `font/woff2`, `font/woff`, `font/ttf` or `font/otf` for a font. `null` until it is `ready`.",
        "values": [
          "image/png",
          "image/jpeg",
          "image/gif",
          "image/webp",
          "font/woff2",
          "font/woff",
          "font/ttf",
          "font/otf"
        ]
      },
      {
        "path": "size",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` until it is `ready`."
      },
      {
        "path": "reason",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Why the last try to copy it did not work, in words, or `null`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the file was first seen."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was last copied or tried."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_IMAGES_REMOVE,
    "call": "remove",
    "scope": "images:write",
    "alsoNeeds": null,
    "tool": "images_remove",
    "command": "opensend images remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "images",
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
