import {
  DOCS_SAMPLE_BILLING_PLANS,
  DOCS_SAMPLE_BILLING_CHECKOUT,
  DOCS_SAMPLE_BILLING_PORTAL,
  DOCS_SAMPLE_BILLING_INVOICES,
  DOCS_SAMPLE_BILLING_INSPECT,
  DOCS_SAMPLE_BILLING_EDIT,
  DOCS_SAMPLE_BILLING_UPDATE,
} from '@/constants/docs-samples/billing.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_BILLING: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_BILLING_PLANS,
    "call": "plans",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "billing_plans",
    "command": "opensend billing plans",
    "sdk": true,
    "signedIn": false,
    "namespace": "billing",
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
        "description": "Every plan, cheapest first."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"plan\"",
        "required": true,
        "description": "Always `plan`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the plan: `free`, `starter`, `pro` or `max`.",
        "values": [
          "free",
          "starter",
          "pro",
          "max"
        ]
      },
      {
        "path": "data[].name",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name of the plan."
      },
      {
        "path": "data[].priceCents",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "What it costs a month, in cents of a US dollar."
      },
      {
        "path": "data[].yearlyPriceCents",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "What a year costs when it is paid by the year, in cents of a US dollar."
      },
      {
        "path": "data[].extraEmailCents",
        "depth": 1,
        "type": "number | null",
        "required": true,
        "description": "What every 1,000 emails past the limit cost, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it."
      },
      {
        "path": "data[].limits",
        "depth": 1,
        "type": "Record<string, number>",
        "required": true,
        "description": "What the plan allows, by limit id: emails and requests in a month, the rest at any one time, with `storage` in bytes. An id the plan leaves out has no limit."
      },
      {
        "path": "data[].current",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether the workspace is on this plan now."
      },
      {
        "path": "data[].sold",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this installation sells the plan by the month, so a checkout can be opened."
      },
      {
        "path": "data[].soldYearly",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether this installation sells the plan by the year."
      },
      {
        "path": "connected",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether a payment provider is connected. Without one no plan can be bought."
      },
      {
        "path": "interval",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "How the current plan is paid: by the `month` or by the `year`. `null` when nobody pays for it.",
        "values": [
          "month",
          "year"
        ]
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_CHECKOUT,
    "call": "checkout",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "billing_checkout",
    "command": "opensend billing checkout",
    "sdk": true,
    "signedIn": false,
    "namespace": "billing",
    "input": [
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The plan to buy: `starter`, `pro` or `max`.",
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
        "path": "object",
        "depth": 0,
        "type": "\"checkout\"",
        "required": true,
        "description": "Always `checkout`."
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the page to send the person to: the checkout, or the billing page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_PORTAL,
    "call": "portal",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": "billing_portal",
    "command": "opensend billing portal",
    "sdk": true,
    "signedIn": false,
    "namespace": "billing",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"checkout\"",
        "required": true,
        "description": "Always `checkout`."
      },
      {
        "path": "url",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The address of the page to send the person to: the checkout, or the billing page."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_INVOICES,
    "call": "invoices",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "billing_invoices",
    "command": "opensend billing invoices",
    "sdk": true,
    "signedIn": false,
    "namespace": "billing",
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
        "description": "The invoices of the workspace, newest first."
      },
      {
        "path": "data[].object",
        "depth": 1,
        "type": "\"invoice\"",
        "required": true,
        "description": "Always `invoice`."
      },
      {
        "path": "data[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The id of the invoice."
      },
      {
        "path": "data[].number",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The number printed on the invoice."
      },
      {
        "path": "data[].createdAt",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When the invoice was issued."
      },
      {
        "path": "data[].amountCents",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "The amount, in cents."
      },
      {
        "path": "data[].currency",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The currency of the amount."
      },
      {
        "path": "data[].paid",
        "depth": 1,
        "type": "boolean",
        "required": true,
        "description": "Whether it has been paid."
      },
      {
        "path": "data[].product",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "What the invoice is for."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_INSPECT,
    "call": "inspect",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "billing",
    "input": [
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The plan to move to: `starter`, `pro` or `max`, or `free` to cancel the plan.",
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
        "path": "object",
        "depth": 0,
        "type": "\"plan_change\"",
        "required": true,
        "description": "Always `plan_change`."
      },
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The plan the workspace moves to.",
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
        "required": true,
        "description": "How that plan is paid: by the `month` or by the `year`.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "starts",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the change starts: `now`, at the `renewal` of the plan it has, or `kept` when the plan stays as it is and a cancellation or a move that was planned is called off.",
        "values": [
          "now",
          "renewal",
          "kept"
        ]
      },
      {
        "path": "startsAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The moment it starts."
      },
      {
        "path": "dueCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What is charged at once, in cents, before any tax the preview could not know: the new plan and the extra emails sent up to a few minutes ago, less what is left of the period that is paid for. Extra emails of the last minutes come with the next invoice, at the price of the new plan. Send it back with the change, so that nobody pays more than they were shown."
      },
      {
        "path": "creditCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What is left over, in cents. It is taken off the next invoices."
      },
      {
        "path": "priceCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What the plan costs for one such period from then on, in cents."
      },
      {
        "path": "extraEmailCents",
        "depth": 0,
        "type": "number | null",
        "required": true,
        "description": "What every 1,000 emails past the limit of that plan cost, in cents, or `null` when sending stops there."
      },
      {
        "path": "currency",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The currency of the amounts."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_EDIT,
    "call": "edit",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "billing",
    "input": [
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The plan to move to: `starter`, `pro` or `max`, or `free` to cancel the plan.",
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
      },
      {
        "path": "dueCents",
        "depth": 0,
        "type": "integer",
        "required": false,
        "description": "The `dueCents` of the answer that showed what the change costs. When it costs more by then, nothing is charged and nothing changes, and the answer is `amount_changed`. Somebody else who changes the plan in the same moment gets that answer too. A cent or two do not count, since what is left of a period is counted by the second. Left out, the change is made at what it costs."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"plan_change\"",
        "required": true,
        "description": "Always `plan_change`."
      },
      {
        "path": "planId",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The plan the workspace moves to.",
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
        "required": true,
        "description": "How that plan is paid: by the `month` or by the `year`.",
        "values": [
          "month",
          "year"
        ]
      },
      {
        "path": "starts",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "When the change starts: `now`, at the `renewal` of the plan it has, or `kept` when the plan stays as it is and a cancellation or a move that was planned is called off.",
        "values": [
          "now",
          "renewal",
          "kept"
        ]
      },
      {
        "path": "startsAt",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The moment it starts."
      },
      {
        "path": "dueCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What is charged at once, in cents, before any tax the preview could not know: the new plan and the extra emails sent up to a few minutes ago, less what is left of the period that is paid for. Extra emails of the last minutes come with the next invoice, at the price of the new plan. Send it back with the change, so that nobody pays more than they were shown."
      },
      {
        "path": "creditCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What is left over, in cents. It is taken off the next invoices."
      },
      {
        "path": "priceCents",
        "depth": 0,
        "type": "integer",
        "required": true,
        "description": "What the plan costs for one such period from then on, in cents."
      },
      {
        "path": "extraEmailCents",
        "depth": 0,
        "type": "number | null",
        "required": true,
        "description": "What every 1,000 emails past the limit of that plan cost, in cents, or `null` when sending stops there."
      },
      {
        "path": "currency",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The currency of the amounts."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_BILLING_UPDATE,
    "call": "update",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "billing",
    "input": [
      {
        "path": "extraLimit",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "The most emails past the limits of the plan that a calendar month may have, both kinds together. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` removes the ceiling.",
        "note": "From 0 to 1,000,000,000."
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
]
