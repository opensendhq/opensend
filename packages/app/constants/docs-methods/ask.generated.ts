import {
  DOCS_SAMPLE_ASK_SEND,
  DOCS_SAMPLE_ASK_CHATS,
  DOCS_SAMPLE_ASK_CHAT,
  DOCS_SAMPLE_ASK_SAVE,
  DOCS_SAMPLE_ASK_FORGET,
} from '@/constants/docs-samples/ask.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_ASK: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_ASK_SEND,
    "call": "send",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": true,
    "signedIn": false,
    "namespace": "ask",
    "input": [
      {
        "path": "messages",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The conversation so far, oldest first. The last message is the question.",
        "note": "Up to 40 items."
      },
      {
        "path": "messages[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who said it: `user` or `assistant`.",
        "values": [
          "user",
          "assistant"
        ]
      },
      {
        "path": "messages[].text",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What was said.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "messages[].files",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "Files that go with the question, on the last message only: text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML, `.eml`) of up to 1 MB, PNG, JPEG, WebP or GIF images of up to 3 MB, and PDFs with text and Excel spreadsheets (`.xlsx`) of up to 3 MB, read as their text, 6 MB together. They are read for this question and not kept.",
        "note": "Up to 4 items."
      },
      {
        "path": "messages[].files[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file, such as `contacts.csv`. The model is shown it.",
        "note": "Up to 255 characters."
      },
      {
        "path": "messages[].files[].type",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "The media type of the file, such as `text/csv` or `image/png`. Without it, or when it is not a type the assistant reads, the type is taken from the end of the name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "messages[].files[].content",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The file, encoded as Base64.",
        "note": "Up to 4,194,304 characters."
      },
      {
        "path": "page",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The screen the person is on, so the answer can be about it.",
        "note": "Up to 200 characters."
      },
      {
        "path": "run",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "A change the assistant proposed and the person confirmed. With it the change is made and no model is asked."
      },
      {
        "path": "run.call",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the method to run, such as `domains.create`.",
        "note": "Up to 80 characters."
      },
      {
        "path": "run.input",
        "depth": 1,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "The input for that method. Leave it out when you send `batch`."
      },
      {
        "path": "run.batch",
        "depth": 1,
        "type": "Record<string, unknown>[]",
        "required": false,
        "description": "The inputs of a batch the assistant proposed, in its order, in place of `input`. The method is run once for each, and the answer says which were refused.",
        "note": "Up to 50 items."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"ask_answer\"",
        "required": true,
        "description": "Always `ask_answer`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The answer, as plain text."
      },
      {
        "path": "steps",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The methods that were run to find the answer."
      },
      {
        "path": "steps[].call",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The method that was run."
      },
      {
        "path": "steps[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The method in a few words."
      },
      {
        "path": "steps[].ok",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it worked."
      },
      {
        "path": "proposal",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "A change the assistant wants to make and is waiting for a yes on, or `null`."
      },
      {
        "path": "proposal.call",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The method the assistant wants to run."
      },
      {
        "path": "proposal.title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The method in a few words."
      },
      {
        "path": "proposal.description",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What running it would do."
      },
      {
        "path": "proposal.effect",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it does to your data: `write`, `send` or `destroy`.",
        "values": [
          "read",
          "write",
          "send",
          "destroy"
        ]
      },
      {
        "path": "proposal.input",
        "depth": 1,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The input it would be run with."
      },
      {
        "path": "proposal.shown",
        "depth": 1,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "What the input alone does not say, for a change that sends or deletes by an id: who an email goes to, its subject and its text, or what would be deleted. Show it to the person beside `input` before they confirm."
      },
      {
        "path": "proposal.batch",
        "depth": 1,
        "type": "Record<string, unknown>[]",
        "required": false,
        "description": "Only in the answer to a question that carried files, when the assistant wants the same change for several rows of a file: every input, in order, up to 50. `input` is then the first. Confirm it by sending them back as `run.batch`."
      },
      {
        "path": "result",
        "depth": 0,
        "type": "Record<string, unknown> | null",
        "required": true,
        "description": "What a confirmed change returned, or `null`. For a batch, a list with what each input returned or why it was refused, and how many were done."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ASK_CHATS,
    "call": "chats",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "ask",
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
        "description": "The chats of the person asking, newest first."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"chat\"",
        "required": true,
        "description": "Always `chat`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the chat."
      },
      {
        "path": "data[].title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The first question, shortened."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the chat was last saved."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the chat was started."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ASK_CHAT,
    "call": "chat",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "ask",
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
        "type": "\"chat\"",
        "required": true,
        "description": "Always `chat`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the chat."
      },
      {
        "path": "title",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first question, shortened."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the chat was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the chat was started."
      },
      {
        "path": "entries",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The whole conversation, oldest first."
      },
      {
        "path": "entries[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the entry, unique in the chat.",
        "note": "Up to 64 characters."
      },
      {
        "path": "entries[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who said it: `user` or `assistant`.",
        "values": [
          "user",
          "assistant"
        ]
      },
      {
        "path": "entries[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "What was said.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "entries[].files",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "The files that came with this question: their names and sizes, never what they held.",
        "note": "Up to 4 items."
      },
      {
        "path": "entries[].files[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file.",
        "note": "Up to 255 characters."
      },
      {
        "path": "entries[].files[].size",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "Its size, in bytes."
      },
      {
        "path": "entries[].steps",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "The methods that were run for this answer.",
        "note": "Up to 20 items."
      },
      {
        "path": "entries[].steps[].call",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method that was run.",
        "note": "Up to 80 characters."
      },
      {
        "path": "entries[].steps[].title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method in a few words.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].steps[].ok",
        "depth": 2,
        "type": "boolean",
        "required": true,
        "description": "Whether it worked."
      },
      {
        "path": "entries[].change",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "The change that was proposed with this answer."
      },
      {
        "path": "entries[].change.call",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method the assistant proposed.",
        "note": "Up to 80 characters."
      },
      {
        "path": "entries[].change.title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method in a few words.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].change.description",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What running it does.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "entries[].change.effect",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What it does to your data: `write`, `send` or `destroy`.",
        "values": [
          "read",
          "write",
          "send",
          "destroy"
        ]
      },
      {
        "path": "entries[].change.input",
        "depth": 2,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The input it is run with."
      },
      {
        "path": "entries[].change.shown",
        "depth": 2,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "What the proposal showed beside its input, such as who an email goes to."
      },
      {
        "path": "entries[].change.batch",
        "depth": 2,
        "type": "Record<string, unknown>[]",
        "required": false,
        "description": "Every input of a batch, in order, when the change was proposed for several.",
        "note": "Up to 50 items."
      },
      {
        "path": "entries[].change.state",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Where the proposal stands: `waiting`, `busy`, `done`, `dismissed` or `failed`.",
        "values": [
          "waiting",
          "busy",
          "done",
          "dismissed",
          "failed"
        ]
      },
      {
        "path": "entries[].change.fault",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Why it failed, when it did.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].fault",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Why the answer failed, when it did.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].off",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "Whether the assistant was not connected when this was asked."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ASK_SAVE,
    "call": "save",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "ask",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the chat to save over. Without it a new chat is made.",
        "note": "Up to 64 characters."
      },
      {
        "path": "entries",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The whole conversation, oldest first.",
        "note": "Up to 80 items."
      },
      {
        "path": "entries[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "An id for the entry, unique in the chat.",
        "note": "Up to 64 characters."
      },
      {
        "path": "entries[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who said it: `user` or `assistant`.",
        "values": [
          "user",
          "assistant"
        ]
      },
      {
        "path": "entries[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "What was said.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "entries[].files",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "The files that came with this question: their names and sizes, never what they held.",
        "note": "Up to 4 items."
      },
      {
        "path": "entries[].files[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file.",
        "note": "Up to 255 characters."
      },
      {
        "path": "entries[].files[].size",
        "depth": 2,
        "type": "integer",
        "required": true,
        "description": "Its size, in bytes."
      },
      {
        "path": "entries[].steps",
        "depth": 1,
        "type": "object[]",
        "required": false,
        "description": "The methods that were run for this answer.",
        "note": "Up to 20 items."
      },
      {
        "path": "entries[].steps[].call",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method that was run.",
        "note": "Up to 80 characters."
      },
      {
        "path": "entries[].steps[].title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method in a few words.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].steps[].ok",
        "depth": 2,
        "type": "boolean",
        "required": true,
        "description": "Whether it worked."
      },
      {
        "path": "entries[].change",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "The change that was proposed with this answer."
      },
      {
        "path": "entries[].change.call",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method the assistant proposed.",
        "note": "Up to 80 characters."
      },
      {
        "path": "entries[].change.title",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The method in a few words.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].change.description",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What running it does.",
        "note": "Up to 4,000 characters."
      },
      {
        "path": "entries[].change.effect",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "What it does to your data: `write`, `send` or `destroy`.",
        "values": [
          "read",
          "write",
          "send",
          "destroy"
        ]
      },
      {
        "path": "entries[].change.input",
        "depth": 2,
        "type": "Record<string, unknown>",
        "required": true,
        "description": "The input it is run with."
      },
      {
        "path": "entries[].change.shown",
        "depth": 2,
        "type": "Record<string, unknown>",
        "required": false,
        "description": "What the proposal showed beside its input, such as who an email goes to."
      },
      {
        "path": "entries[].change.batch",
        "depth": 2,
        "type": "Record<string, unknown>[]",
        "required": false,
        "description": "Every input of a batch, in order, when the change was proposed for several.",
        "note": "Up to 50 items."
      },
      {
        "path": "entries[].change.state",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Where the proposal stands: `waiting`, `busy`, `done`, `dismissed` or `failed`.",
        "values": [
          "waiting",
          "busy",
          "done",
          "dismissed",
          "failed"
        ]
      },
      {
        "path": "entries[].change.fault",
        "depth": 2,
        "type": "string",
        "required": false,
        "description": "Why it failed, when it did.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].fault",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Why the answer failed, when it did.",
        "note": "Up to 500 characters."
      },
      {
        "path": "entries[].off",
        "depth": 1,
        "type": "boolean",
        "required": false,
        "description": "Whether the assistant was not connected when this was asked."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"chat\"",
        "required": true,
        "description": "Always `chat`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the chat."
      },
      {
        "path": "title",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The first question, shortened."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the chat was last saved."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the chat was started."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_ASK_FORGET,
    "call": "forget",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "ask",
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
