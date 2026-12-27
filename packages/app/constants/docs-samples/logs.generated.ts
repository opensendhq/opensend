import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_LOGS_LIST: DashboardDocsSample = {
  "name": "logs.list",
  "title": "List logs",
  "description": "Every request an API key has made, newest first, by method, outcome and time.",
  "verb": "GET",
  "path": "/v1/logs",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/logs?outcome=client_error\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.logs.list({\n  outcome: 'client_error',\n})",
    "python": "opensend.logs.list({\n    \"outcome\": \"client_error\",\n})",
    "ruby": "opensend.logs.list(outcome: \"client_error\")",
    "go": "result, err := client.Logs.List(ctx, &opensend.LogsListInput{\n\tOutcome: opensend.String(\"client_error\"),\n})",
    "php": "$opensend->logs->list(['outcome' => 'client_error'])",
    "java": "opensend.logs().list(Body.of(\"outcome\", \"client_error\"))",
    "dotnet": "await opensend.Logs.ListAsync(new Body { [\"outcome\"] = \"client_error\" })",
    "rust": "let result = opensend.logs().list(json!({\"outcome\": \"client_error\"}))?;",
    "cli": "opensend logs list --outcome client_error",
    "mcp": "{\n  \"name\": \"logs_list\",\n  \"arguments\": {\n    \"outcome\": \"client_error\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"log\",\n      \"id\": \"log_07\",\n      \"method\": \"POST\",\n      \"path\": \"/emails\",\n      \"status\": 422,\n      \"outcome\": \"client_error\",\n      \"durationMs\": 9,\n      \"keyId\": \"key_01\",\n      \"mode\": \"live\",\n      \"userAgent\": \"curl/8.7.1\",\n      \"requestId\": \"req_07\",\n      \"error\": {\n        \"type\": \"validation_error\",\n        \"code\": \"email_domain_missing\",\n        \"message\": \"The from address must be on a domain this workspace has added and verified.\"\n      },\n      \"resource\": null,\n      \"tool\": null,\n      \"createdAt\": \"2026-11-27T09:28:00.000Z\"\n    },\n    {\n      \"object\": \"log\",\n      \"id\": \"log_05\",\n      \"method\": \"POST\",\n      \"path\": \"/emails\",\n      \"status\": 422,\n      \"outcome\": \"client_error\",\n      \"durationMs\": 17,\n      \"keyId\": \"key_01\",\n      \"mode\": \"live\",\n      \"userAgent\": \"curl/8.7.1\",\n      \"requestId\": \"req_05\",\n      \"error\": {\n        \"type\": \"validation_error\",\n        \"code\": \"email_domain_missing\",\n        \"message\": \"The from address must be on a domain this workspace has added and verified.\"\n      },\n      \"resource\": null,\n      \"tool\": null,\n      \"createdAt\": \"2026-11-27T09:23:00.000Z\"\n    },\n    {\n      \"object\": \"log\",\n      \"id\": \"log_04\",\n      \"method\": \"DELETE\",\n      \"path\": \"/api-keys/key_09\",\n      \"status\": 404,\n      \"outcome\": \"client_error\",\n      \"durationMs\": 21,\n      \"keyId\": \"key_01\",\n      \"mode\": \"live\",\n      \"userAgent\": \"curl/8.7.1\",\n      \"requestId\": \"req_04\",\n      \"error\": {\n        \"type\": \"not_found_error\",\n        \"code\": \"not_found\",\n        \"message\": \"There is no api_key with the id key_09.\"\n      },\n      \"resource\": null,\n      \"tool\": null,\n      \"createdAt\": \"2026-11-27T09:21:00.000Z\"\n    }\n  ],\n  \"total\": 3,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_LOGS_GET: DashboardDocsSample = {
  "name": "logs.get",
  "title": "Retrieve log",
  "description": "One request: what was asked, what was answered and how long it took.",
  "verb": "GET",
  "path": "/v1/logs/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/logs/log_07\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.logs.get('log_07')",
    "python": "opensend.logs.get(\"log_07\")",
    "ruby": "opensend.logs.get(\"log_07\")",
    "go": "result, err := client.Logs.Get(ctx, \"log_07\")",
    "php": "$opensend->logs->get('log_07')",
    "java": "opensend.logs().get(\"log_07\")",
    "dotnet": "await opensend.Logs.GetAsync(\"log_07\")",
    "rust": "let result = opensend.logs().get(\"log_07\")?;",
    "cli": "opensend logs get log_07",
    "mcp": "{\n  \"name\": \"logs_get\",\n  \"arguments\": {\n    \"id\": \"log_07\"\n  }\n}",
    "response": "{\n  \"object\": \"log\",\n  \"id\": \"log_07\",\n  \"method\": \"POST\",\n  \"path\": \"/emails\",\n  \"status\": 422,\n  \"outcome\": \"client_error\",\n  \"durationMs\": 9,\n  \"keyId\": \"key_01\",\n  \"mode\": \"live\",\n  \"userAgent\": \"curl/8.7.1\",\n  \"requestId\": \"req_07\",\n  \"error\": {\n    \"type\": \"validation_error\",\n    \"code\": \"email_domain_missing\",\n    \"message\": \"The from address must be on a domain this workspace has added and verified.\"\n  },\n  \"resource\": null,\n  \"tool\": null,\n  \"createdAt\": \"2026-11-27T09:28:00.000Z\"\n}"
  }
}
