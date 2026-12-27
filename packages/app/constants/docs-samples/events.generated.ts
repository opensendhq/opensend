import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_EVENTS_SEND: DashboardDocsSample = {
  "name": "events.send",
  "title": "Send event",
  "description": "Tells the workspace that something happened to one person. Every active automation that listens for the event starts a run, runs that wait for it go on, and runs it is an exit for end. The answer says how many of each.",
  "verb": "POST",
  "path": "/v1/events/send",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/events/send\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"order.paid\",\n  \"email\": \"ada@example.com\",\n  \"data\": {\n    \"order_id\": \"1042\",\n    \"total\": 49\n  }\n}'",
    "sdk": "await opensend.events.send({\n  name: 'order.paid',\n  email: 'ada@example.com',\n  data: {\n    order_id: '1042',\n    total: 49,\n  },\n})",
    "python": "opensend.events.send({\n    \"name\": \"order.paid\",\n    \"email\": \"ada@example.com\",\n    \"data\": {\n        \"order_id\": \"1042\",\n        \"total\": 49,\n    },\n})",
    "ruby": "opensend.events.send(\n  name: \"order.paid\",\n  email: \"ada@example.com\",\n  data: {\n    order_id: \"1042\",\n    total: 49,\n  },\n)",
    "go": "result, err := client.Events.Send(ctx, &opensend.EventsSendInput{\n\tName:  \"order.paid\",\n\tEmail: opensend.String(\"ada@example.com\"),\n\tData: map[string]any{\n\t\t\"order_id\": \"1042\",\n\t\t\"total\":    49,\n\t},\n})",
    "php": "$opensend->events->send([\n    'name' => 'order.paid',\n    'email' => 'ada@example.com',\n    'data' => [\n        'order_id' => '1042',\n        'total' => 49,\n    ],\n])",
    "java": "opensend.events().send(Body.of(\n    \"name\", \"order.paid\",\n    \"email\", \"ada@example.com\",\n    \"data\", Body.of(\n        \"order_id\", \"1042\",\n        \"total\", 49\n    )\n))",
    "dotnet": "await opensend.Events.SendAsync(new Body\n{\n    [\"name\"] = \"order.paid\",\n    [\"email\"] = \"ada@example.com\",\n    [\"data\"] = new Body\n    {\n        [\"order_id\"] = \"1042\",\n        [\"total\"] = 49,\n    },\n})",
    "rust": "let result = opensend.events().send(json!({\n    \"name\": \"order.paid\",\n    \"email\": \"ada@example.com\",\n    \"data\": {\n        \"order_id\": \"1042\",\n        \"total\": 49,\n    },\n}))?;",
    "cli": "opensend events send \\\n  --name order.paid \\\n  --email ada@example.com \\\n  --data '{\"order_id\":\"1042\",\"total\":49}'",
    "mcp": "{\n  \"name\": \"events_send\",\n  \"arguments\": {\n    \"name\": \"order.paid\",\n    \"email\": \"ada@example.com\",\n    \"data\": {\n      \"order_id\": \"1042\",\n      \"total\": 49\n    }\n  }\n}",
    "response": "{\n  \"object\": \"event_receipt\",\n  \"id\": \"rcp_04\",\n  \"name\": \"order.paid\",\n  \"email\": \"ada@example.com\",\n  \"contactId\": null,\n  \"data\": {\n    \"order_id\": \"1042\",\n    \"total\": 49\n  },\n  \"started\": 1,\n  \"resumed\": 0,\n  \"exited\": 0,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_EVENTS_CREATE: DashboardDocsSample = {
  "name": "events.create",
  "title": "Define event",
  "description": "Defines an event before it is sent, with the types its data has to carry. An event that is sent without being defined defines itself, with no types, and `events.update` gives it types later. A name the workspace already has is refused.",
  "verb": "POST",
  "path": "/v1/events",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/events\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"trial.started\",\n  \"schema\": {\n    \"plan\": \"string\",\n    \"ends_at\": \"date\"\n  }\n}'",
    "sdk": "await opensend.events.create({\n  name: 'trial.started',\n  schema: {\n    plan: 'string',\n    ends_at: 'date',\n  },\n})",
    "python": "opensend.events.create({\n    \"name\": \"trial.started\",\n    \"schema\": {\n        \"plan\": \"string\",\n        \"ends_at\": \"date\",\n    },\n})",
    "ruby": "opensend.events.create(\n  name: \"trial.started\",\n  schema: {\n    plan: \"string\",\n    ends_at: \"date\",\n  },\n)",
    "go": "result, err := client.Events.Create(ctx, &opensend.EventsCreateInput{\n\tName: \"trial.started\",\n\tSchema: map[string]string{\n\t\t\"plan\":    \"string\",\n\t\t\"ends_at\": \"date\",\n\t},\n})",
    "php": "$opensend->events->create([\n    'name' => 'trial.started',\n    'schema' => [\n        'plan' => 'string',\n        'ends_at' => 'date',\n    ],\n])",
    "java": "opensend.events().create(Body.of(\n    \"name\", \"trial.started\",\n    \"schema\", Body.of(\n        \"plan\", \"string\",\n        \"ends_at\", \"date\"\n    )\n))",
    "dotnet": "await opensend.Events.CreateAsync(new Body\n{\n    [\"name\"] = \"trial.started\",\n    [\"schema\"] = new Body\n    {\n        [\"plan\"] = \"string\",\n        [\"ends_at\"] = \"date\",\n    },\n})",
    "rust": "let result = opensend.events().create(json!({\n    \"name\": \"trial.started\",\n    \"schema\": {\n        \"plan\": \"string\",\n        \"ends_at\": \"date\",\n    },\n}))?;",
    "cli": "opensend events create \\\n  --name trial.started \\\n  --schema '{\"plan\":\"string\",\"ends_at\":\"date\"}'",
    "mcp": "{\n  \"name\": \"events_create\",\n  \"arguments\": {\n    \"name\": \"trial.started\",\n    \"schema\": {\n      \"plan\": \"string\",\n      \"ends_at\": \"date\"\n    }\n  }\n}",
    "response": "{\n  \"object\": \"event\",\n  \"id\": \"evt_trial.started\",\n  \"name\": \"trial.started\",\n  \"schema\": {\n    \"plan\": \"string\",\n    \"ends_at\": \"date\"\n  },\n  \"received\": 0,\n  \"lastReceivedAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_EVENTS_LIST: DashboardDocsSample = {
  "name": "events.list",
  "title": "List events",
  "description": "The events the workspace knows, newest first, each with how often it was sent and when last.",
  "verb": "GET",
  "path": "/v1/events",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/events\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.events.list()",
    "python": "opensend.events.list()",
    "ruby": "opensend.events.list",
    "go": "result, err := client.Events.List(ctx, nil)",
    "php": "$opensend->events->list()",
    "java": "opensend.events().list()",
    "dotnet": "await opensend.Events.ListAsync()",
    "rust": "let result = opensend.events().list(None)?;",
    "cli": "opensend events list",
    "mcp": "{\n  \"name\": \"events_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"event\",\n      \"id\": \"evt_cart.abandoned\",\n      \"name\": \"cart.abandoned\",\n      \"schema\": null,\n      \"received\": 0,\n      \"lastReceivedAt\": null,\n      \"createdAt\": \"2026-11-15T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"event\",\n      \"id\": \"evt_customer.quiet\",\n      \"name\": \"customer.quiet\",\n      \"schema\": null,\n      \"received\": 1140,\n      \"lastReceivedAt\": \"2026-11-24T09:30:00.000Z\",\n      \"createdAt\": \"2026-10-18T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"event\",\n      \"id\": \"evt_order.paid\",\n      \"name\": \"order.paid\",\n      \"schema\": {\n        \"total\": \"number\"\n      },\n      \"received\": 5310,\n      \"lastReceivedAt\": \"2026-11-27T09:22:00.000Z\",\n      \"createdAt\": \"2026-09-08T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"event\",\n      \"id\": \"evt_user.signed_up\",\n      \"name\": \"user.signed_up\",\n      \"schema\": null,\n      \"received\": 2480,\n      \"lastReceivedAt\": \"2026-11-27T09:28:00.000Z\",\n      \"createdAt\": \"2026-08-29T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 4,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_EVENTS_GET: DashboardDocsSample = {
  "name": "events.get",
  "title": "Retrieve event",
  "description": "One event by its id or its name, with the latest times it was sent and what each one set off.",
  "verb": "GET",
  "path": "/v1/events/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/events/order.paid\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.events.get('order.paid')",
    "python": "opensend.events.get(\"order.paid\")",
    "ruby": "opensend.events.get(\"order.paid\")",
    "go": "result, err := client.Events.Get(ctx, \"order.paid\")",
    "php": "$opensend->events->get('order.paid')",
    "java": "opensend.events().get(\"order.paid\")",
    "dotnet": "await opensend.Events.GetAsync(\"order.paid\")",
    "rust": "let result = opensend.events().get(\"order.paid\")?;",
    "cli": "opensend events get order.paid",
    "mcp": "{\n  \"name\": \"events_get\",\n  \"arguments\": {\n    \"id\": \"order.paid\"\n  }\n}",
    "response": "{\n  \"object\": \"event\",\n  \"id\": \"evt_order.paid\",\n  \"name\": \"order.paid\",\n  \"schema\": {\n    \"total\": \"number\"\n  },\n  \"received\": 5310,\n  \"lastReceivedAt\": \"2026-11-27T09:22:00.000Z\",\n  \"createdAt\": \"2026-09-08T09:30:00.000Z\",\n  \"recent\": [\n    {\n      \"object\": \"event_receipt\",\n      \"id\": \"rcp_03\",\n      \"name\": \"order.paid\",\n      \"email\": \"katherine@example.com\",\n      \"contactId\": null,\n      \"data\": {\n        \"order_id\": \"1038\"\n      },\n      \"started\": 1,\n      \"resumed\": 0,\n      \"exited\": 0,\n      \"createdAt\": \"2026-11-27T04:30:00.000Z\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_EVENTS_UPDATE: DashboardDocsSample = {
  "name": "events.update",
  "title": "Update event",
  "description": "Changes the types the data of an event has to carry, or clears them.",
  "verb": "PATCH",
  "path": "/v1/events/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/events/order.paid\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"schema\": {\n    \"total\": \"number\"\n  }\n}'",
    "sdk": "await opensend.events.update('order.paid', {\n  schema: {\n    total: 'number',\n  },\n})",
    "python": "opensend.events.update(\"order.paid\", {\n    \"schema\": {\n        \"total\": \"number\",\n    },\n})",
    "ruby": "opensend.events.update(\n  \"order.paid\",\n  schema: {\n    total: \"number\",\n  },\n)",
    "go": "result, err := client.Events.Update(ctx, \"order.paid\", &opensend.EventsUpdateInput{\n\tSchema: map[string]string{\n\t\t\"total\": \"number\",\n\t},\n})",
    "php": "$opensend->events->update('order.paid', ['schema' => ['total' => 'number']])",
    "java": "opensend.events().update(\"order.paid\", Body.of(\n    \"schema\", Body.of(\n        \"total\", \"number\"\n    )\n))",
    "dotnet": "await opensend.Events.UpdateAsync(\"order.paid\", new Body\n{\n    [\"schema\"] = new Body\n    {\n        [\"total\"] = \"number\",\n    },\n})",
    "rust": "let result = opensend.events().update(\"order.paid\", json!({\n    \"schema\": {\n        \"total\": \"number\",\n    },\n}))?;",
    "cli": "opensend events update order.paid --schema '{\"total\":\"number\"}'",
    "mcp": "{\n  \"name\": \"events_update\",\n  \"arguments\": {\n    \"id\": \"order.paid\",\n    \"schema\": {\n      \"total\": \"number\"\n    }\n  }\n}",
    "response": "{\n  \"object\": \"event\",\n  \"id\": \"evt_order.paid\",\n  \"name\": \"order.paid\",\n  \"schema\": {\n    \"total\": \"number\"\n  },\n  \"received\": 5310,\n  \"lastReceivedAt\": \"2026-11-27T09:22:00.000Z\",\n  \"createdAt\": \"2026-09-08T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_EVENTS_REMOVE: DashboardDocsSample = {
  "name": "events.remove",
  "title": "Delete event",
  "description": "Forgets an event and its types. Automations that listen for its name keep listening, and sending it again defines it again, with `received` counted from 0. The times it was received are kept, and `events.get` shows them again once the event is back.",
  "verb": "DELETE",
  "path": "/v1/events/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/events/cart.abandoned\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.events.remove('cart.abandoned')",
    "python": "opensend.events.remove(\"cart.abandoned\")",
    "ruby": "opensend.events.remove(\"cart.abandoned\")",
    "go": "result, err := client.Events.Remove(ctx, \"cart.abandoned\")",
    "php": "$opensend->events->remove('cart.abandoned')",
    "java": "opensend.events().remove(\"cart.abandoned\")",
    "dotnet": "await opensend.Events.RemoveAsync(\"cart.abandoned\")",
    "rust": "let result = opensend.events().remove(\"cart.abandoned\")?;",
    "cli": "opensend events remove cart.abandoned --yes",
    "mcp": "{\n  \"name\": \"events_remove\",\n  \"arguments\": {\n    \"id\": \"cart.abandoned\"\n  }\n}",
    "response": "{\n  \"object\": \"event\",\n  \"id\": \"evt_cart.abandoned\",\n  \"deleted\": true\n}"
  }
}
