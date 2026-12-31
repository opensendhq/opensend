import {
  DOCS_SAMPLE_BILLING_PLANS,
  DOCS_SAMPLE_BILLING_CHECKOUT,
  DOCS_SAMPLE_BILLING_PORTAL,
  DOCS_SAMPLE_BILLING_INVOICES,
  DOCS_SAMPLE_BILLING_INSPECT,
  DOCS_SAMPLE_BILLING_EDIT,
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
]
