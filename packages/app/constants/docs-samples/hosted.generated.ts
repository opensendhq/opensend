import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_HOSTED_SAMPLE_WORKSPACE_GET: DashboardDocsSample = {
  "name": "workspace.get",
  "title": "Retrieve workspace",
  "description": "The workspace this credential acts for: its plan, every limit with what is used, and who is asking.",
  "verb": "GET",
  "path": "/v1/workspace",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/workspace\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.workspace.get()",
    "python": "opensend.workspace.get()",
    "ruby": "opensend.workspace.get",
    "go": "result, err := client.Workspace.Get(ctx)",
    "php": "$opensend->workspace->get()",
    "java": "opensend.workspace().get()",
    "dotnet": "await opensend.Workspace.GetAsync()",
    "rust": "let result = opensend.workspace().get()?;",
    "cli": "opensend workspace get",
    "mcp": "{\n  \"name\": \"workspace_get\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"workspace\",\n  \"id\": \"ws_demo\",\n  \"name\": \"Acme Mail\",\n  \"slug\": \"acme-mail\",\n  \"image\": null,\n  \"named\": true,\n  \"plan\": {\n    \"id\": \"self_hosted\",\n    \"name\": \"Self-hosted\",\n    \"renewsAt\": \"2026-12-01T00:00:00.000Z\",\n    \"interval\": null,\n    \"paidUntil\": null,\n    \"endsAt\": null,\n    \"next\": null,\n    \"onHold\": null,\n    \"owes\": false,\n    \"extraEmailCents\": null,\n    \"stopsAtLimit\": true\n  },\n  \"limits\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325,\n      \"limit\": 50000\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914,\n      \"limit\": 20000\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0,\n      \"limit\": 50000\n    }\n  ],\n  \"usage\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325\n    },\n    {\n      \"id\": \"marketing\",\n      \"used\": 8879\n    },\n    {\n      \"id\": \"received\",\n      \"used\": 3185\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914\n    },\n    {\n      \"id\": \"domains\",\n      \"used\": 3\n    },\n    {\n      \"id\": \"members\",\n      \"used\": 6\n    },\n    {\n      \"id\": \"requests\",\n      \"used\": 412900\n    },\n    {\n      \"id\": \"storage\",\n      \"used\": 9234221116\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0\n    }\n  ],\n  \"extra\": {\n    \"emails\": 0,\n    \"cents\": 0,\n    \"limit\": null\n  },\n  \"viewer\": {\n    \"name\": \"Backend\",\n    \"email\": \"\",\n    \"image\": null,\n    \"kind\": \"key\",\n    \"role\": null\n  },\n  \"storage\": \"memory\",\n  \"services\": [\n    {\n      \"id\": \"api\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"sending\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"receiving\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"webhooks\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"payments\",\n      \"state\": \"off\"\n    },\n    {\n      \"id\": \"assistant\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"images\",\n      \"state\": \"ok\"\n    }\n  ],\n  \"unsubscribePage\": {\n    \"title\": \"You are unsubscribed\",\n    \"message\": \"You will not get any more emails from this list. It can take a day to reach every sender.\",\n    \"button\": \"Subscribe again\",\n    \"accent\": \"#0a0a0b\",\n    \"askReason\": true,\n    \"showLogo\": true\n  },\n  \"billingEmail\": \"billing@example.com\",\n  \"replyTo\": \"\",\n  \"hostImages\": true,\n  \"createdAt\": \"2026-01-15T09:30:00.000Z\"\n}"
  }
}
