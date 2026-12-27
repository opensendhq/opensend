import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_SUPPRESSIONS_CREATE: DashboardDocsSample = {
  "name": "suppressions.create",
  "title": "Suppress an address",
  "description": "Adds an address to the suppression list, so nothing is sent to it any more.",
  "verb": "POST",
  "path": "/v1/suppressions",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/suppressions\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"ada@example.com\"\n}'",
    "sdk": "await opensend.suppressions.create({\n  email: 'ada@example.com',\n})",
    "python": "opensend.suppressions.create({\n    \"email\": \"ada@example.com\",\n})",
    "ruby": "opensend.suppressions.create(email: \"ada@example.com\")",
    "go": "result, err := client.Suppressions.Create(ctx, &opensend.SuppressionsCreateInput{\n\tEmail: \"ada@example.com\",\n})",
    "php": "$opensend->suppressions->create(['email' => 'ada@example.com'])",
    "java": "opensend.suppressions().create(Body.of(\"email\", \"ada@example.com\"))",
    "dotnet": "await opensend.Suppressions.CreateAsync(new Body\n{\n    [\"email\"] = \"ada@example.com\",\n})",
    "rust": "let result = opensend.suppressions().create(json!({\n    \"email\": \"ada@example.com\",\n}))?;",
    "cli": "opensend suppressions create --email ada@example.com",
    "mcp": "{\n  \"name\": \"suppressions_create\",\n  \"arguments\": {\n    \"email\": \"ada@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"suppression\",\n  \"id\": \"sup_7\",\n  \"email\": \"ada@example.com\",\n  \"reason\": \"manual\",\n  \"detail\": null,\n  \"removable\": true,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_SUPPRESSIONS_LIST: DashboardDocsSample = {
  "name": "suppressions.list",
  "title": "List suppressed addresses",
  "description": "The addresses the workspace does not send to: the ones that bounced, the ones that complained and the ones added by hand. Newest first, a page at a time: pass next as cursor for the following page.",
  "verb": "GET",
  "path": "/v1/suppressions",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/suppressions?reason=bounce&limit=20\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.suppressions.list({\n  reason: 'bounce',\n  limit: 20,\n})",
    "python": "opensend.suppressions.list({\n    \"reason\": \"bounce\",\n    \"limit\": 20,\n})",
    "ruby": "opensend.suppressions.list(reason: \"bounce\", limit: 20)",
    "go": "result, err := client.Suppressions.List(ctx, &opensend.SuppressionsListInput{\n\tReason: opensend.String(\"bounce\"),\n\tLimit:  opensend.Int(20),\n})",
    "php": "$opensend->suppressions->list(['reason' => 'bounce', 'limit' => 20])",
    "java": "opensend.suppressions().list(Body.of(\"reason\", \"bounce\", \"limit\", 20))",
    "dotnet": "await opensend.Suppressions.ListAsync(new Body\n{\n    [\"reason\"] = \"bounce\",\n    [\"limit\"] = 20,\n})",
    "rust": "let result = opensend.suppressions().list(json!({\n    \"reason\": \"bounce\",\n    \"limit\": 20,\n}))?;",
    "cli": "opensend suppressions list --reason bounce --limit 20",
    "mcp": "{\n  \"name\": \"suppressions_list\",\n  \"arguments\": {\n    \"reason\": \"bounce\",\n    \"limit\": 20\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"suppression\",\n      \"id\": \"sup_01\",\n      \"email\": \"old-address@example.net\",\n      \"reason\": \"bounce\",\n      \"detail\": \"550 5.1.1 The email account does not exist.\",\n      \"removable\": true,\n      \"createdAt\": \"2026-11-20T14:02:11.000Z\"\n    }\n  ],\n  \"hasMore\": false,\n  \"next\": null,\n  \"connected\": true\n}"
  }
}

export const DOCS_SAMPLE_SUPPRESSIONS_REMOVE: DashboardDocsSample = {
  "name": "suppressions.remove",
  "title": "Remove a suppressed address",
  "description": "Takes an address off the suppression list, so it can be sent to again. One whose `removable` is `false`, such as one that complained, is refused with `suppression_refused`.",
  "verb": "DELETE",
  "path": "/v1/suppressions/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/suppressions/sup_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.suppressions.remove('sup_01')",
    "python": "opensend.suppressions.remove(\"sup_01\")",
    "ruby": "opensend.suppressions.remove(\"sup_01\")",
    "go": "result, err := client.Suppressions.Remove(ctx, \"sup_01\")",
    "php": "$opensend->suppressions->remove('sup_01')",
    "java": "opensend.suppressions().remove(\"sup_01\")",
    "dotnet": "await opensend.Suppressions.RemoveAsync(\"sup_01\")",
    "rust": "let result = opensend.suppressions().remove(\"sup_01\")?;",
    "cli": "opensend suppressions remove sup_01 --yes",
    "mcp": "{\n  \"name\": \"suppressions_remove\",\n  \"arguments\": {\n    \"id\": \"sup_01\"\n  }\n}",
    "response": "{\n  \"object\": \"suppression\",\n  \"id\": \"sup_01\",\n  \"deleted\": true\n}"
  }
}
