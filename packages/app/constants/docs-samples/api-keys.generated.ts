import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_API_KEYS_CREATE: DashboardDocsSample = {
  "name": "apiKeys.create",
  "title": "Create API key",
  "description": "Creates an API key. The token is in this answer and is never shown again, so store it now. A key made with an expiring key expires with it. A key with sending access can be limited to one domain: it then sends from that domain only. With `mode: test` the key belongs to the sandbox: what it sends is simulated and reaches nobody.",
  "verb": "POST",
  "path": "/v1/api-keys",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/api-keys\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Marketing site\",\n  \"access\": \"sending\"\n}'",
    "sdk": "await opensend.apiKeys.create({\n  name: 'Marketing site',\n  access: 'sending',\n})",
    "python": "opensend.api_keys.create({\n    \"name\": \"Marketing site\",\n    \"access\": \"sending\",\n})",
    "ruby": "opensend.api_keys.create(name: \"Marketing site\", access: \"sending\")",
    "go": "result, err := client.APIKeys.Create(ctx, &opensend.APIKeysCreateInput{\n\tName:   \"Marketing site\",\n\tAccess: opensend.String(\"sending\"),\n})",
    "php": "$opensend->apiKeys->create(['name' => 'Marketing site', 'access' => 'sending'])",
    "java": "opensend.apiKeys().create(Body.of(\n    \"name\", \"Marketing site\",\n    \"access\", \"sending\"\n))",
    "dotnet": "await opensend.ApiKeys.CreateAsync(new Body\n{\n    [\"name\"] = \"Marketing site\",\n    [\"access\"] = \"sending\",\n})",
    "rust": "let result = opensend.api_keys().create(json!({\n    \"name\": \"Marketing site\",\n    \"access\": \"sending\",\n}))?;",
    "cli": "opensend api-keys create --name 'Marketing site' --access sending",
    "mcp": "{\n  \"name\": \"api_keys_create\",\n  \"arguments\": {\n    \"name\": \"Marketing site\",\n    \"access\": \"sending\"\n  }\n}",
    "response": "{\n  \"object\": \"api_key\",\n  \"id\": \"key_05\",\n  \"name\": \"Marketing site\",\n  \"access\": \"sending\",\n  \"mode\": \"live\",\n  \"preview\": \"os_...9b10\",\n  \"domainId\": null,\n  \"domain\": null,\n  \"lastUsedAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"token\": \"os_08d12dfda708a7ae4540215fe3779b10\"\n}"
  }
}

export const DOCS_SAMPLE_API_KEYS_ENROLL: DashboardDocsSample = {
  "name": "apiKeys.enroll",
  "title": "Enroll existing API key",
  "description": "Makes a key you already use at Resend work here, so a program that holds it only needs a new address. The key is checked with Resend, kept as a hash like any other key, and gets the access it has there unless you narrow it. A key is enrolled in one workspace at a time: enrolling it again, here or in another workspace, answers `key_enrolled`.",
  "verb": "POST",
  "path": "/v1/api-keys/enroll",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/api-keys/enroll\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Billing service\",\n  \"token\": \"re_full_access_sample_key\"\n}'",
    "sdk": "await opensend.apiKeys.enroll({\n  name: 'Billing service',\n  token: 're_full_access_sample_key',\n})",
    "python": "opensend.api_keys.enroll({\n    \"name\": \"Billing service\",\n    \"token\": \"re_full_access_sample_key\",\n})",
    "ruby": "opensend.api_keys.enroll(\n  name: \"Billing service\",\n  token: \"re_full_access_sample_key\",\n)",
    "go": "result, err := client.APIKeys.Enroll(ctx, &opensend.APIKeysEnrollInput{\n\tName:  \"Billing service\",\n\tToken: \"re_full_access_sample_key\",\n})",
    "php": "$opensend->apiKeys->enroll([\n    'name' => 'Billing service',\n    'token' => 're_full_access_sample_key',\n])",
    "java": "opensend.apiKeys().enroll(Body.of(\n    \"name\", \"Billing service\",\n    \"token\", \"re_full_access_sample_key\"\n))",
    "dotnet": "await opensend.ApiKeys.EnrollAsync(new Body\n{\n    [\"name\"] = \"Billing service\",\n    [\"token\"] = \"re_full_access_sample_key\",\n})",
    "rust": "let result = opensend.api_keys().enroll(json!({\n    \"name\": \"Billing service\",\n    \"token\": \"re_full_access_sample_key\",\n}))?;",
    "cli": "opensend api-keys enroll \\\n  --name 'Billing service' \\\n  --token re_full_access_sample_key",
    "mcp": "{\n  \"name\": \"api_keys_enroll\",\n  \"arguments\": {\n    \"name\": \"Billing service\",\n    \"token\": \"re_full_access_sample_key\"\n  }\n}",
    "response": "{\n  \"object\": \"api_key\",\n  \"id\": \"key_05\",\n  \"name\": \"Billing service\",\n  \"access\": \"full\",\n  \"mode\": \"live\",\n  \"preview\": \"re_..._key\",\n  \"domainId\": null,\n  \"domain\": null,\n  \"lastUsedAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_API_KEYS_LIST: DashboardDocsSample = {
  "name": "apiKeys.list",
  "title": "List API keys",
  "description": "The API keys of the workspace, with what each may do and when it was last used.",
  "verb": "GET",
  "path": "/v1/api-keys",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/api-keys?access=full\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.apiKeys.list({\n  access: 'full',\n})",
    "python": "opensend.api_keys.list({\n    \"access\": \"full\",\n})",
    "ruby": "opensend.api_keys.list(access: \"full\")",
    "go": "result, err := client.APIKeys.List(ctx, &opensend.APIKeysListInput{\n\tAccess: opensend.String(\"full\"),\n})",
    "php": "$opensend->apiKeys->list(['access' => 'full'])",
    "java": "opensend.apiKeys().list(Body.of(\"access\", \"full\"))",
    "dotnet": "await opensend.ApiKeys.ListAsync(new Body { [\"access\"] = \"full\" })",
    "rust": "let result = opensend.api_keys().list(json!({\"access\": \"full\"}))?;",
    "cli": "opensend api-keys list --access full",
    "mcp": "{\n  \"name\": \"api_keys_list\",\n  \"arguments\": {\n    \"access\": \"full\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"api_key\",\n      \"id\": \"key_04\",\n      \"name\": \"Backend\",\n      \"access\": \"full\",\n      \"mode\": \"live\",\n      \"preview\": \"os_...cd88\",\n      \"domainId\": null,\n      \"domain\": null,\n      \"lastUsedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"api_key\",\n      \"id\": \"key_01\",\n      \"name\": \"Production server\",\n      \"access\": \"full\",\n      \"mode\": \"live\",\n      \"preview\": \"os_...45a1\",\n      \"domainId\": null,\n      \"domain\": null,\n      \"lastUsedAt\": \"2026-11-27T09:28:00.000Z\",\n      \"createdAt\": \"2026-11-13T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 2,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_API_KEYS_REMOVE: DashboardDocsSample = {
  "name": "apiKeys.remove",
  "title": "Revoke API key",
  "description": "Revokes an API key at once. Requests that use it are refused from then on.",
  "verb": "DELETE",
  "path": "/v1/api-keys/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/api-keys/key_03\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.apiKeys.remove('key_03')",
    "python": "opensend.api_keys.remove(\"key_03\")",
    "ruby": "opensend.api_keys.remove(\"key_03\")",
    "go": "result, err := client.APIKeys.Remove(ctx, \"key_03\")",
    "php": "$opensend->apiKeys->remove('key_03')",
    "java": "opensend.apiKeys().remove(\"key_03\")",
    "dotnet": "await opensend.ApiKeys.RemoveAsync(\"key_03\")",
    "rust": "let result = opensend.api_keys().remove(\"key_03\")?;",
    "cli": "opensend api-keys remove key_03 --yes",
    "mcp": "{\n  \"name\": \"api_keys_remove\",\n  \"arguments\": {\n    \"id\": \"key_03\"\n  }\n}",
    "response": "{\n  \"object\": \"api_key\",\n  \"id\": \"key_03\",\n  \"deleted\": true\n}"
  }
}
