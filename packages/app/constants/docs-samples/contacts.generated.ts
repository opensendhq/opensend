import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_CONTACTS_CREATE: DashboardDocsSample = {
  "name": "contacts.create",
  "title": "Add contact",
  "description": "Adds one person to the workspace, subscribed unless you say otherwise, and to the audiences you name. An address that is already a contact is refused: add that contact to an audience instead. A new address is refused with `contact_limit` once the workspace holds every contact its plan allows.",
  "verb": "POST",
  "path": "/v1/contacts",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/contacts\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"grace@example.com\",\n  \"firstName\": \"Grace\",\n  \"audienceIds\": [\n    \"aud_01\"\n  ]\n}'",
    "sdk": "await opensend.contacts.create({\n  email: 'grace@example.com',\n  firstName: 'Grace',\n  audienceIds: ['aud_01'],\n})",
    "python": "opensend.contacts.create({\n    \"email\": \"grace@example.com\",\n    \"firstName\": \"Grace\",\n    \"audienceIds\": [\"aud_01\"],\n})",
    "ruby": "opensend.contacts.create(\n  email: \"grace@example.com\",\n  firstName: \"Grace\",\n  audienceIds: [\"aud_01\"],\n)",
    "go": "result, err := client.Contacts.Create(ctx, &opensend.ContactsCreateInput{\n\tEmail:       \"grace@example.com\",\n\tFirstName:   opensend.String(\"Grace\"),\n\tAudienceIDs: []string{\"aud_01\"},\n})",
    "php": "$opensend->contacts->create([\n    'email' => 'grace@example.com',\n    'firstName' => 'Grace',\n    'audienceIds' => ['aud_01'],\n])",
    "java": "opensend.contacts().create(Body.of(\n    \"email\", \"grace@example.com\",\n    \"firstName\", \"Grace\",\n    \"audienceIds\", List.of(\"aud_01\")\n))",
    "dotnet": "await opensend.Contacts.CreateAsync(new Body\n{\n    [\"email\"] = \"grace@example.com\",\n    [\"firstName\"] = \"Grace\",\n    [\"audienceIds\"] = new[] { \"aud_01\" },\n})",
    "rust": "let result = opensend.contacts().create(json!({\n    \"email\": \"grace@example.com\",\n    \"firstName\": \"Grace\",\n    \"audienceIds\": [\"aud_01\"],\n}))?;",
    "cli": "opensend contacts create \\\n  --email grace@example.com \\\n  --first-name Grace \\\n  --audience-ids aud_01",
    "mcp": "{\n  \"name\": \"contacts_create\",\n  \"arguments\": {\n    \"email\": \"grace@example.com\",\n    \"firstName\": \"Grace\",\n    \"audienceIds\": [\n      \"aud_01\"\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_6cc2709fe651d82aa13ff885\",\n  \"email\": \"grace@example.com\",\n  \"firstName\": \"Grace\",\n  \"lastName\": \"\",\n  \"status\": \"subscribed\",\n  \"unsubscribedAt\": null,\n  \"unsubscribeReason\": null,\n  \"properties\": {},\n  \"audienceIds\": [\n    \"aud_01\"\n  ],\n  \"topics\": {},\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACTS_LIST: DashboardDocsSample = {
  "name": "contacts.list",
  "title": "List contacts",
  "description": "The people of the workspace, or of one audience, newest first, by address, name and status.",
  "verb": "GET",
  "path": "/v1/contacts",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/contacts?audienceId=aud_01&status=unsubscribed\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contacts.list({\n  audienceId: 'aud_01',\n  status: 'unsubscribed',\n})",
    "python": "opensend.contacts.list({\n    \"audienceId\": \"aud_01\",\n    \"status\": \"unsubscribed\",\n})",
    "ruby": "opensend.contacts.list(audienceId: \"aud_01\", status: \"unsubscribed\")",
    "go": "result, err := client.Contacts.List(ctx, &opensend.ContactsListInput{\n\tAudienceID: opensend.String(\"aud_01\"),\n\tStatus:     opensend.String(\"unsubscribed\"),\n})",
    "php": "$opensend->contacts->list([\n    'audienceId' => 'aud_01',\n    'status' => 'unsubscribed',\n])",
    "java": "opensend.contacts().list(Body.of(\n    \"audienceId\", \"aud_01\",\n    \"status\", \"unsubscribed\"\n))",
    "dotnet": "await opensend.Contacts.ListAsync(new Body\n{\n    [\"audienceId\"] = \"aud_01\",\n    [\"status\"] = \"unsubscribed\",\n})",
    "rust": "let result = opensend.contacts().list(json!({\n    \"audienceId\": \"aud_01\",\n    \"status\": \"unsubscribed\",\n}))?;",
    "cli": "opensend contacts list --audience-id aud_01 --status unsubscribed",
    "mcp": "{\n  \"name\": \"contacts_list\",\n  \"arguments\": {\n    \"audienceId\": \"aud_01\",\n    \"status\": \"unsubscribed\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"contact\",\n      \"id\": \"con_0123594d7690360bf2986a91\",\n      \"email\": \"linus@example.com\",\n      \"firstName\": \"Linus\",\n      \"lastName\": \"Torvalds\",\n      \"status\": \"unsubscribed\",\n      \"unsubscribedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"unsubscribeReason\": null,\n      \"properties\": {},\n      \"audienceIds\": [\n        \"aud_01\"\n      ],\n      \"topics\": {},\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_CONTACTS_GET: DashboardDocsSample = {
  "name": "contacts.get",
  "title": "Retrieve contact",
  "description": "One person, by id or by address, with their properties, the audiences they are in and what they chose for each topic.",
  "verb": "GET",
  "path": "/v1/contacts/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/contacts/ada%40example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contacts.get('ada@example.com')",
    "python": "opensend.contacts.get(\"ada@example.com\")",
    "ruby": "opensend.contacts.get(\"ada@example.com\")",
    "go": "result, err := client.Contacts.Get(ctx, \"ada@example.com\")",
    "php": "$opensend->contacts->get('ada@example.com')",
    "java": "opensend.contacts().get(\"ada@example.com\")",
    "dotnet": "await opensend.Contacts.GetAsync(\"ada@example.com\")",
    "rust": "let result = opensend.contacts().get(\"ada@example.com\")?;",
    "cli": "opensend contacts get ada@example.com",
    "mcp": "{\n  \"name\": \"contacts_get\",\n  \"arguments\": {\n    \"id\": \"ada@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_486cf92a1e02a43d335e2ff1\",\n  \"email\": \"ada@example.com\",\n  \"firstName\": \"Ada\",\n  \"lastName\": \"Lovelace\",\n  \"status\": \"subscribed\",\n  \"unsubscribedAt\": null,\n  \"unsubscribeReason\": null,\n  \"properties\": {},\n  \"audienceIds\": [\n    \"aud_01\"\n  ],\n  \"topics\": {},\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACTS_UPDATE: DashboardDocsSample = {
  "name": "contacts.update",
  "title": "Update contact",
  "description": "Changes the name, the properties or the topic choices of a contact, or subscribes and unsubscribes them. It holds in every audience they are in.",
  "verb": "PATCH",
  "path": "/v1/contacts/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/contacts/ada%40example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"status\": \"unsubscribed\"\n}'",
    "sdk": "await opensend.contacts.update('ada@example.com', {\n  status: 'unsubscribed',\n})",
    "python": "opensend.contacts.update(\"ada@example.com\", {\n    \"status\": \"unsubscribed\",\n})",
    "ruby": "opensend.contacts.update(\"ada@example.com\", status: \"unsubscribed\")",
    "go": "result, err := client.Contacts.Update(ctx, \"ada@example.com\", &opensend.ContactsUpdateInput{\n\tStatus: opensend.String(\"unsubscribed\"),\n})",
    "php": "$opensend->contacts->update('ada@example.com', ['status' => 'unsubscribed'])",
    "java": "opensend.contacts().update(\"ada@example.com\", Body.of(\"status\", \"unsubscribed\"))",
    "dotnet": "await opensend.Contacts.UpdateAsync(\"ada@example.com\", new Body\n{\n    [\"status\"] = \"unsubscribed\",\n})",
    "rust": "let result = opensend.contacts().update(\"ada@example.com\", json!({\n    \"status\": \"unsubscribed\",\n}))?;",
    "cli": "opensend contacts update ada@example.com --status unsubscribed",
    "mcp": "{\n  \"name\": \"contacts_update\",\n  \"arguments\": {\n    \"id\": \"ada@example.com\",\n    \"status\": \"unsubscribed\"\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_486cf92a1e02a43d335e2ff1\",\n  \"email\": \"ada@example.com\",\n  \"firstName\": \"Ada\",\n  \"lastName\": \"Lovelace\",\n  \"status\": \"unsubscribed\",\n  \"unsubscribedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"unsubscribeReason\": null,\n  \"properties\": {},\n  \"audienceIds\": [\n    \"aud_01\"\n  ],\n  \"topics\": {},\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACTS_REMOVE: DashboardDocsSample = {
  "name": "contacts.remove",
  "title": "Delete contact",
  "description": "Removes a person from the workspace and from every audience, for good.",
  "verb": "DELETE",
  "path": "/v1/contacts/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/contacts/linus%40example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contacts.remove('linus@example.com')",
    "python": "opensend.contacts.remove(\"linus@example.com\")",
    "ruby": "opensend.contacts.remove(\"linus@example.com\")",
    "go": "result, err := client.Contacts.Remove(ctx, \"linus@example.com\")",
    "php": "$opensend->contacts->remove('linus@example.com')",
    "java": "opensend.contacts().remove(\"linus@example.com\")",
    "dotnet": "await opensend.Contacts.RemoveAsync(\"linus@example.com\")",
    "rust": "let result = opensend.contacts().remove(\"linus@example.com\")?;",
    "cli": "opensend contacts remove linus@example.com --yes",
    "mcp": "{\n  \"name\": \"contacts_remove\",\n  \"arguments\": {\n    \"id\": \"linus@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_0123594d7690360bf2986a91\",\n  \"deleted\": true\n}"
  }
}
