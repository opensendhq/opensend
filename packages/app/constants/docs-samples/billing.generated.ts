import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_BILLING_PLANS: DashboardDocsSample = {
  "name": "billing.plans",
  "title": "List plans",
  "description": "The plans, what each allows, what it costs by the month and by the year, and which one the workspace is on. `extraEmailCents` says whether sending stops at the limit or what 1,000 emails more cost.",
  "verb": "GET",
  "path": "/v1/billing/plans",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/billing/plans\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.billing.plans()",
    "python": "opensend.billing.plans()",
    "ruby": "opensend.billing.plans",
    "go": "result, err := client.Billing.Plans(ctx)",
    "php": "$opensend->billing->plans()",
    "java": "opensend.billing().plans()",
    "dotnet": "await opensend.Billing.PlansAsync()",
    "rust": "let result = opensend.billing().plans()?;",
    "cli": "opensend billing plans",
    "mcp": "{\n  \"name\": \"billing_plans\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"plan\",\n      \"id\": \"free\",\n      \"name\": \"Free\",\n      \"priceCents\": 0,\n      \"yearlyPriceCents\": 0,\n      \"extraEmailCents\": null,\n      \"limits\": {\n        \"transactional\": 100,\n        \"marketing\": 100,\n        \"received\": 100,\n        \"contacts\": 500,\n        \"domains\": 1,\n        \"members\": 1,\n        \"requests\": 100000,\n        \"storage\": 1073741824\n      },\n      \"current\": false,\n      \"sold\": false,\n      \"soldYearly\": false\n    },\n    {\n      \"object\": \"plan\",\n      \"id\": \"starter\",\n      \"name\": \"Starter\",\n      \"priceCents\": 2000,\n      \"yearlyPriceCents\": 18000,\n      \"extraEmailCents\": 100,\n      \"limits\": {\n        \"transactional\": 20000,\n        \"marketing\": 20000,\n        \"received\": 20000,\n        \"contacts\": 50000,\n        \"requests\": 1000000,\n        \"storage\": 10737418240\n      },\n      \"current\": false,\n      \"sold\": true,\n      \"soldYearly\": true\n    },\n    {\n      \"object\": \"plan\",\n      \"id\": \"pro\",\n      \"name\": \"Pro\",\n      \"priceCents\": 6000,\n      \"yearlyPriceCents\": 48000,\n      \"extraEmailCents\": 60,\n      \"limits\": {\n        \"transactional\": 100000,\n        \"marketing\": 100000,\n        \"received\": 100000,\n        \"contacts\": 200000,\n        \"requests\": 1000000,\n        \"storage\": 10737418240\n      },\n      \"current\": false,\n      \"sold\": true,\n      \"soldYearly\": true\n    },\n    {\n      \"object\": \"plan\",\n      \"id\": \"max\",\n      \"name\": \"Max\",\n      \"priceCents\": 20000,\n      \"yearlyPriceCents\": 144000,\n      \"extraEmailCents\": 40,\n      \"limits\": {\n        \"transactional\": 500000,\n        \"marketing\": 500000,\n        \"received\": 500000,\n        \"requests\": 10000000,\n        \"storage\": 107374182400\n      },\n      \"current\": false,\n      \"sold\": true,\n      \"soldYearly\": true\n    }\n  ],\n  \"connected\": true,\n  \"interval\": null\n}"
  }
}

export const DOCS_SAMPLE_BILLING_CHECKOUT: DashboardDocsSample = {
  "name": "billing.checkout",
  "title": "Start checkout",
  "description": "Answers with the address of a checkout page for a plan. The plan changes once it is paid. A workspace that pays already gets the address of its billing page instead, where a person confirms the move, so it never pays for two.",
  "verb": "POST",
  "path": "/v1/billing/checkout",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/billing/checkout\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"planId\": \"pro\"\n}'",
    "sdk": "await opensend.billing.checkout({\n  planId: 'pro',\n})",
    "python": "opensend.billing.checkout({\n    \"planId\": \"pro\",\n})",
    "ruby": "opensend.billing.checkout(planId: \"pro\")",
    "go": "result, err := client.Billing.Checkout(ctx, &opensend.BillingCheckoutInput{\n\tPlanID: \"pro\",\n})",
    "php": "$opensend->billing->checkout(['planId' => 'pro'])",
    "java": "opensend.billing().checkout(Body.of(\"planId\", \"pro\"))",
    "dotnet": "await opensend.Billing.CheckoutAsync(new Body { [\"planId\"] = \"pro\" })",
    "rust": "let result = opensend.billing().checkout(json!({\"planId\": \"pro\"}))?;",
    "cli": "opensend billing checkout --plan-id pro",
    "mcp": "{\n  \"name\": \"billing_checkout\",\n  \"arguments\": {\n    \"planId\": \"pro\"\n  }\n}",
    "response": "{\n  \"object\": \"checkout\",\n  \"url\": \"https://pay.example.com/checkout/pro\"\n}"
  }
}

export const DOCS_SAMPLE_BILLING_PORTAL: DashboardDocsSample = {
  "name": "billing.portal",
  "title": "Open billing portal",
  "description": "Answers with the address of the page to change the card and the name, address and tax ID on the invoices, read them and cancel the plan. The workspace must have opened a checkout before.",
  "verb": "POST",
  "path": "/v1/billing/portal",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/billing/portal\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.billing.portal()",
    "python": "opensend.billing.portal()",
    "ruby": "opensend.billing.portal",
    "go": "result, err := client.Billing.Portal(ctx)",
    "php": "$opensend->billing->portal()",
    "java": "opensend.billing().portal()",
    "dotnet": "await opensend.Billing.PortalAsync()",
    "rust": "let result = opensend.billing().portal()?;",
    "cli": "opensend billing portal",
    "mcp": "{\n  \"name\": \"billing_portal\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"checkout\",\n  \"url\": \"https://pay.example.com/portal\"\n}"
  }
}

export const DOCS_SAMPLE_BILLING_INVOICES: DashboardDocsSample = {
  "name": "billing.invoices",
  "title": "List invoices",
  "description": "What the workspace has been charged, newest first, up to 50 invoices. The list is empty when no payment provider is connected.",
  "verb": "GET",
  "path": "/v1/billing/invoices",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/billing/invoices\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.billing.invoices()",
    "python": "opensend.billing.invoices()",
    "ruby": "opensend.billing.invoices",
    "go": "result, err := client.Billing.Invoices(ctx)",
    "php": "$opensend->billing->invoices()",
    "java": "opensend.billing().invoices()",
    "dotnet": "await opensend.Billing.InvoicesAsync()",
    "rust": "let result = opensend.billing().invoices()?;",
    "cli": "opensend billing invoices",
    "mcp": "{\n  \"name\": \"billing_invoices\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"invoice\",\n      \"id\": \"in_01\",\n      \"number\": \"INV-0011\",\n      \"createdAt\": \"2026-11-01T00:00:00.000Z\",\n      \"amountCents\": 6000,\n      \"currency\": \"usd\",\n      \"paid\": true,\n      \"product\": \"Pro\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_BILLING_INSPECT: DashboardDocsSample = {
  "name": "billing.inspect",
  "title": "Preview plan change",
  "description": "What it costs to move the workspace to another plan or period, and when that starts. Nothing changes. A larger plan, and a year in place of months, starts at once. A smaller plan, and months in place of a year, start when the paid period ends. It answers a signed-in person only.",
  "verb": "GET",
  "path": "/v1/billing/change",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/billing/change?planId=max\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"plan_change\",\n  \"planId\": \"max\",\n  \"interval\": \"month\",\n  \"starts\": \"now\",\n  \"startsAt\": \"2026-11-27T09:30:00.000Z\",\n  \"dueCents\": 19531,\n  \"creditCents\": 0,\n  \"priceCents\": 20000,\n  \"extraEmailCents\": 40,\n  \"currency\": \"usd\"\n}"
  }
}

export const DOCS_SAMPLE_BILLING_EDIT: DashboardDocsSample = {
  "name": "billing.edit",
  "title": "Change plan",
  "description": "Moves a workspace that pays for a plan to another plan or period, or cancels the plan with `free`. What is due at once is charged to its card, so it answers a signed-in person only: neither a leaked key nor an assistant can spend. The plan of the workspace changes when the payment provider confirms it, a few seconds later.",
  "verb": "POST",
  "path": "/v1/billing/change",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/billing/change\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"planId\": \"max\"\n}'",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"plan_change\",\n  \"planId\": \"max\",\n  \"interval\": \"month\",\n  \"starts\": \"now\",\n  \"startsAt\": \"2026-11-27T09:30:00.000Z\",\n  \"dueCents\": 19531,\n  \"creditCents\": 0,\n  \"priceCents\": 20000,\n  \"extraEmailCents\": 40,\n  \"currency\": \"usd\"\n}"
  }
}
