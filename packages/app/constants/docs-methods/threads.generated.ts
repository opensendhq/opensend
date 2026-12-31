import {
  DOCS_SAMPLE_THREADS_LIST,
  DOCS_SAMPLE_THREADS_GET,
  DOCS_SAMPLE_THREADS_EMAILS,
  DOCS_SAMPLE_THREADS_REPLY,
  DOCS_SAMPLE_THREADS_FORWARD,
  DOCS_SAMPLE_THREADS_UPDATE,
  DOCS_SAMPLE_THREADS_REMOVE,
} from '@/constants/docs-samples/threads.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_THREADS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_THREADS_LIST,
    "call": "list",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "threads_list",
    "command": "opensend threads list",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
    "input": [
      {
        "path": "q",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Words to look for in the emails of a thread. `\"two words\"` is a phrase and `-word` leaves out. Also `from:`, `to:`, `cc:`, `bcc:`, `label:`, `in:inbox`, `is:unread`, `has:attachment`, `after:2026-12-01` and `before:2026-12-31`.",
        "note": "Up to 256 characters."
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
        "description": "Only threads of this inbox, by its id or its address.",
        "note": "Up to 254 characters."
      },
      {
        "path": "folder",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only this folder. `sent` has every thread you wrote in. Without it you get `inbox`, or `inbox`, `archive` and `sent` once you search or filter by label or assignee.",
        "values": [
          "inbox",
          "archive",
          "sent",
          "spam",
          "trash"
        ]
      },
      {
        "path": "label",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only threads with this label, by its id or its name.",
        "note": "Up to 64 characters."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only threads that are `read`, or that are `unread`.",
        "values": [
          "read",
          "unread"
        ]
      },
      {
        "path": "assignee",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only threads this member takes care of, by their id or address. `none` for those nobody does.",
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
        "type": "\"thread\"",
        "required": true,
        "description": "Always `thread`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the thread."
      },
      {
        "path": "data[].inboxId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is in."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject of its first email."
      },
      {
        "path": "data[].folder",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.",
        "values": [
          "inbox",
          "archive",
          "sent",
          "spam",
          "trash"
        ]
      },
      {
        "path": "data[].read",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether every email in it was read."
      },
      {
        "path": "data[].labels",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The labels it has."
      },
      {
        "path": "data[].labels[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "data[].labels[].name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "data[].labels[].color",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "data[].assignee",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The member who takes care of it, or `null`."
      },
      {
        "path": "data[].assignee.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "data[].assignee.name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Their name."
      },
      {
        "path": "data[].assignee.email",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "Their address."
      },
      {
        "path": "data[].from",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who sent its newest email, with their name when they gave one."
      },
      {
        "path": "data[].to",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who its newest email was sent to."
      },
      {
        "path": "data[].cc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy of its newest email."
      },
      {
        "path": "data[].bcc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who got a hidden copy of its newest email, if you sent it."
      },
      {
        "path": "data[].people",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Everyone who wrote or was written to in it, apart from the inbox itself."
      },
      {
        "path": "data[].snippet",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How its newest email begins."
      },
      {
        "path": "data[].emails",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails it holds."
      },
      {
        "path": "data[].drafts",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait in it."
      },
      {
        "path": "data[].hasAttachments",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether its newest email has files."
      },
      {
        "path": "data[].deletesAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it is deleted for good, 30 days after it went to the trash. `null` anywhere else."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When its first email was sent or arrived."
      },
      {
        "path": "data[].activeAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When its newest email was sent or arrived."
      },
      {
        "path": "data[].matchedEmailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the newest email in it that your search matches. `null` when you did not search its emails."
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
    ...DOCS_SAMPLE_THREADS_GET,
    "call": "get",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "threads_get",
    "command": "opensend threads get",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread.",
        "note": "Up to 64 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"thread\"",
        "required": true,
        "description": "Always `thread`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread."
      },
      {
        "path": "inboxId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is in."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject of its first email."
      },
      {
        "path": "folder",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.",
        "values": [
          "inbox",
          "archive",
          "sent",
          "spam",
          "trash"
        ]
      },
      {
        "path": "read",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether every email in it was read."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The labels it has."
      },
      {
        "path": "labels[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "labels[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "labels[].color",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "assignee",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The member who takes care of it, or `null`."
      },
      {
        "path": "assignee.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "assignee.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Their name."
      },
      {
        "path": "assignee.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Their address."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Who sent its newest email, with their name when they gave one."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who its newest email was sent to."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy of its newest email."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a hidden copy of its newest email, if you sent it."
      },
      {
        "path": "people",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Everyone who wrote or was written to in it, apart from the inbox itself."
      },
      {
        "path": "snippet",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its newest email begins."
      },
      {
        "path": "emails",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many emails it holds."
      },
      {
        "path": "drafts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait in it."
      },
      {
        "path": "hasAttachments",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether its newest email has files."
      },
      {
        "path": "deletesAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is deleted for good, 30 days after it went to the trash. `null` anywhere else."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its first email was sent or arrived."
      },
      {
        "path": "activeAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its newest email was sent or arrived."
      },
      {
        "path": "notes",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What your team wrote on it for each other, oldest first. No reader ever sees it."
      },
      {
        "path": "notes[].object",
        "depth": 1,
        "type": "\"note\"",
        "required": true,
        "description": "Always `note`."
      },
      {
        "path": "notes[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the note."
      },
      {
        "path": "notes[].threadId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the thread it is on."
      },
      {
        "path": "notes[].text",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What it says."
      },
      {
        "path": "notes[].author",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who wrote it: a member, or the API key that did."
      },
      {
        "path": "notes[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was written."
      },
      {
        "path": "openDrafts",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Up to ten drafts that wait in it, newest first. `drafts` counts all of them."
      },
      {
        "path": "openDrafts[].object",
        "depth": 1,
        "type": "\"draft\"",
        "required": true,
        "description": "Always `draft`."
      },
      {
        "path": "openDrafts[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the draft."
      },
      {
        "path": "openDrafts[].inboxId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is sent from."
      },
      {
        "path": "openDrafts[].threadId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread it answers or forwards, or `null` when it starts a new one."
      },
      {
        "path": "openDrafts[].emailId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it answers or forwards, or `null`."
      },
      {
        "path": "openDrafts[].kind",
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
        "path": "openDrafts[].to",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who it goes to. Empty until you say."
      },
      {
        "path": "openDrafts[].cc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who gets a copy."
      },
      {
        "path": "openDrafts[].bcc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who gets a hidden copy."
      },
      {
        "path": "openDrafts[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its subject line. Empty until you write one."
      },
      {
        "path": "openDrafts[].snippet",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How it begins."
      },
      {
        "path": "openDrafts[].source",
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
        "path": "openDrafts[].author",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Who wrote it, or `null` for the agent."
      },
      {
        "path": "openDrafts[].sentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email it became, or `null` while it is not sent."
      },
      {
        "path": "openDrafts[].attachments",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "The files it carries, each with a link when it is kept."
      },
      {
        "path": "openDrafts[].attachments[].id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the file."
      },
      {
        "path": "openDrafts[].attachments[].filename",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "openDrafts[].attachments[].mimeType",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "Its media type, or `null` when it is not known."
      },
      {
        "path": "openDrafts[].attachments[].size",
        "depth": 2,
        "type": "integer | null",
        "required": true,
        "description": "Its size in bytes, or `null`."
      },
      {
        "path": "openDrafts[].attachments[].contentId",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "The id the HTML names it by as `cid:`, or `null` when it is not shown in place."
      },
      {
        "path": "openDrafts[].attachments[].downloadUrl",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file with no key, for an hour. `null` when it is not kept."
      },
      {
        "path": "openDrafts[].attachments[].inlineUrl",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise."
      },
      {
        "path": "openDrafts[].attachments[].reason",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "Why a file that arrived is not kept, in words, such as a virus. `null` otherwise."
      },
      {
        "path": "openDrafts[].withFiles",
        "depth": 1,
        "type": "boolean | null",
        "required": true,
        "description": "Whether the files of the email it forwards go along. `null` for anything but a forward."
      },
      {
        "path": "openDrafts[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was started."
      },
      {
        "path": "openDrafts[].updatedAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it last changed."
      },
      {
        "path": "openDrafts[].text",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its text, or `null`."
      },
      {
        "path": "openDrafts[].html",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its HTML, or `null`."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_THREADS_EMAILS,
    "call": "emails",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "threads_emails",
    "command": "opensend threads emails",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
    "input": [
      {
        "path": "limit",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "How many emails to return, from 1 to 50. Without it you get 25."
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
        "description": "The id of the thread.",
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
        "type": "\"thread_email\"",
        "required": true,
        "description": "Always `thread_email`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the email, which `inbound.get` or `emails.get` also answers to."
      },
      {
        "path": "data[].threadId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the thread it is in."
      },
      {
        "path": "data[].direction",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`inbound` for mail that arrived, `outbound` for mail sent from the inbox.",
        "values": [
          "inbound",
          "outbound"
        ]
      },
      {
        "path": "data[].from",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Who sent it, with their name when they gave one."
      },
      {
        "path": "data[].to",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who it was sent to."
      },
      {
        "path": "data[].cc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy."
      },
      {
        "path": "data[].bcc",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who got a hidden copy. Always empty for mail that arrived."
      },
      {
        "path": "data[].replyTo",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Where answers to it go, when it says so."
      },
      {
        "path": "data[].senderCheck",
        "depth": 1,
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
        "path": "data[].newcomer",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it joined a thread its sender was not part of before. Anybody who got an email of a thread can write into it."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its subject line."
      },
      {
        "path": "data[].messageId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its `Message-ID` header, or `null` for sent mail whose header is not known."
      },
      {
        "path": "data[].read",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it was read. Mail you send is."
      },
      {
        "path": "data[].source",
        "depth": 1,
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
        "path": "data[].author",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Who sent it from the inbox: a member, or an API key. `null` for mail that arrived."
      },
      {
        "path": "data[].mode",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`live`, or `test` for one that went only to test addresses and so reached nobody.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "data[].attachments",
        "depth": 1,
        "type": "object[]",
        "required": true,
        "description": "Its files, each with a link when it is kept."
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
        "path": "data[].attachments[].downloadUrl",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "A link that answers the file with no key, for an hour. `null` when it is not kept."
      },
      {
        "path": "data[].attachments[].inlineUrl",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "A link that shows a kept PNG, JPEG, GIF or WebP file in place. `null` otherwise."
      },
      {
        "path": "data[].attachments[].reason",
        "depth": 2,
        "type": "string | null",
        "required": true,
        "description": "Why a file that arrived is not kept, in words, such as a virus. `null` otherwise."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it was sent or arrived."
      },
      {
        "path": "data[].text",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its text, or `null`."
      },
      {
        "path": "data[].html",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Its HTML, or `null`."
      },
      {
        "path": "data[].bodyReason",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Why there is neither text nor HTML here, in words, or `null`."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How far an email you sent has got, such as `delivered`. `null` for mail that arrived.",
        "values": [
          "queued",
          "sent",
          "delivered",
          "delayed",
          "bounced",
          "opened",
          "clicked",
          "complained",
          "failed",
          "scheduled",
          "canceled"
        ]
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
    ...DOCS_SAMPLE_THREADS_REPLY,
    "call": "reply",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "threads_reply",
    "command": "opensend threads reply",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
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
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the email of the thread it is about. Without it, the newest one you received, or the newest one while you received none.",
        "note": "Up to 64 characters."
      },
      {
        "path": "replyAll",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Answers everyone on the email, not only who wrote it."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy: one address, or a list.",
        "note": "Up to 50 items."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing: one address, or a list.",
        "note": "Up to 50 items."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What you write, as HTML.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What you write, as plain text. With `html`, or alone.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line. Without it, the one of the thread after `Re:`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "Files to attach. Up to 10, and 10 MB together."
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
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own. A repeat with the same key within a day answers with the first result and sends nothing."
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
    ...DOCS_SAMPLE_THREADS_FORWARD,
    "call": "forward",
    "scope": "emails:send",
    "alsoNeeds": "emails:read",
    "tool": "threads_forward",
    "command": "opensend threads forward",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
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
        "path": "email",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of the email of the thread it is about. Without it, the newest one you received, or the newest one while you received none.",
        "note": "Up to 64 characters."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string | string[]",
        "required": true,
        "description": "Who it goes to: one address, or a list.",
        "note": "Up to 50 items."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy: one address, or a list.",
        "note": "Up to 50 items."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing: one address, or a list.",
        "note": "Up to 50 items."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What you write, as HTML.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What you write, as plain text. With `html`, or alone.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "Extra headers for the message, by name. Up to 20, and not the ones that keep it in its thread."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line. Without it, the one of the thread after `Fwd:`.",
        "note": "Up to 500 characters."
      },
      {
        "path": "withFiles",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Whether the files of the email go along. They do unless you say `false`.",
        "note": "Default: `true`."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "Files to attach. Up to 10, and 10 MB together."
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
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own. A repeat with the same key within a day answers with the first result and sends nothing."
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
    ...DOCS_SAMPLE_THREADS_UPDATE,
    "call": "update",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "threads_update",
    "command": "opensend threads update",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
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
        "path": "folder",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Where to move it. What is in the trash is deleted after 30 days.",
        "values": [
          "inbox",
          "archive",
          "spam",
          "trash"
        ]
      },
      {
        "path": "read",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Marks every email in it as read, or as unread."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "The labels it should have in place of those it has, by id or name.",
        "note": "Up to 100 items."
      },
      {
        "path": "addLabels",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "Labels to add, by id or name.",
        "note": "Up to 100 items."
      },
      {
        "path": "removeLabels",
        "depth": 0,
        "type": "string[]",
        "required": false,
        "description": "Labels to take off, by id or name.",
        "note": "Up to 100 items."
      },
      {
        "path": "assignee",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "The member who takes care of it, by their id or address. `null` for nobody.",
        "note": "Up to 254 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"thread\"",
        "required": true,
        "description": "Always `thread`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread."
      },
      {
        "path": "inboxId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the inbox it is in."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject of its first email."
      },
      {
        "path": "folder",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where it is: `inbox`, `archive`, `sent`, `spam` or `trash`.",
        "values": [
          "inbox",
          "archive",
          "sent",
          "spam",
          "trash"
        ]
      },
      {
        "path": "read",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether every email in it was read."
      },
      {
        "path": "labels",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The labels it has."
      },
      {
        "path": "labels[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the label."
      },
      {
        "path": "labels[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the label."
      },
      {
        "path": "labels[].color",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Its colour, as a hex colour such as `#2563EB`."
      },
      {
        "path": "assignee",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The member who takes care of it, or `null`."
      },
      {
        "path": "assignee.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "assignee.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Their name."
      },
      {
        "path": "assignee.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Their address."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Who sent its newest email, with their name when they gave one."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who its newest email was sent to."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a copy of its newest email."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who got a hidden copy of its newest email, if you sent it."
      },
      {
        "path": "people",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Everyone who wrote or was written to in it, apart from the inbox itself."
      },
      {
        "path": "snippet",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How its newest email begins."
      },
      {
        "path": "emails",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many emails it holds."
      },
      {
        "path": "drafts",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many drafts wait in it."
      },
      {
        "path": "hasAttachments",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether its newest email has files."
      },
      {
        "path": "deletesAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is deleted for good, 30 days after it went to the trash. `null` anywhere else."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its first email was sent or arrived."
      },
      {
        "path": "activeAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When its newest email was sent or arrived."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_THREADS_REMOVE,
    "call": "remove",
    "scope": "emails:write",
    "alsoNeeds": null,
    "tool": "threads_remove",
    "command": "opensend threads remove",
    "sdk": true,
    "signedIn": false,
    "namespace": "threads",
    "input": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the thread.",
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
