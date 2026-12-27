import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_RUNS_LIST: DashboardDocsSample = {
  "name": "runs.list",
  "title": "List runs",
  "description": "The runs of one automation, newest first: one for each time a person went through it, by status and address.",
  "verb": "GET",
  "path": "/v1/automations/{automationId}/runs",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/automations/auto_welcome/runs?status=waiting\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.runs.list({\n  automationId: 'auto_welcome',\n  status: 'waiting',\n})",
    "python": "opensend.runs.list({\n    \"automationId\": \"auto_welcome\",\n    \"status\": \"waiting\",\n})",
    "ruby": "opensend.runs.list(automationId: \"auto_welcome\", status: \"waiting\")",
    "go": "result, err := client.Runs.List(ctx, &opensend.RunsListInput{\n\tAutomationID: \"auto_welcome\",\n\tStatus:       opensend.String(\"waiting\"),\n})",
    "php": "$opensend->runs->list(['automationId' => 'auto_welcome', 'status' => 'waiting'])",
    "java": "opensend.runs().list(Body.of(\n    \"automationId\", \"auto_welcome\",\n    \"status\", \"waiting\"\n))",
    "dotnet": "await opensend.Runs.ListAsync(new Body\n{\n    [\"automationId\"] = \"auto_welcome\",\n    [\"status\"] = \"waiting\",\n})",
    "rust": "let result = opensend.runs().list(json!({\n    \"automationId\": \"auto_welcome\",\n    \"status\": \"waiting\",\n}))?;",
    "cli": "opensend runs list auto_welcome --status waiting",
    "mcp": "{\n  \"name\": \"runs_list\",\n  \"arguments\": {\n    \"automationId\": \"auto_welcome\",\n    \"status\": \"waiting\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"automation_run\",\n      \"id\": \"run_02\",\n      \"automationId\": \"auto_welcome\",\n      \"version\": 1,\n      \"email\": \"alan@example.com\",\n      \"contactId\": null,\n      \"status\": \"waiting\",\n      \"stepId\": \"wait_open\",\n      \"source\": \"user.signed_up\",\n      \"test\": false,\n      \"reason\": null,\n      \"detail\": \"\",\n      \"wakeAt\": \"2026-11-28T09:30:00.000Z\",\n      \"startedAt\": \"2026-11-26T09:30:00.000Z\",\n      \"finishedAt\": null\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_RUNS_GET: DashboardDocsSample = {
  "name": "runs.get",
  "title": "Retrieve run",
  "description": "One run with the data that started it and what each step did.",
  "verb": "GET",
  "path": "/v1/automations/{automationId}/runs/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/automations/auto_welcome/runs/run_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.runs.get('run_01', {\n  automationId: 'auto_welcome',\n})",
    "python": "opensend.runs.get(\"run_01\", {\n    \"automationId\": \"auto_welcome\",\n})",
    "ruby": "opensend.runs.get(\"run_01\", automationId: \"auto_welcome\")",
    "go": "result, err := client.Runs.Get(ctx, \"run_01\", &opensend.RunsGetInput{\n\tAutomationID: \"auto_welcome\",\n})",
    "php": "$opensend->runs->get('run_01', ['automationId' => 'auto_welcome'])",
    "java": "opensend.runs().get(\"run_01\", Body.of(\"automationId\", \"auto_welcome\"))",
    "dotnet": "await opensend.Runs.GetAsync(\"run_01\", new Body\n{\n    [\"automationId\"] = \"auto_welcome\",\n})",
    "rust": "let result = opensend.runs().get(\"run_01\", json!({\n    \"automationId\": \"auto_welcome\",\n}))?;",
    "cli": "opensend runs get auto_welcome run_01",
    "mcp": "{\n  \"name\": \"runs_get\",\n  \"arguments\": {\n    \"automationId\": \"auto_welcome\",\n    \"id\": \"run_01\"\n  }\n}",
    "response": "{\n  \"object\": \"automation_run\",\n  \"id\": \"run_01\",\n  \"automationId\": \"auto_welcome\",\n  \"version\": 1,\n  \"email\": \"grace@example.com\",\n  \"contactId\": null,\n  \"status\": \"completed\",\n  \"stepId\": null,\n  \"source\": \"user.signed_up\",\n  \"test\": false,\n  \"reason\": null,\n  \"detail\": \"\",\n  \"wakeAt\": null,\n  \"startedAt\": \"2026-11-19T09:30:00.000Z\",\n  \"finishedAt\": \"2026-11-24T09:30:00.000Z\",\n  \"data\": {\n    \"first_name\": \"Grace\",\n    \"plan\": \"free\"\n  },\n  \"steps\": [\n    {\n      \"id\": \"welcome\",\n      \"kind\": \"send_email\",\n      \"name\": \"Welcome to Acme\",\n      \"outcome\": \"sent\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-19T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"wait_open\",\n      \"kind\": \"delay\",\n      \"name\": \"Delay\",\n      \"outcome\": \"waited\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-21T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"opened\",\n      \"kind\": \"condition\",\n      \"name\": \"Opened the welcome?\",\n      \"outcome\": \"yes\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-21T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"guide\",\n      \"kind\": \"send_email\",\n      \"name\": \"Getting started guide\",\n      \"outcome\": \"sent\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-21T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"wait_guide\",\n      \"kind\": \"delay\",\n      \"name\": \"Delay\",\n      \"outcome\": \"waited\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-24T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"invite\",\n      \"kind\": \"send_email\",\n      \"name\": \"Invite your team\",\n      \"outcome\": \"sent\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-24T09:30:00.000Z\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_RUNS_CANCEL: DashboardDocsSample = {
  "name": "runs.cancel",
  "title": "Cancel run",
  "description": "Takes one person out of an automation. Emails already sent are not recalled.",
  "verb": "POST",
  "path": "/v1/automations/{automationId}/runs/{id}/cancel",
  "effect": "destroy",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/automations/auto_welcome/runs/run_02/cancel\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.runs.cancel('run_02', {\n  automationId: 'auto_welcome',\n})",
    "python": "opensend.runs.cancel(\"run_02\", {\n    \"automationId\": \"auto_welcome\",\n})",
    "ruby": "opensend.runs.cancel(\"run_02\", automationId: \"auto_welcome\")",
    "go": "result, err := client.Runs.Cancel(ctx, \"run_02\", &opensend.RunsCancelInput{\n\tAutomationID: \"auto_welcome\",\n})",
    "php": "$opensend->runs->cancel('run_02', ['automationId' => 'auto_welcome'])",
    "java": "opensend.runs().cancel(\"run_02\", Body.of(\"automationId\", \"auto_welcome\"))",
    "dotnet": "await opensend.Runs.CancelAsync(\"run_02\", new Body\n{\n    [\"automationId\"] = \"auto_welcome\",\n})",
    "rust": "let result = opensend.runs().cancel(\"run_02\", json!({\n    \"automationId\": \"auto_welcome\",\n}))?;",
    "cli": "opensend runs cancel auto_welcome run_02 --yes",
    "mcp": "{\n  \"name\": \"runs_cancel\",\n  \"arguments\": {\n    \"automationId\": \"auto_welcome\",\n    \"id\": \"run_02\"\n  }\n}",
    "response": "{\n  \"object\": \"automation_run\",\n  \"id\": \"run_02\",\n  \"automationId\": \"auto_welcome\",\n  \"version\": 1,\n  \"email\": \"alan@example.com\",\n  \"contactId\": null,\n  \"status\": \"canceled\",\n  \"stepId\": null,\n  \"source\": \"user.signed_up\",\n  \"test\": false,\n  \"reason\": \"canceled\",\n  \"detail\": \"Cancelled by a person.\",\n  \"wakeAt\": null,\n  \"startedAt\": \"2026-11-26T09:30:00.000Z\",\n  \"finishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"first_name\": \"Alan\",\n    \"plan\": \"pro\"\n  },\n  \"steps\": [\n    {\n      \"id\": \"welcome\",\n      \"kind\": \"send_email\",\n      \"name\": \"Welcome to Acme\",\n      \"outcome\": \"sent\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-26T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"wait_open\",\n      \"kind\": \"delay\",\n      \"name\": \"Delay\",\n      \"outcome\": \"waiting\",\n      \"detail\": \"\",\n      \"emailId\": null,\n      \"at\": \"2026-11-26T09:30:00.000Z\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_RUNS_RETRY: DashboardDocsSample = {
  "name": "runs.retry",
  "title": "Retry run",
  "description": "Lets a run that failed go on from the step it failed at, on the version it entered with. An email it failed to send is really sent this time. It is refused for a test run, and for a run that did not fail at one of its steps.",
  "verb": "POST",
  "path": "/v1/automations/{automationId}/runs/{id}/retry",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/automations/auto_receipt/runs/run_03/retry\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.runs.retry('run_03', {\n  automationId: 'auto_receipt',\n})",
    "python": "opensend.runs.retry(\"run_03\", {\n    \"automationId\": \"auto_receipt\",\n})",
    "ruby": "opensend.runs.retry(\"run_03\", automationId: \"auto_receipt\")",
    "go": "result, err := client.Runs.Retry(ctx, \"run_03\", &opensend.RunsRetryInput{\n\tAutomationID: \"auto_receipt\",\n})",
    "php": "$opensend->runs->retry('run_03', ['automationId' => 'auto_receipt'])",
    "java": "opensend.runs().retry(\"run_03\", Body.of(\"automationId\", \"auto_receipt\"))",
    "dotnet": "await opensend.Runs.RetryAsync(\"run_03\", new Body\n{\n    [\"automationId\"] = \"auto_receipt\",\n})",
    "rust": "let result = opensend.runs().retry(\"run_03\", json!({\n    \"automationId\": \"auto_receipt\",\n}))?;",
    "cli": "opensend runs retry auto_receipt run_03",
    "mcp": "{\n  \"name\": \"runs_retry\",\n  \"arguments\": {\n    \"automationId\": \"auto_receipt\",\n    \"id\": \"run_03\"\n  }\n}",
    "response": "{\n  \"object\": \"automation_run\",\n  \"id\": \"run_03\",\n  \"automationId\": \"auto_receipt\",\n  \"version\": 1,\n  \"email\": \"katherine@example.com\",\n  \"contactId\": null,\n  \"status\": \"waiting\",\n  \"stepId\": \"wait_review\",\n  \"source\": \"order.paid\",\n  \"test\": false,\n  \"reason\": null,\n  \"detail\": \"\",\n  \"wakeAt\": \"2026-11-30T09:30:00.000Z\",\n  \"startedAt\": \"2026-11-27T04:30:00.000Z\",\n  \"finishedAt\": null,\n  \"data\": {\n    \"order_id\": \"1038\"\n  },\n  \"steps\": [\n    {\n      \"id\": \"receipt\",\n      \"kind\": \"send_email\",\n      \"name\": \"Receipt\",\n      \"outcome\": \"failed\",\n      \"detail\": \"No value for total. Send it in the data of the event, or set it on the step.\",\n      \"emailId\": null,\n      \"at\": \"2026-11-27T04:30:00.000Z\"\n    },\n    {\n      \"id\": \"receipt\",\n      \"kind\": \"send_email\",\n      \"name\": \"Receipt\",\n      \"outcome\": \"sent\",\n      \"detail\": \"\",\n      \"emailId\": \"em_ac40d2923bbce550\",\n      \"at\": \"2026-11-27T09:30:00.000Z\"\n    },\n    {\n      \"id\": \"wait_review\",\n      \"kind\": \"delay\",\n      \"name\": \"Delay\",\n      \"outcome\": \"waiting\",\n      \"detail\": \"Until 2026-11-30T09:30:00.000Z.\",\n      \"emailId\": null,\n      \"at\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ]\n}"
  }
}
