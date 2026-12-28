import {
  DOCS_SAMPLE_EMAILS_SEND,
  DOCS_SAMPLE_EMAILS_BATCH,
  DOCS_SAMPLE_EMAILS_UPDATE,
  DOCS_SAMPLE_EMAILS_CANCEL,
  DOCS_SAMPLE_EMAILS_GET,
  DOCS_SAMPLE_EMAILS_LIST,
} from '@/constants/docs-samples/emails.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_EMAILS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_EMAILS_SEND,
    "call": "send",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "emails_send",
    "command": "opensend emails send",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
    "input": [
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one.",
        "note": "Up to 500 characters."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string | string[]",
        "required": true,
        "description": "Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50 addresses at most together. A test address, such as `delivered@opensend.test` or `bounced@opensend.test`, reaches nobody and ends the way its name says."
      },
      {
        "path": "cc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together."
      },
      {
        "path": "bcc",
        "depth": 0,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The subject line. Needed unless a template gives one.",
        "note": "Up to 500 characters."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The message as HTML. It is ignored with a template, whose HTML is sent in its place.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": false,
        "description": "Labels of your own for the email, by name, such as `{ \"campaign\": \"welcome\" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks."
      },
      {
        "path": "template",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none."
      },
      {
        "path": "template.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id or the alias of a published template.",
        "note": "Up to 500 characters."
      },
      {
        "path": "template.variables",
        "depth": 1,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "A value for each `{{NAME}}` in the template, by name. A variable with a default in the template can be left out."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes.",
        "note": "Up to 64 characters."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": false,
        "description": "Files to attach. Up to 10, and 10 MB together. A file with a `contentId` is shown in place where the HTML names it."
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
        "path": "scheduledAt",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "When to send it, as an ISO 8601 time with an offset, such as `2026-12-01T09:00:00Z`. Up to 30 days ahead. Without it the email is sent now. With `topicId` it goes out up to a minute after that time, to the addresses that still get the topic then."
      },
      {
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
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
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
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
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "scheduledAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The extra headers you sent, by name."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The tags you sent, by name."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files that were attached. Their content is not kept."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file, or `null` when none was given."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` when it was given by address."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the template it was built from, or `null`."
      },
      {
        "path": "automation",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The automation run that sent it, or `null` for an email you sent yourself."
      },
      {
        "path": "automation.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "automation.runId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automation.stepId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step that sent it."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the email, oldest first."
      },
      {
        "path": "events[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: the status the email moved to.",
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
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as the reason for a bounce. Often empty."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EMAILS_BATCH,
    "call": "batch",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "emails_batch",
    "command": "opensend emails batch",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
    "input": [
      {
        "path": "emails",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The emails to send, up to 100. Each takes the same fields as one email, without attachments or a schedule."
      },
      {
        "path": "emails[].from",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The sender, on a verified domain. An address, or a name and an address as `Acme <hello@mail.example.com>`. Needed unless a template gives one.",
        "note": "Up to 500 characters."
      },
      {
        "path": "emails[].to",
        "depth": 1,
        "type": "string | string[]",
        "required": true,
        "description": "Who the email is for: one address, or a list. `to`, `cc` and `bcc` take 50 addresses at most together. A test address, such as `delivered@opensend.test` or `bounced@opensend.test`, reaches nobody and ends the way its name says."
      },
      {
        "path": "emails[].cc",
        "depth": 1,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together."
      },
      {
        "path": "emails[].bcc",
        "depth": 1,
        "type": "string | string[]",
        "required": false,
        "description": "Who gets a copy without the others seeing: one address, or a list, within the 50 addresses of `to`, `cc` and `bcc` together."
      },
      {
        "path": "emails[].replyTo",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The address replies go to, when it is not the sender. Without it, the one of the template when it has one, then the default of the workspace."
      },
      {
        "path": "emails[].subject",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The subject line. Needed unless a template gives one.",
        "note": "Up to 500 characters."
      },
      {
        "path": "emails[].html",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The message as HTML. It is ignored with a template, whose HTML is sent in its place.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "emails[].text",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The message as plain text. Send it with `html`, or alone. With a template it replaces the plain text of the template.",
        "note": "Up to 200,000 characters."
      },
      {
        "path": "emails[].headers",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "Extra headers for the message, by name. Up to 20, and not the ones the platform writes itself. `In-Reply-To` and `References` join the email to the one it answers."
      },
      {
        "path": "emails[].tags",
        "depth": 1,
        "type": "Record<string, string>",
        "required": false,
        "description": "Labels of your own for the email, by name, such as `{ \"campaign\": \"welcome\" }`. Up to 10, and each name and value is 1 to 256 letters, digits, `_` or `-`. They come back on the email and in webhooks."
      },
      {
        "path": "emails[].template",
        "depth": 1,
        "type": "object",
        "required": false,
        "description": "A published template to build the email from. Its HTML takes the place of `html`, and its subject, plain text, sender and reply address are used when you give none."
      },
      {
        "path": "emails[].template.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id or the alias of a published template.",
        "note": "Up to 500 characters."
      },
      {
        "path": "emails[].template.variables",
        "depth": 2,
        "type": "Record<string, string | number>",
        "required": false,
        "description": "A value for each `{{NAME}}` in the template, by name. A variable with a default in the template can be left out."
      },
      {
        "path": "emails[].topicId",
        "depth": 1,
        "type": "string",
        "required": false,
        "description": "The id of a topic to send the email on. Each address in `to`, `cc` and `bcc` is then checked by itself: a contact who is unsubscribed or does not get the topic is left out, and an address that is no contact follows the default of the topic. When nobody in `to` is left, the email is not sent and is kept as `failed`. With `scheduledAt` the check is made again when that time comes.",
        "note": "Up to 64 characters."
      },
      {
        "path": "validation",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "What an email refused while the batch is checked does to the others: `strict` refuses the whole batch and sends nothing, `permissive` sends the rest and lists the refused one with its reason. Without it you get `strict`. A malformed field in any email refuses the whole batch either way.",
        "values": [
          "strict",
          "permissive"
        ]
      },
      {
        "path": "idempotencyKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A key of your own, 1 to 256 letters, digits, `_`, `.`, `:` or `-`. A repeat of this request with the same key within a day answers with the first result and sends nothing, and the same key with other fields is refused with `idempotency_mismatch`. The `Idempotency-Key` header does the same."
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
        "description": "One entry for each email you sent, in the same order."
      },
      {
        "path": "data[].index",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The position of this email in the list you sent, from 0."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the email, or `null` when it was refused. An email that nobody on its topic gets is not refused: it is kept, so it has an id."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The status of the email, or `null` when it was refused. `failed` for an email that was kept and not sent, because nobody it was for gets its topic.",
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
        "path": "data[].mode",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "`live` for a real email, `test` for an email of the sandbox, or `null` when it was refused.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "data[].error",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "Why it was refused, or why it was kept as `failed` and not sent. `null` for an email that was accepted."
      },
      {
        "path": "data[].error.code",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The code of the refusal, or `topic_opted_out` for an email that was kept as `failed`."
      },
      {
        "path": "data[].error.message",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The reason in words."
      },
      {
        "path": "sent",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many were accepted."
      },
      {
        "path": "failed",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "How many were refused, or kept as `failed` because nobody on their topic gets them."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EMAILS_UPDATE,
    "call": "update",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "emails_update",
    "command": "opensend emails update",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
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
        "path": "scheduledAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The new time to send it, as an ISO 8601 time with an offset. Up to 30 days ahead."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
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
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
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
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "scheduledAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The extra headers you sent, by name."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The tags you sent, by name."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files that were attached. Their content is not kept."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file, or `null` when none was given."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` when it was given by address."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the template it was built from, or `null`."
      },
      {
        "path": "automation",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The automation run that sent it, or `null` for an email you sent yourself."
      },
      {
        "path": "automation.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "automation.runId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automation.stepId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step that sent it."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the email, oldest first."
      },
      {
        "path": "events[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: the status the email moved to.",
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
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as the reason for a bounce. Often empty."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EMAILS_CANCEL,
    "call": "cancel",
    "scope": "emails:send",
    "alsoNeeds": null,
    "tool": "emails_cancel",
    "command": "opensend emails cancel",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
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
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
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
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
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
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "scheduledAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The extra headers you sent, by name."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The tags you sent, by name."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files that were attached. Their content is not kept."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file, or `null` when none was given."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` when it was given by address."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the template it was built from, or `null`."
      },
      {
        "path": "automation",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The automation run that sent it, or `null` for an email you sent yourself."
      },
      {
        "path": "automation.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "automation.runId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automation.stepId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step that sent it."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the email, oldest first."
      },
      {
        "path": "events[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: the status the email moved to.",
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
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as the reason for a bounce. Often empty."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EMAILS_GET,
    "call": "get",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "emails_get",
    "command": "opensend emails get",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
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
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "subject",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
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
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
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
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "topicId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "scheduledAt",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
      },
      {
        "path": "html",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as HTML, or `null`."
      },
      {
        "path": "text",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The message as plain text, or `null`."
      },
      {
        "path": "headers",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The extra headers you sent, by name."
      },
      {
        "path": "tags",
        "depth": 0,
        "type": "Record<string, string>",
        "required": true,
        "description": "The tags you sent, by name."
      },
      {
        "path": "attachments",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The files that were attached. Their content is not kept."
      },
      {
        "path": "attachments[].filename",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the file."
      },
      {
        "path": "attachments[].contentType",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The media type of the file, or `null` when none was given."
      },
      {
        "path": "attachments[].size",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The size of the file in bytes, or `null` when it was given by address."
      },
      {
        "path": "attachments[].contentId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The content id the HTML shows the file by in place, after `cid:`, or `null` for a file that is only attached."
      },
      {
        "path": "templateId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the template it was built from, or `null`."
      },
      {
        "path": "automation",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The automation run that sent it, or `null` for an email you sent yourself."
      },
      {
        "path": "automation.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the automation."
      },
      {
        "path": "automation.runId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the run."
      },
      {
        "path": "automation.stepId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the step that sent it."
      },
      {
        "path": "events",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What has happened to the email, oldest first."
      },
      {
        "path": "events[].type",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What happened: the status the email moved to.",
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
        "path": "events[].at",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When it happened."
      },
      {
        "path": "events[].detail",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "More about it, such as the reason for a bounce. Often empty."
      },
      {
        "path": "threadId",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The id of the thread the email is in, or `null` when no inbox has it."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_EMAILS_LIST,
    "call": "list",
    "scope": "emails:read",
    "alsoNeeds": null,
    "tool": "emails_list",
    "command": "opensend emails list",
    "sdk": true,
    "signedIn": false,
    "namespace": "emails",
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
        "path": "range",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The period to look at, up to now: `today` is this hour and the 23 before it, and `week`, `month` and `year` are the last 7, 30 and 365 days in UTC, counting today. `custom` runs from `from` to `to`, and `all` or no value has no limit in time.",
        "values": [
          "today",
          "week",
          "month",
          "year",
          "all",
          "custom"
        ]
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The first day of a `custom` period, as a date such as `2026-11-01`."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The last day of a `custom` period, as a date such as `2026-11-30`."
      },
      {
        "path": "status",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only emails in this state.",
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
        "path": "mode",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only real emails (`live`) or only emails of the sandbox (`test`).",
        "values": [
          "live",
          "test"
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
        "type": "\"email\"",
        "required": true,
        "description": "Always `email`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the email."
      },
      {
        "path": "data[].from",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sender."
      },
      {
        "path": "data[].to",
        "depth": 1,
        "type": "string[]",
        "required": true,
        "description": "Who the email is for."
      },
      {
        "path": "data[].subject",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The subject line."
      },
      {
        "path": "data[].status",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Where the email is: `scheduled`, `queued`, `sent`, `delivered`, `delayed`, `bounced`, `complained`, `failed` or `canceled`, and `opened` or `clicked` once the recipient acts.",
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
        "path": "data[].mode",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`live` for a real email. `test` for an email of the sandbox: it was sent with a test key or to test addresses, nothing left the service and what happened to it is simulated.",
        "values": [
          "live",
          "test"
        ]
      },
      {
        "path": "data[].domain",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The domain it was sent from."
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
        "description": "Who got a copy without the others seeing."
      },
      {
        "path": "data[].replyTo",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address replies go to, or `null`."
      },
      {
        "path": "data[].topicId",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The id of the topic it was sent on, or `null`. On a topic, `to`, `cc` and `bcc` hold the addresses that get it, or everyone you named when the email is `failed` because nobody in `to` does."
      },
      {
        "path": "data[].scheduledAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When it is due to be sent, or `null` for an email sent at once."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the API accepted the email."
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
]
