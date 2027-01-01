import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_INBOXES_CREATE: DashboardDocsSample = {
  "name": "inboxes.create",
  "title": "Create inbox",
  "description": "Gives one address of yours a shared inbox. From then on its mail is kept as threads, with labels, notes, drafts and a member who takes care of each. Mail that came before stays where it is.",
  "verb": "POST",
  "path": "/v1/inboxes",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/inboxes\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"address\": \"sales@mail.example.com\",\n  \"name\": \"Sales\",\n  \"fromName\": \"Acme Sales\"\n}'",
    "sdk": "await opensend.inboxes.create({\n  address: 'sales@mail.example.com',\n  name: 'Sales',\n  fromName: 'Acme Sales',\n})",
    "python": "opensend.inboxes.create({\n    \"address\": \"sales@mail.example.com\",\n    \"name\": \"Sales\",\n    \"fromName\": \"Acme Sales\",\n})",
    "ruby": "opensend.inboxes.create(\n  address: \"sales@mail.example.com\",\n  name: \"Sales\",\n  fromName: \"Acme Sales\",\n)",
    "go": "result, err := client.Inboxes.Create(ctx, &opensend.InboxesCreateInput{\n\tAddress:  \"sales@mail.example.com\",\n\tName:     opensend.String(\"Sales\"),\n\tFromName: opensend.String(\"Acme Sales\"),\n})",
    "php": "$opensend->inboxes->create([\n    'address' => 'sales@mail.example.com',\n    'name' => 'Sales',\n    'fromName' => 'Acme Sales',\n])",
    "java": "opensend.inboxes().create(Body.of(\n    \"address\", \"sales@mail.example.com\",\n    \"name\", \"Sales\",\n    \"fromName\", \"Acme Sales\"\n))",
    "dotnet": "await opensend.Inboxes.CreateAsync(new Body\n{\n    [\"address\"] = \"sales@mail.example.com\",\n    [\"name\"] = \"Sales\",\n    [\"fromName\"] = \"Acme Sales\",\n})",
    "rust": "let result = opensend.inboxes().create(json!({\n    \"address\": \"sales@mail.example.com\",\n    \"name\": \"Sales\",\n    \"fromName\": \"Acme Sales\",\n}))?;",
    "cli": "opensend inboxes create \\\n  --address sales@mail.example.com \\\n  --name Sales \\\n  --from-name 'Acme Sales'",
    "mcp": "{\n  \"name\": \"inboxes_create\",\n  \"arguments\": {\n    \"address\": \"sales@mail.example.com\",\n    \"name\": \"Sales\",\n    \"fromName\": \"Acme Sales\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox\",\n  \"id\": \"inb_02\",\n  \"address\": \"sales@mail.example.com\",\n  \"name\": \"Sales\",\n  \"fromName\": \"Acme Sales\",\n  \"unread\": 0,\n  \"lastReceivedAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"domainId\": \"dom_01\",\n  \"receiving\": true,\n  \"receivingAddress\": null,\n  \"blocked\": [],\n  \"drafts\": 0,\n  \"labels\": [],\n  \"agent\": {\n    \"instructions\": null,\n    \"tone\": null,\n    \"actions\": [],\n    \"pausedUntil\": null\n  }\n}"
  }
}

export const DOCS_SAMPLE_INBOXES_LIST: DashboardDocsSample = {
  "name": "inboxes.list",
  "title": "List inboxes",
  "description": "The inboxes of the workspace, newest first, with how many threads are unread in each.",
  "verb": "GET",
  "path": "/v1/inboxes",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inboxes\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inboxes.list()",
    "python": "opensend.inboxes.list()",
    "ruby": "opensend.inboxes.list",
    "go": "result, err := client.Inboxes.List(ctx, nil)",
    "php": "$opensend->inboxes->list()",
    "java": "opensend.inboxes().list()",
    "dotnet": "await opensend.Inboxes.ListAsync()",
    "rust": "let result = opensend.inboxes().list(None)?;",
    "cli": "opensend inboxes list",
    "mcp": "{\n  \"name\": \"inboxes_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"inbox\",\n      \"id\": \"inb_01\",\n      \"address\": \"support@mail.example.com\",\n      \"name\": \"Support\",\n      \"fromName\": \"Acme Support\",\n      \"unread\": 1,\n      \"lastReceivedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_INBOXES_GET: DashboardDocsSample = {
  "name": "inboxes.get",
  "title": "Retrieve inbox",
  "description": "One inbox with its labels and its agent.",
  "verb": "GET",
  "path": "/v1/inboxes/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inboxes/inb_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inboxes.get('inb_01')",
    "python": "opensend.inboxes.get(\"inb_01\")",
    "ruby": "opensend.inboxes.get(\"inb_01\")",
    "go": "result, err := client.Inboxes.Get(ctx, \"inb_01\")",
    "php": "$opensend->inboxes->get('inb_01')",
    "java": "opensend.inboxes().get(\"inb_01\")",
    "dotnet": "await opensend.Inboxes.GetAsync(\"inb_01\")",
    "rust": "let result = opensend.inboxes().get(\"inb_01\")?;",
    "cli": "opensend inboxes get inb_01",
    "mcp": "{\n  \"name\": \"inboxes_get\",\n  \"arguments\": {\n    \"id\": \"inb_01\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox\",\n  \"id\": \"inb_01\",\n  \"address\": \"support@mail.example.com\",\n  \"name\": \"Support\",\n  \"fromName\": \"Acme Support\",\n  \"unread\": 1,\n  \"lastReceivedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"domainId\": \"dom_01\",\n  \"receiving\": true,\n  \"receivingAddress\": null,\n  \"blocked\": [],\n  \"drafts\": 1,\n  \"labels\": [\n    {\n      \"object\": \"inbox_label\",\n      \"id\": \"lbl_01\",\n      \"name\": \"Billing\",\n      \"color\": \"#2563EB\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"agent\": {\n    \"instructions\": null,\n    \"tone\": null,\n    \"actions\": [],\n    \"pausedUntil\": null\n  }\n}"
  }
}

export const DOCS_SAMPLE_INBOXES_UPDATE: DashboardDocsSample = {
  "name": "inboxes.update",
  "title": "Update inbox",
  "description": "Changes the name, the sender name or the agent of an inbox, turns forwarding to it on or off, and blocks or lets in senders. The address stays: make another inbox for another address.",
  "verb": "PATCH",
  "path": "/v1/inboxes/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/inboxes/inb_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"fromName\": \"Acme Help\"\n}'",
    "sdk": "await opensend.inboxes.update('inb_01', {\n  fromName: 'Acme Help',\n})",
    "python": "opensend.inboxes.update(\"inb_01\", {\n    \"fromName\": \"Acme Help\",\n})",
    "ruby": "opensend.inboxes.update(\"inb_01\", fromName: \"Acme Help\")",
    "go": "result, err := client.Inboxes.Update(ctx, \"inb_01\", &opensend.InboxesUpdateInput{\n\tFromName: opensend.NewNullable(\"Acme Help\"),\n})",
    "php": "$opensend->inboxes->update('inb_01', ['fromName' => 'Acme Help'])",
    "java": "opensend.inboxes().update(\"inb_01\", Body.of(\"fromName\", \"Acme Help\"))",
    "dotnet": "await opensend.Inboxes.UpdateAsync(\"inb_01\", new Body\n{\n    [\"fromName\"] = \"Acme Help\",\n})",
    "rust": "let result = opensend.inboxes().update(\"inb_01\", json!({\n    \"fromName\": \"Acme Help\",\n}))?;",
    "cli": "opensend inboxes update inb_01 --from-name 'Acme Help'",
    "mcp": "{\n  \"name\": \"inboxes_update\",\n  \"arguments\": {\n    \"id\": \"inb_01\",\n    \"fromName\": \"Acme Help\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox\",\n  \"id\": \"inb_01\",\n  \"address\": \"support@mail.example.com\",\n  \"name\": \"Support\",\n  \"fromName\": \"Acme Help\",\n  \"unread\": 1,\n  \"lastReceivedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"domainId\": \"dom_01\",\n  \"receiving\": true,\n  \"receivingAddress\": null,\n  \"blocked\": [],\n  \"drafts\": 1,\n  \"labels\": [\n    {\n      \"object\": \"inbox_label\",\n      \"id\": \"lbl_01\",\n      \"name\": \"Billing\",\n      \"color\": \"#2563EB\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"agent\": {\n    \"instructions\": null,\n    \"tone\": null,\n    \"actions\": [],\n    \"pausedUntil\": null\n  }\n}"
  }
}

export const DOCS_SAMPLE_INBOXES_REMOVE: DashboardDocsSample = {
  "name": "inboxes.remove",
  "title": "Delete inbox",
  "description": "Deletes an inbox for good, with its threads, labels, notes and drafts and the files that were sent from it. Its emails stay, and new mail to the address still arrives, except on a subdomain of a server of one's own with Cloudflare Email.",
  "verb": "DELETE",
  "path": "/v1/inboxes/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/inboxes/inb_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inboxes.remove('inb_01')",
    "python": "opensend.inboxes.remove(\"inb_01\")",
    "ruby": "opensend.inboxes.remove(\"inb_01\")",
    "go": "result, err := client.Inboxes.Remove(ctx, \"inb_01\")",
    "php": "$opensend->inboxes->remove('inb_01')",
    "java": "opensend.inboxes().remove(\"inb_01\")",
    "dotnet": "await opensend.Inboxes.RemoveAsync(\"inb_01\")",
    "rust": "let result = opensend.inboxes().remove(\"inb_01\")?;",
    "cli": "opensend inboxes remove inb_01 --yes",
    "mcp": "{\n  \"name\": \"inboxes_remove\",\n  \"arguments\": {\n    \"id\": \"inb_01\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox\",\n  \"id\": \"inb_01\",\n  \"deleted\": true\n}"
  }
}
