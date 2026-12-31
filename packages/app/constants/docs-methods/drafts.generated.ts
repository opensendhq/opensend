import {
  DOCS_SAMPLE_DRAFTS_CREATE,
  DOCS_SAMPLE_DRAFTS_LIST,
  DOCS_SAMPLE_DRAFTS_GET,
  DOCS_SAMPLE_DRAFTS_UPDATE,
  DOCS_SAMPLE_DRAFTS_REMOVE,
  DOCS_SAMPLE_DRAFTS_SEND,
  DOCS_SAMPLE_DRAFTS_WRITE,
} from '@/constants/docs-samples/drafts.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_DRAFTS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_DRAFTS_CREATE,
    "call": "create",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "drafts_create",
    "command": "opensend drafts create",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "inbox",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The inbox it is sent from, by id or address. Needed for a new email, and known from `email` otherwise.",
        "note": "Up to 254 characters."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the email of a thread that it answers or forwards.",
        "note": "Up to 64 characters."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`reply` or `forward` when you give `email`, and `new` when you do not.",
        "values": [
          "new",
          "reply",
          "forward"
        ]
      },
      {
        "path": "replyAll",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Makes a reply go to everyone on the email, not only to who wrote it."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who it goes to. A reply without it goes to who wrote the email.",
        "note": "Up to 50 items."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy.",
        "note": "Up to 50 items."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing.",
        "note": "Up to 50 items."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line. A reply or a forward without it keeps the one of the thread.",
        "note": "Up to 500 characters."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The text as HTML.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The text as plain text.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "Files to keep with it. Up to 10, and 10 MB together."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file as the recipient sees it.",
        "note": "Up to 255 characters."
      },
      {
        "path": "attachments[].content",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The file, encoded as Base64. Give this or `path`, not both.",
        "note": "Up to 14,000,000 characters."
      },
      {
        "path": "attachments[].path",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "An `https://` address to fetch the file from. Give this or `content`, not both.",
        "note": "Up to 2,000 characters."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The media type of the file, such as `application/pdf`. Without it the type is taken from the name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Shows the file in place inside the HTML, which names it as `cid:` and this id, as `<img src=\"cid:logo\">` does for `logo`. Letters, digits and `. _ - + = $ @`, 128 at most, and one of its own for each file of the email."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "For a forward: whether the files of the email go along. They do unless you say `false`."
      },
      {
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own. A repeat with the same key within a day answers with the first result."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"draft\"",
        "required": true,
        "description": "Always `draft`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft."
      },
      {
        "path": "inboxId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is sent from."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread it answers or forwards, or `null` when it starts a new one."
      },
      {
        "path": "emailId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it answers or forwards, or `null`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`new` for an email of its own, `reply` or `forward` for one in a thread.",
        "values": [
          "new",
          "reply",
          "forward"
        ]
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who it goes to. Empty until you say."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a copy."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a hidden copy."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its subject line. Empty until you write one."
      },
      {
        "path": "snippet",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How it begins."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`.",
        "values": [
          "api",
          "dashboard",
          "agent",
          "system"
        ]
      },
      {
        "path": "author",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Who wrote it, or `null` for the agent."
      },
      {
        "path": "sentId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it became, or `null` while it is not sent."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files it carries, each with a link when it is kept."
      },
      {
        "path": "attachments[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].mimeType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "attachments[].downloadUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file with no key, for an hour. `null` when it is not kept."
      },
      {
        "path": "attachments[].inlineUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise."
      },
      {
        "path": "attachments[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why a file that arrived is not kept, in words, such as a virus. `null` otherwise."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean | null",
        "required": true,
        "description": "Whether the files of the email it forwards go along. `null` for anything but a forward."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was started."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it last changed."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its text, or `null`."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its HTML, or `null`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DRAFTS_LIST,
    "call": "list",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "drafts_list",
    "command": "opensend drafts list",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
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
        "path": "inbox",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only drafts of this inbox, by its id or its address.",
        "note": "Up to 254 characters."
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
        "type": "\"draft\"",
        "required": true,
        "description": "Always `draft`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the draft."
      },
      {
        "path": "data[].inboxId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is sent from."
      },
      {
        "path": "data[].threadId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread it answers or forwards, or `null` when it starts a new one."
      },
      {
        "path": "data[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it answers or forwards, or `null`."
      },
      {
        "path": "data[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`new` for an email of its own, `reply` or `forward` for one in a thread.",
        "values": [
          "new",
          "reply",
          "forward"
        ]
      },
      {
        "path": "data[].to",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who it goes to. Empty until you say."
      },
      {
        "path": "data[].cc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who gets a copy."
      },
      {
        "path": "data[].bcc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who gets a hidden copy."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its subject line. Empty until you write one."
      },
      {
        "path": "data[].snippet",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How it begins."
      },
      {
        "path": "data[].source",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`.",
        "values": [
          "api",
          "dashboard",
          "agent",
          "system"
        ]
      },
      {
        "path": "data[].author",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Who wrote it, or `null` for the agent."
      },
      {
        "path": "data[].sentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it became, or `null` while it is not sent."
      },
      {
        "path": "data[].attachments",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The files it carries."
      },
      {
        "path": "data[].attachments[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "data[].attachments[].filename",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "data[].attachments[].mimeType",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "data[].attachments[].size",
        "depth": 2,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "data[].attachments[].contentId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "data[].withFiles",
        "depth": 1,
        "type": "boolean | null",
        "required": true,
        "description": "Whether the files of the email it forwards go along. `null` for anything but a forward."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was started."
      },
      {
        "path": "data[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it last changed."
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
    ...DOCS_SAMPLE_DRAFTS_GET,
    "call": "get",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "drafts_get",
    "command": "opensend drafts get",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"draft\"",
        "required": true,
        "description": "Always `draft`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft."
      },
      {
        "path": "inboxId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is sent from."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread it answers or forwards, or `null` when it starts a new one."
      },
      {
        "path": "emailId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it answers or forwards, or `null`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`new` for an email of its own, `reply` or `forward` for one in a thread.",
        "values": [
          "new",
          "reply",
          "forward"
        ]
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who it goes to. Empty until you say."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a copy."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a hidden copy."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its subject line. Empty until you write one."
      },
      {
        "path": "snippet",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How it begins."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`.",
        "values": [
          "api",
          "dashboard",
          "agent",
          "system"
        ]
      },
      {
        "path": "author",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Who wrote it, or `null` for the agent."
      },
      {
        "path": "sentId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it became, or `null` while it is not sent."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files it carries, each with a link when it is kept."
      },
      {
        "path": "attachments[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].mimeType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "attachments[].downloadUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file with no key, for an hour. `null` when it is not kept."
      },
      {
        "path": "attachments[].inlineUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise."
      },
      {
        "path": "attachments[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why a file that arrived is not kept, in words, such as a virus. `null` otherwise."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean | null",
        "required": true,
        "description": "Whether the files of the email it forwards go along. `null` for anything but a forward."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was started."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it last changed."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its text, or `null`."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its HTML, or `null`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DRAFTS_UPDATE,
    "call": "update",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "drafts_update",
    "command": "opensend drafts update",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft.",
        "note": "Up to 64 characters."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who it goes to, in place of who it went to.",
        "note": "Up to 50 items."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy.",
        "note": "Up to 50 items."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing.",
        "note": "Up to 50 items."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line.",
        "note": "Up to 500 characters."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The text as HTML. `html` and `text` replace each other: give both to keep both.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The text as plain text.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "All the files it should have: `{ \"id\": \"file_01\" }` keeps one it has, and a new one is given like any attachment.",
        "note": "Up to 10 items."
      },
      {
        "path": "attachments[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of a file it has.",
        "note": "Up to 64 characters."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file as the recipient sees it.",
        "note": "Up to 255 characters."
      },
      {
        "path": "attachments[].content",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The file, encoded as Base64. Give this or `path`, not both.",
        "note": "Up to 14,000,000 characters."
      },
      {
        "path": "attachments[].path",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "An `https://` address to fetch the file from. Give this or `content`, not both.",
        "note": "Up to 2,000 characters."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The media type of the file, such as `application/pdf`. Without it the type is taken from the name.",
        "note": "Up to 120 characters."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "Shows the file in place inside the HTML, which names it as `cid:` and this id, as `<img src=\"cid:logo\">` does for `logo`. Letters, digits and `. _ - + = $ @`, 128 at most, and one of its own for each file of the email."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "For a forward: whether the files of the email go along. They do unless you say `false`."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The `updatedAt` of the draft as you read it. When somebody changed the draft since, nothing happens and you get `draft_changed`."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"draft\"",
        "required": true,
        "description": "Always `draft`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft."
      },
      {
        "path": "inboxId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is sent from."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread it answers or forwards, or `null` when it starts a new one."
      },
      {
        "path": "emailId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it answers or forwards, or `null`."
      },
      {
        "path": "kind",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`new` for an email of its own, `reply` or `forward` for one in a thread.",
        "values": [
          "new",
          "reply",
          "forward"
        ]
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who it goes to. Empty until you say."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a copy."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who gets a hidden copy."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its subject line. Empty until you write one."
      },
      {
        "path": "snippet",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How it begins."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What wrote it: a person in the `dashboard`, a program over the `api`, or the `agent`.",
        "values": [
          "api",
          "dashboard",
          "agent",
          "system"
        ]
      },
      {
        "path": "author",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Who wrote it, or `null` for the agent."
      },
      {
        "path": "sentId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it became, or `null` while it is not sent."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files it carries, each with a link when it is kept."
      },
      {
        "path": "attachments[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].mimeType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "attachments[].downloadUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file with no key, for an hour. `null` when it is not kept."
      },
      {
        "path": "attachments[].inlineUrl",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise."
      },
      {
        "path": "attachments[].reason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why a file that arrived is not kept, in words, such as a virus. `null` otherwise."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean | null",
        "required": true,
        "description": "Whether the files of the email it forwards go along. `null` for anything but a forward."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was started."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it last changed."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its text, or `null`."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its HTML, or `null`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DRAFTS_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "drafts_remove",
    "command": "opensend drafts remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft.",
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
    ...DOCS_SAMPLE_DRAFTS_SEND,
    "call": "send",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "drafts_send",
    "command": "opensend drafts send",
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the draft.",
        "note": "Up to 64 characters."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread."
      },
      {
        "path": "updatedAt",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The `updatedAt` of the draft as you read it. When somebody changed the draft since, nothing happens and you get `draft_changed`."
      },
      {
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own. A repeat with the same key within a day answers with the first result."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"thread_email\"",
        "required": true,
        "description": "Always `thread_email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email, which `inbound.get` or `emails.get` also answers to."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread it is in."
      },
      {
        "path": "direction",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`inbound` for mail that arrived, `outbound` for mail sent from the inbox.",
        "values": [
          "inbound",
          "outbound"
        ]
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Who sent it, with their name when they gave one."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who it was sent to."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a hidden copy. Always empty for mail that arrived."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Where answers to it go, when it says so."
      },
      {
        "path": "senderCheck",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Whether the address in `from` really sent it: `verified` when its domain vouches for the email, `failed` when the email breaks the rules of that domain, `unknown` when the domain says neither. `null` when nobody checked, and for mail you sent.",
        "values": [
          "verified",
          "failed",
          "unknown"
        ]
      },
      {
        "path": "newcomer",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether it joined a thread its sender was not part of before. Anybody who got an email of a thread can write into it."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Its subject line."
      },
      {
        "path": "messageId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Its `Message-ID` header, or `null` for sent mail whose header is not known."
      },
      {
        "path": "read",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether it was read. Mail you send is."
      },
      {
        "path": "source",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What put it here: `system` for mail that arrived, `dashboard` or `api` for mail a person or a program sent.",
        "values": [
          "api",
          "dashboard",
          "agent",
          "system"
        ]
      },
      {
        "path": "author",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "Who sent it from the inbox: a member, or an API key. `null` for mail that arrived."
      },
      {
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live`, or `test` for one that went only to test addresses and so reached nobody.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Its files."
      },
      {
        "path": "attachments[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].mimeType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When it was sent or arrived."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_DRAFTS_WRITE,
    "call": "write",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": true,
    "signedIn": false,
    "namespace": "drafts",
    "input": [
      {
        "path": "inbox",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The inbox a new email is sent from, by its id or its address.",
        "note": "Up to 254 characters."
      },
      {
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the email of a thread that it answers, in place of `inbox`.",
        "note": "Up to 64 characters."
      },
      {
        "path": "prompt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "What the email should say, in your own words, 2,000 characters at most."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What you have so far, to change or go on with. 10,000 characters at most."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"draft_text\"",
        "required": true,
        "description": "Always `draft_text`."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "A subject line for a new email. `null` for an answer, which keeps the one of its thread."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The text of the email, as plain text."
      }
    ]
  },
]
