import {
  DOCS_SAMPLE_WORKSPACE_GET,
  DOCS_SAMPLE_WORKSPACE_UPDATE,
  DOCS_SAMPLE_WORKSPACE_CREATE,
  DOCS_SAMPLE_WORKSPACE_CLOSE,
  DOCS_SAMPLE_WORKSPACE_INSPECT,
  DOCS_SAMPLE_WORKSPACE_EDIT,
} from '@/constants/docs-samples/workspace.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_WORKSPACE: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_WORKSPACE_GET,
    "call": "get",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "workspace_get",
    "command": "opensend workspace get",
    "sdk": true,
    "signedIn": false,
    "namespace": "workspace",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"workspace\"",
        "required": true,
        "description": "Always `workspace`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "slug",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name in lowercase letters, digits and dashes."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "named",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`false` while the workspace still has the name it was given when its owner first signed in. The dashboard asks the owner for a name then. An update that sends a name makes it `true`."
      },
      {
        "path": "plan",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The plan the workspace is on."
      },
      {
        "path": "plan.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan and can do nothing."
      },
      {
        "path": "plan.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the plan."
      },
      {
        "path": "plan.renewsAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the counts of the current month start again."
      },
      {
        "path": "plan.interval",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How the plan is paid: by the `month` or by the `year`. `null` when nobody pays for it.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "plan.paidUntil",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Until when the plan is paid for, or `null`."
      },
      {
        "path": "plan.endsAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the plan ends, once it is cancelled. `null` while it renews by itself."
      },
      {
        "path": "plan.next",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The plan the workspace moves to when the paid period ends, after somebody chose a smaller one. `null` when no move is planned."
      },
      {
        "path": "plan.next.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the plan it moves to."
      },
      {
        "path": "plan.next.name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of that plan."
      },
      {
        "path": "plan.next.interval",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "How that plan is paid: by the `month` or by the `year`.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "plan.next.startsAt",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When that plan starts."
      },
      {
        "path": "plan.onHold",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The paid plan that is on hold, because a payment did not go through or the subscription is paused. It comes back once that is settled. `null` when nothing is on hold."
      },
      {
        "path": "plan.onHold.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the plan on hold."
      },
      {
        "path": "plan.onHold.name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of that plan."
      },
      {
        "path": "plan.owes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether an invoice for emails past the limit is unpaid. Until it is paid, sending stops at the limit and no plan can be bought."
      },
      {
        "path": "plan.extraEmailCents",
        "depth": 1,
        "type": "number | null",
        "required": true,
        "description": "What every 1,000 emails past the limit cost now, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it. Where a ceiling is set, `extra.limit` says how many such emails a month may have."
      },
      {
        "path": "plan.stopsAtLimit",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether sending stops when the emails of the month are used up. When it does not, `extraEmailCents` says what the emails past the limit cost, and sending still stops once the month has as many of them as `extra.limit` allows, where a ceiling is set."
      },
      {
        "path": "limits",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Every limit of the plan, with how much of it is used."
      },
      {
        "path": "limits[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Which limit this is, such as `domains` or `members`."
      },
      {
        "path": "limits[].used",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much of it is used: emails and requests this month, everything else as it stands now."
      },
      {
        "path": "limits[].limit",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much the plan allows."
      },
      {
        "path": "usage",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Everything that is counted, whether the plan limits it or not."
      },
      {
        "path": "usage[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What is counted, such as `transactional` or `contacts`."
      },
      {
        "path": "usage[].used",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much of it is used: emails and requests this month, everything else as it stands now."
      },
      {
        "path": "extra",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What this month has used beyond the plan. Zero on a plan that stops at its limits."
      },
      {
        "path": "extra.emails",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails went past the limits of the plan this month."
      },
      {
        "path": "extra.cents",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "What they cost so far, in cents of a US dollar."
      },
      {
        "path": "extra.limit",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The most emails past the limits of the plan that a calendar month may have, both kinds together, as a person set it under Billing in the dashboard. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` means that no ceiling is set. It holds while the workspace pays for a plan, and is kept when a plan ends."
      },
      {
        "path": "viewer",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "Who is asking."
      },
      {
        "path": "viewer.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person, or of the API key."
      },
      {
        "path": "viewer.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person. Empty for an API key."
      },
      {
        "path": "viewer.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of their picture, or `null`."
      },
      {
        "path": "viewer.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How the request was signed: `session` for a signed-in person, `key` for an API key.",
        "values": [
          "session",
          "key",
          "demo"
        ]
      },
      {
        "path": "viewer.role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Their role in the workspace, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "storage",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the data is kept: `d1` for the database, `memory` when nothing outlives a restart.",
        "values": [
          "memory",
          "d1"
        ]
      },
      {
        "path": "services",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What the API is connected to, and whether each part works."
      },
      {
        "path": "services[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The part: `api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` or `images`, the storage that keeps copies of your images.",
        "values": [
          "api",
          "sending",
          "receiving",
          "webhooks",
          "payments",
          "assistant",
          "images"
        ]
      },
      {
        "path": "services[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`ok` when it works, `off` when it is not connected, `degraded` or `down` when it fails.",
        "values": [
          "ok",
          "off",
          "degraded",
          "down"
        ]
      },
      {
        "path": "unsubscribePage",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "How the unsubscribe page of the workspace looks."
      },
      {
        "path": "unsubscribePage.title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The heading of the page a reader sees once they are unsubscribed.",
        "note": "Up to 120 characters."
      },
      {
        "path": "unsubscribePage.message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sentence under the heading. Empty for none.",
        "note": "Up to 500 characters."
      },
      {
        "path": "unsubscribePage.button",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The words on the button that subscribes the reader again, under the heading. Empty for no button.",
        "note": "Up to 60 characters."
      },
      {
        "path": "unsubscribePage.accent",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The colour of the buttons and of the reason a reader picks, as a hex colour such as `#111111`."
      },
      {
        "path": "unsubscribePage.askReason",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the page asks why the reader unsubscribed. Their answer is kept on the contact as `unsubscribeReason`."
      },
      {
        "path": "unsubscribePage.showLogo",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether every page behind the link shows the picture and the name of the workspace at the top."
      },
      {
        "path": "billingEmail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where invoices and billing notices are sent."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when a message names none and its template has none. Empty for none."
      },
      {
        "path": "hostImages",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Always `true`: a copy is kept of every image and font of your templates and broadcasts, and outgoing mail links only the copy. Copies are made while the `images` service is `ok`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the workspace was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WORKSPACE_UPDATE,
    "call": "update",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "workspace_update",
    "command": "opensend workspace update",
    "sdk": true,
    "signedIn": false,
    "namespace": "workspace",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A new name for the workspace.",
        "note": "Up to 120 characters."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string | null",
        "required": false,
        "description": "A new picture for the workspace: the content of a square WebP file in base64, at most 256 by 256 pixels and 64 KB. `null` removes the picture.",
        "note": "Up to 87,384 characters."
      },
      {
        "path": "unsubscribePage",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "How the unsubscribe page should look. Send every field of it."
      },
      {
        "path": "unsubscribePage.title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The heading of the page a reader sees once they are unsubscribed.",
        "note": "Up to 120 characters."
      },
      {
        "path": "unsubscribePage.message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sentence under the heading. Empty for none.",
        "note": "Up to 500 characters."
      },
      {
        "path": "unsubscribePage.button",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The words on the button that subscribes the reader again, under the heading. Empty for no button.",
        "note": "Up to 60 characters."
      },
      {
        "path": "unsubscribePage.accent",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The colour of the buttons and of the reason a reader picks, as a hex colour such as `#111111`."
      },
      {
        "path": "unsubscribePage.askReason",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the page asks why the reader unsubscribed. Their answer is kept on the contact as `unsubscribeReason`."
      },
      {
        "path": "unsubscribePage.showLogo",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether every page behind the link shows the picture and the name of the workspace at the top."
      },
      {
        "path": "billingEmail",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Where invoices and billing notices should go.",
        "note": "Up to 120 characters."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "\"\" | string",
        "required": false,
        "description": "The address replies go to when a message names none and its template has none: every email, broadcast and automation step of the workspace. Empty to have none."
      },
      {
        "path": "hostImages",
        "depth": 0,
        "type": "boolean",
        "required": false,
        "description": "Kept so that programs written before 2026-12-12 still work, and it changes nothing: every image and font of your templates and broadcasts is copied, and mail links only the copy."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"workspace\"",
        "required": true,
        "description": "Always `workspace`."
      },
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "slug",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name in lowercase letters, digits and dashes."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "named",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`false` while the workspace still has the name it was given when its owner first signed in. The dashboard asks the owner for a name then. An update that sends a name makes it `true`."
      },
      {
        "path": "plan",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The plan the workspace is on."
      },
      {
        "path": "plan.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan and can do nothing."
      },
      {
        "path": "plan.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the plan."
      },
      {
        "path": "plan.renewsAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the counts of the current month start again."
      },
      {
        "path": "plan.interval",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "How the plan is paid: by the `month` or by the `year`. `null` when nobody pays for it.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "plan.paidUntil",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Until when the plan is paid for, or `null`."
      },
      {
        "path": "plan.endsAt",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "When the plan ends, once it is cancelled. `null` while it renews by itself."
      },
      {
        "path": "plan.next",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The plan the workspace moves to when the paid period ends, after somebody chose a smaller one. `null` when no move is planned."
      },
      {
        "path": "plan.next.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the plan it moves to."
      },
      {
        "path": "plan.next.name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of that plan."
      },
      {
        "path": "plan.next.interval",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "How that plan is paid: by the `month` or by the `year`.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "plan.next.startsAt",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "When that plan starts."
      },
      {
        "path": "plan.onHold",
        "depth": 1,
        "type": "object | null",
        "required": true,
        "description": "The paid plan that is on hold, because a payment did not go through or the subscription is paused. It comes back once that is settled. `null` when nothing is on hold."
      },
      {
        "path": "plan.onHold.id",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The id of the plan on hold."
      },
      {
        "path": "plan.onHold.name",
        "depth": 2,
        "type": "string",
        "required": true,
        "description": "The name of that plan."
      },
      {
        "path": "plan.owes",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether an invoice for emails past the limit is unpaid. Until it is paid, sending stops at the limit and no plan can be bought."
      },
      {
        "path": "plan.extraEmailCents",
        "depth": 1,
        "type": "number | null",
        "required": true,
        "description": "What every 1,000 emails past the limit cost now, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it. Where a ceiling is set, `extra.limit` says how many such emails a month may have."
      },
      {
        "path": "plan.stopsAtLimit",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether sending stops when the emails of the month are used up. When it does not, `extraEmailCents` says what the emails past the limit cost, and sending still stops once the month has as many of them as `extra.limit` allows, where a ceiling is set."
      },
      {
        "path": "limits",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Every limit of the plan, with how much of it is used."
      },
      {
        "path": "limits[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Which limit this is, such as `domains` or `members`."
      },
      {
        "path": "limits[].used",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much of it is used: emails and requests this month, everything else as it stands now."
      },
      {
        "path": "limits[].limit",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much the plan allows."
      },
      {
        "path": "usage",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "Everything that is counted, whether the plan limits it or not."
      },
      {
        "path": "usage[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What is counted, such as `transactional` or `contacts`."
      },
      {
        "path": "usage[].used",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "How much of it is used: emails and requests this month, everything else as it stands now."
      },
      {
        "path": "extra",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What this month has used beyond the plan. Zero on a plan that stops at its limits."
      },
      {
        "path": "extra.emails",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails went past the limits of the plan this month."
      },
      {
        "path": "extra.cents",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "What they cost so far, in cents of a US dollar."
      },
      {
        "path": "extra.limit",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The most emails past the limits of the plan that a calendar month may have, both kinds together, as a person set it under Billing in the dashboard. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` means that no ceiling is set. It holds while the workspace pays for a plan, and is kept when a plan ends."
      },
      {
        "path": "viewer",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "Who is asking."
      },
      {
        "path": "viewer.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person, or of the API key."
      },
      {
        "path": "viewer.email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person. Empty for an API key."
      },
      {
        "path": "viewer.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of their picture, or `null`."
      },
      {
        "path": "viewer.kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "How the request was signed: `session` for a signed-in person, `key` for an API key.",
        "values": [
          "session",
          "key",
          "demo"
        ]
      },
      {
        "path": "viewer.role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "Their role in the workspace, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "storage",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where the data is kept: `d1` for the database, `memory` when nothing outlives a restart.",
        "values": [
          "memory",
          "d1"
        ]
      },
      {
        "path": "services",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What the API is connected to, and whether each part works."
      },
      {
        "path": "services[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The part: `api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` or `images`, the storage that keeps copies of your images.",
        "values": [
          "api",
          "sending",
          "receiving",
          "webhooks",
          "payments",
          "assistant",
          "images"
        ]
      },
      {
        "path": "services[].state",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "`ok` when it works, `off` when it is not connected, `degraded` or `down` when it fails.",
        "values": [
          "ok",
          "off",
          "degraded",
          "down"
        ]
      },
      {
        "path": "unsubscribePage",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "How the unsubscribe page of the workspace looks."
      },
      {
        "path": "unsubscribePage.title",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The heading of the page a reader sees once they are unsubscribed.",
        "note": "Up to 120 characters."
      },
      {
        "path": "unsubscribePage.message",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sentence under the heading. Empty for none.",
        "note": "Up to 500 characters."
      },
      {
        "path": "unsubscribePage.button",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The words on the button that subscribes the reader again, under the heading. Empty for no button.",
        "note": "Up to 60 characters."
      },
      {
        "path": "unsubscribePage.accent",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The colour of the buttons and of the reason a reader picks, as a hex colour such as `#111111`."
      },
      {
        "path": "unsubscribePage.askReason",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the page asks why the reader unsubscribed. Their answer is kept on the contact as `unsubscribeReason`."
      },
      {
        "path": "unsubscribePage.showLogo",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether every page behind the link shows the picture and the name of the workspace at the top."
      },
      {
        "path": "billingEmail",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "Where invoices and billing notices are sent."
      },
      {
        "path": "replyTo",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address replies go to when a message names none and its template has none. Empty for none."
      },
      {
        "path": "hostImages",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Always `true`: a copy is kept of every image and font of your templates and broadcasts, and outgoing mail links only the copy. Copies are made while the `images` service is `ok`."
      },
      {
        "path": "createdAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the workspace was made."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WORKSPACE_CREATE,
    "call": "create",
    "scope": "account:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "workspace",
    "input": [
      {
        "path": "name",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the new workspace.",
        "note": "Up to 120 characters."
      },
      {
        "path": "image",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "A picture for the new workspace: the content of a square WebP file in base64, at most 256 by 256 pixels and 64 KB. Leave it out for none.",
        "note": "Up to 87,384 characters."
      },
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The plan to buy for the new workspace: `starter`, `pro` or `max`. Needed once you have your free workspace, since one person has one. While you have none, or on a server a team hosts itself, the workspace is made at once and this is ignored.",
        "values": [
          "free",
          "starter",
          "pro",
          "max"
        ]
      },
      {
        "path": "interval",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Pay by the `month` or by the `year`. By the month when left out.",
        "values": [
          "month",
          "year"
        ]
      }
    ],
    "output": [
      {
        "path": "id",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The id the workspace has, or will have once it is paid for."
      },
      {
        "path": "workspace",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "The new workspace, as `account.get` lists it, or `null` while it waits for its payment and does not exist yet."
      },
      {
        "path": "workspace.id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the workspace."
      },
      {
        "path": "workspace.name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the workspace."
      },
      {
        "path": "workspace.image",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address of the picture of the workspace, or `null` when it has none."
      },
      {
        "path": "workspace.plan",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan."
      },
      {
        "path": "workspace.role",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The role of the person there, or `null` for an API key.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "workspace.current",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this is the workspace the request acts in."
      },
      {
        "path": "checkout",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The address of the checkout page where the new workspace is paid for, or `null` when it was made on the free plan. The workspace is made when the payment arrives, and not before."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WORKSPACE_CLOSE,
    "call": "close",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "workspace",
    "input": [
      {
        "path": "confirm",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The name of the workspace, exactly as it is written.",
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
  {
    ...DOCS_SAMPLE_WORKSPACE_INSPECT,
    "call": "inspect",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "workspace",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"workspace_security\"",
        "required": true,
        "description": "Always `workspace_security`."
      },
      {
        "path": "requireTwoFactor",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the workspace lets in only people who have two-factor authentication on. API keys are not people and keep working either way."
      },
      {
        "path": "viewer",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The person asking."
      },
      {
        "path": "viewer.owner",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the person asking owns the workspace, and so may change the rule."
      },
      {
        "path": "viewer.twoFactor",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the person asking has two-factor authentication on."
      },
      {
        "path": "members",
        "depth": 0,
        "type": "object[] | null",
        "required": true,
        "description": "Every member who has joined the workspace, with whether each has two-factor authentication on. `null` for someone who may not manage the workspace: an owner or an admin is given the list."
      },
      {
        "path": "members[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "members[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "members[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "members[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the member may do: `owner`, `admin`, `member` or `viewer`.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "members[].twoFactor",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this person has two-factor authentication on."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_WORKSPACE_EDIT,
    "call": "edit",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "workspace",
    "input": [
      {
        "path": "requireTwoFactor",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "`true` to let in only people who have two-factor authentication on, `false` to let everyone in again. With `true`, a member without it can open nothing in the workspace until they turn it on."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"workspace_security\"",
        "required": true,
        "description": "Always `workspace_security`."
      },
      {
        "path": "requireTwoFactor",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the workspace lets in only people who have two-factor authentication on. API keys are not people and keep working either way."
      },
      {
        "path": "viewer",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The person asking."
      },
      {
        "path": "viewer.owner",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the person asking owns the workspace, and so may change the rule."
      },
      {
        "path": "viewer.twoFactor",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the person asking has two-factor authentication on."
      },
      {
        "path": "members",
        "depth": 0,
        "type": "object[] | null",
        "required": true,
        "description": "Every member who has joined the workspace, with whether each has two-factor authentication on. `null` for someone who may not manage the workspace: an owner or an admin is given the list."
      },
      {
        "path": "members[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the member."
      },
      {
        "path": "members[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the person."
      },
      {
        "path": "members[].email",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address of the person."
      },
      {
        "path": "members[].role",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the member may do: `owner`, `admin`, `member` or `viewer`.",
        "values": [
          "owner",
          "admin",
          "member",
          "viewer"
        ]
      },
      {
        "path": "members[].twoFactor",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this person has two-factor authentication on."
      }
    ]
  },
]
