import {
  DOCS_SAMPLE_BILLING_PLANS,
  DOCS_SAMPLE_BILLING_CHECKOUT,
  DOCS_SAMPLE_BILLING_PORTAL,
  DOCS_SAMPLE_BILLING_INVOICES,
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
        "description": "Always `null`, and kept so that programs written before 2026-12-22 still work: sending stops at the limit of a plan, and nothing is charged past it."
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
]
