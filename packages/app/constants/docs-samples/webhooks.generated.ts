import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_WEBHOOKS_CREATE: DashboardDocsSample = {
  "name": "webhooks.create",
  "title": "Add webhook",
  "description": "Adds an endpoint that is told about the events you pick. One event goes to at most 100 endpoints: the newest that asked for it. The signing secret is in this answer and is never shown again.",
  "verb": "POST",
  "path": "/v1/webhooks",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/webhooks\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"url\": \"https://example.com/hooks/mail\",\n  \"events\": [\n    \"email.delivered\",\n    \"email.bounced\"\n  ]\n}'",
    "sdk": "await opensend.webhooks.create({\n  url: 'https://example.com/hooks/mail',\n  events: ['email.delivered', 'email.bounced'],\n})",
    "python": "opensend.webhooks.create({\n    \"url\": \"https://example.com/hooks/mail\",\n    \"events\": [\"email.delivered\", \"email.bounced\"],\n})",
    "ruby": "opensend.webhooks.create(\n  url: \"https://example.com/hooks/mail\",\n  events: [\"email.delivered\", \"email.bounced\"],\n)",
    "go": "result, err := client.Webhooks.Create(ctx, &opensend.WebhooksCreateInput{\n\tURL:    \"https://example.com/hooks/mail\",\n\tEvents: []string{\"email.delivered\", \"email.bounced\"},\n})",
    "php": "$opensend->webhooks->create([\n    'url' => 'https://example.com/hooks/mail',\n    'events' => ['email.delivered', 'email.bounced'],\n])",
    "java": "opensend.webhooks().create(Body.of(\n    \"url\", \"https://example.com/hooks/mail\",\n    \"events\", List.of(\"email.delivered\", \"email.bounced\")\n))",
    "dotnet": "await opensend.Webhooks.CreateAsync(new Body\n{\n    [\"url\"] = \"https://example.com/hooks/mail\",\n    [\"events\"] = new[] { \"email.delivered\", \"email.bounced\" },\n})",
    "rust": "let result = opensend.webhooks().create(json!({\n    \"url\": \"https://example.com/hooks/mail\",\n    \"events\": [\"email.delivered\", \"email.bounced\"],\n}))?;",
    "cli": "opensend webhooks create \\\n  --url https://example.com/hooks/mail \\\n  --events email.delivered,email.bounced",
    "mcp": "{\n  \"name\": \"webhooks_create\",\n  \"arguments\": {\n    \"url\": \"https://example.com/hooks/mail\",\n    \"events\": [\n      \"email.delivered\",\n      \"email.bounced\"\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"webhook\",\n  \"id\": \"wh_02\",\n  \"url\": \"https://example.com/hooks/mail\",\n  \"events\": [\n    \"email.delivered\",\n    \"email.bounced\"\n  ],\n  \"status\": \"enabled\",\n  \"format\": \"native\",\n  \"lastDeliveryAt\": null,\n  \"lastStatus\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"secret\": \"whsec_08d12dfda708a7ae4540215fe3779b10\"\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_LIST: DashboardDocsSample = {
  "name": "webhooks.list",
  "title": "List webhooks",
  "description": "The endpoints of the workspace with the events each one receives.",
  "verb": "GET",
  "path": "/v1/webhooks",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/webhooks\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.webhooks.list()",
    "python": "opensend.webhooks.list()",
    "ruby": "opensend.webhooks.list",
    "go": "result, err := client.Webhooks.List(ctx, nil)",
    "php": "$opensend->webhooks->list()",
    "java": "opensend.webhooks().list()",
    "dotnet": "await opensend.Webhooks.ListAsync()",
    "rust": "let result = opensend.webhooks().list(None)?;",
    "cli": "opensend webhooks list",
    "mcp": "{\n  \"name\": \"webhooks_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"webhook\",\n      \"id\": \"wh_01\",\n      \"url\": \"https://example.com/webhooks/mail\",\n      \"events\": [\n        \"email.sent\",\n        \"email.delivered\",\n        \"email.delayed\",\n        \"email.bounced\",\n        \"email.opened\",\n        \"email.clicked\",\n        \"email.complained\",\n        \"email.failed\",\n        \"email.received\",\n        \"email.scheduled\",\n        \"email.canceled\",\n        \"automation.entered\",\n        \"automation.finished\",\n        \"automation.step\",\n        \"contact.created\",\n        \"contact.updated\",\n        \"contact.deleted\",\n        \"contact.topics.updated\",\n        \"topic.created\",\n        \"topic.updated\",\n        \"topic.deleted\",\n        \"domain.created\",\n        \"domain.updated\",\n        \"domain.deleted\",\n        \"suppression.added\",\n        \"suppression.removed\",\n        \"inbox.created\",\n        \"inbox.updated\",\n        \"inbox.deleted\",\n        \"inbox.thread.created\",\n        \"inbox.thread.folder.updated\",\n        \"inbox.thread.labels.updated\",\n        \"inbox.thread.assigned\",\n        \"inbox.thread.unassigned\",\n        \"inbox.email.received\",\n        \"inbox.email.sent\",\n        \"inbox.draft.created\",\n        \"inbox.draft.updated\",\n        \"inbox.draft.deleted\",\n        \"inbox.draft.sent\"\n      ],\n      \"status\": \"enabled\",\n      \"format\": \"native\",\n      \"lastDeliveryAt\": \"2026-11-27T09:30:00.000Z\",\n      \"lastStatus\": 200,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_UPDATE: DashboardDocsSample = {
  "name": "webhooks.update",
  "title": "Update webhook",
  "description": "Changes the address, the events, the format or whether an endpoint is switched on. An automation whose webhook step names a switched-off endpoint is paused when a run reaches that step.",
  "verb": "PATCH",
  "path": "/v1/webhooks/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/webhooks/wh_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"status\": \"disabled\"\n}'",
    "sdk": "await opensend.webhooks.update('wh_01', {\n  status: 'disabled',\n})",
    "python": "opensend.webhooks.update(\"wh_01\", {\n    \"status\": \"disabled\",\n})",
    "ruby": "opensend.webhooks.update(\"wh_01\", status: \"disabled\")",
    "go": "result, err := client.Webhooks.Update(ctx, \"wh_01\", &opensend.WebhooksUpdateInput{\n\tStatus: opensend.String(\"disabled\"),\n})",
    "php": "$opensend->webhooks->update('wh_01', ['status' => 'disabled'])",
    "java": "opensend.webhooks().update(\"wh_01\", Body.of(\"status\", \"disabled\"))",
    "dotnet": "await opensend.Webhooks.UpdateAsync(\"wh_01\", new Body\n{\n    [\"status\"] = \"disabled\",\n})",
    "rust": "let result = opensend.webhooks().update(\"wh_01\", json!({\n    \"status\": \"disabled\",\n}))?;",
    "cli": "opensend webhooks update wh_01 --status disabled",
    "mcp": "{\n  \"name\": \"webhooks_update\",\n  \"arguments\": {\n    \"id\": \"wh_01\",\n    \"status\": \"disabled\"\n  }\n}",
    "response": "{\n  \"object\": \"webhook\",\n  \"id\": \"wh_01\",\n  \"url\": \"https://example.com/webhooks/mail\",\n  \"events\": [\n    \"email.sent\",\n    \"email.delivered\",\n    \"email.delayed\",\n    \"email.bounced\",\n    \"email.opened\",\n    \"email.clicked\",\n    \"email.complained\",\n    \"email.failed\",\n    \"email.received\",\n    \"email.scheduled\",\n    \"email.canceled\",\n    \"automation.entered\",\n    \"automation.finished\",\n    \"automation.step\",\n    \"contact.created\",\n    \"contact.updated\",\n    \"contact.deleted\",\n    \"contact.topics.updated\",\n    \"topic.created\",\n    \"topic.updated\",\n    \"topic.deleted\",\n    \"domain.created\",\n    \"domain.updated\",\n    \"domain.deleted\",\n    \"suppression.added\",\n    \"suppression.removed\",\n    \"inbox.created\",\n    \"inbox.updated\",\n    \"inbox.deleted\",\n    \"inbox.thread.created\",\n    \"inbox.thread.folder.updated\",\n    \"inbox.thread.labels.updated\",\n    \"inbox.thread.assigned\",\n    \"inbox.thread.unassigned\",\n    \"inbox.email.received\",\n    \"inbox.email.sent\",\n    \"inbox.draft.created\",\n    \"inbox.draft.updated\",\n    \"inbox.draft.deleted\",\n    \"inbox.draft.sent\"\n  ],\n  \"status\": \"disabled\",\n  \"format\": \"native\",\n  \"lastDeliveryAt\": \"2026-11-27T09:30:00.000Z\",\n  \"lastStatus\": 200,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_REMOVE: DashboardDocsSample = {
  "name": "webhooks.remove",
  "title": "Delete webhook",
  "description": "Deletes an endpoint. It is told about nothing from then on, and an automation whose webhook step names it is paused when a run reaches that step.",
  "verb": "DELETE",
  "path": "/v1/webhooks/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/webhooks/wh_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.webhooks.remove('wh_01')",
    "python": "opensend.webhooks.remove(\"wh_01\")",
    "ruby": "opensend.webhooks.remove(\"wh_01\")",
    "go": "result, err := client.Webhooks.Remove(ctx, \"wh_01\")",
    "php": "$opensend->webhooks->remove('wh_01')",
    "java": "opensend.webhooks().remove(\"wh_01\")",
    "dotnet": "await opensend.Webhooks.RemoveAsync(\"wh_01\")",
    "rust": "let result = opensend.webhooks().remove(\"wh_01\")?;",
    "cli": "opensend webhooks remove wh_01 --yes",
    "mcp": "{\n  \"name\": \"webhooks_remove\",\n  \"arguments\": {\n    \"id\": \"wh_01\"\n  }\n}",
    "response": "{\n  \"object\": \"webhook\",\n  \"id\": \"wh_01\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_TEST: DashboardDocsSample = {
  "name": "webhooks.test",
  "title": "Send test event",
  "description": "Posts one signed sample of the first event an endpoint asked for and answers with what the endpoint said. An email event gets only a short sample with the id, the sender, the recipients and the subject of an email, while any other event gets sample data shaped like the real event. A test that is not answered with 2xx is tried again later, like any delivery.",
  "verb": "POST",
  "path": "/v1/webhooks/{id}/test",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/webhooks/wh_01/test\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.webhooks.test('wh_01')",
    "python": "opensend.webhooks.test(\"wh_01\")",
    "ruby": "opensend.webhooks.test(\"wh_01\")",
    "go": "result, err := client.Webhooks.Test(ctx, \"wh_01\")",
    "php": "$opensend->webhooks->test('wh_01')",
    "java": "opensend.webhooks().test(\"wh_01\")",
    "dotnet": "await opensend.Webhooks.TestAsync(\"wh_01\")",
    "rust": "let result = opensend.webhooks().test(\"wh_01\")?;",
    "cli": "opensend webhooks test wh_01",
    "mcp": "{\n  \"name\": \"webhooks_test\",\n  \"arguments\": {\n    \"id\": \"wh_01\"\n  }\n}",
    "response": "{\n  \"object\": \"webhook_delivery\",\n  \"id\": \"evt_10:wh_01\",\n  \"webhookId\": \"wh_01\",\n  \"type\": \"email.sent\",\n  \"state\": \"delivered\",\n  \"status\": 200,\n  \"attempts\": 1,\n  \"error\": \"\",\n  \"nextAttemptAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_DELIVERIES: DashboardDocsSample = {
  "name": "webhooks.deliveries",
  "title": "List webhook deliveries",
  "description": "What was posted to an endpoint, newest first, with the answer and the tries.",
  "verb": "GET",
  "path": "/v1/webhooks/{id}/deliveries",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/webhooks/wh_01/deliveries\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.webhooks.deliveries('wh_01')",
    "python": "opensend.webhooks.deliveries(\"wh_01\")",
    "ruby": "opensend.webhooks.deliveries(\"wh_01\")",
    "go": "result, err := client.Webhooks.Deliveries(ctx, \"wh_01\", nil)",
    "php": "$opensend->webhooks->deliveries('wh_01')",
    "java": "opensend.webhooks().deliveries(\"wh_01\")",
    "dotnet": "await opensend.Webhooks.DeliveriesAsync(\"wh_01\")",
    "rust": "let result = opensend.webhooks().deliveries(\"wh_01\", None)?;",
    "cli": "opensend webhooks deliveries wh_01",
    "mcp": "{\n  \"name\": \"webhooks_deliveries\",\n  \"arguments\": {\n    \"id\": \"wh_01\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_09:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"inbox.draft.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_08:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"inbox.thread.assigned\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_in_01_inbox_email_received:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"inbox.email.received\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_07:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"email.received\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_in_01_inbox_thread_created:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"inbox.thread.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_06:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"inbox.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_05:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"email.scheduled\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_04:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"contact.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_03:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"contact.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_02:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"topic.created\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"webhook_delivery\",\n      \"id\": \"evt_01:wh_01\",\n      \"webhookId\": \"wh_01\",\n      \"type\": \"email.sent\",\n      \"state\": \"delivered\",\n      \"status\": 200,\n      \"attempts\": 1,\n      \"error\": \"\",\n      \"nextAttemptAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 11,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_WEBHOOKS_REDELIVER: DashboardDocsSample = {
  "name": "webhooks.redeliver",
  "title": "Redeliver webhook event",
  "description": "Posts one delivery to its endpoint again, now: the same event with the same id, under a new signature, so an endpoint that keeps the ids it has seen can tell a repeat from a new event. It counts as one more try. A try that is not answered with 2xx is tried again later while the delivery has tries left, and one with none left stays failed. Use it once an endpoint that failed is fixed.",
  "verb": "POST",
  "path": "/v1/webhooks/{id}/deliveries/{deliveryId}/redeliver",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/webhooks/wh_01/deliveries/evt_01%3Awh_01/redeliver\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.webhooks.redeliver('wh_01', {\n  deliveryId: 'evt_01:wh_01',\n})",
    "python": "opensend.webhooks.redeliver(\"wh_01\", {\n    \"deliveryId\": \"evt_01:wh_01\",\n})",
    "ruby": "opensend.webhooks.redeliver(\"wh_01\", deliveryId: \"evt_01:wh_01\")",
    "go": "result, err := client.Webhooks.Redeliver(ctx, \"wh_01\", &opensend.WebhooksRedeliverInput{\n\tDeliveryID: \"evt_01:wh_01\",\n})",
    "php": "$opensend->webhooks->redeliver('wh_01', ['deliveryId' => 'evt_01:wh_01'])",
    "java": "opensend.webhooks().redeliver(\"wh_01\", Body.of(\"deliveryId\", \"evt_01:wh_01\"))",
    "dotnet": "await opensend.Webhooks.RedeliverAsync(\"wh_01\", new Body\n{\n    [\"deliveryId\"] = \"evt_01:wh_01\",\n})",
    "rust": "let result = opensend.webhooks().redeliver(\"wh_01\", json!({\n    \"deliveryId\": \"evt_01:wh_01\",\n}))?;",
    "cli": "opensend webhooks redeliver wh_01 evt_01:wh_01",
    "mcp": "{\n  \"name\": \"webhooks_redeliver\",\n  \"arguments\": {\n    \"id\": \"wh_01\",\n    \"deliveryId\": \"evt_01:wh_01\"\n  }\n}",
    "response": "{\n  \"object\": \"webhook_delivery\",\n  \"id\": \"evt_01:wh_01\",\n  \"webhookId\": \"wh_01\",\n  \"type\": \"email.sent\",\n  \"state\": \"delivered\",\n  \"status\": 200,\n  \"attempts\": 2,\n  \"error\": \"\",\n  \"nextAttemptAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}
