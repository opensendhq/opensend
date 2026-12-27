import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_METRICS_GET: DashboardDocsSample = {
  "name": "metrics.get",
  "title": "Retrieve metrics",
  "description": "Volume, delivery and engagement for a period: totals, rates, one row a day and one row a domain. Test emails are not counted.",
  "verb": "GET",
  "path": "/v1/metrics",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/metrics?range=week\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.metrics.get({\n  range: 'week',\n})",
    "python": "opensend.metrics.get({\n    \"range\": \"week\",\n})",
    "ruby": "opensend.metrics.get(range: \"week\")",
    "go": "result, err := client.Metrics.Get(ctx, &opensend.MetricsGetInput{\n\tRange: opensend.String(\"week\"),\n})",
    "php": "$opensend->metrics->get(['range' => 'week'])",
    "java": "opensend.metrics().get(Body.of(\"range\", \"week\"))",
    "dotnet": "await opensend.Metrics.GetAsync(new Body { [\"range\"] = \"week\" })",
    "rust": "let result = opensend.metrics().get(json!({\"range\": \"week\"}))?;",
    "cli": "opensend metrics get --range week",
    "mcp": "{\n  \"name\": \"metrics_get\",\n  \"arguments\": {\n    \"range\": \"week\"\n  }\n}",
    "response": "{\n  \"object\": \"metrics\",\n  \"from\": \"2026-11-21T00:00:00.000Z\",\n  \"to\": \"2026-11-27T09:30:00.000Z\",\n  \"totals\": {\n    \"sent\": 9913,\n    \"delivered\": 9787,\n    \"opened\": 4708,\n    \"clicked\": 1496,\n    \"bounced\": 126,\n    \"complained\": 7\n  },\n  \"rates\": {\n    \"delivered\": 0.9873,\n    \"opened\": 0.481,\n    \"clicked\": 0.1529,\n    \"bounced\": 0.0127,\n    \"complained\": 0.0007\n  },\n  \"days\": [\n    {\n      \"sent\": 1449,\n      \"delivered\": 1430,\n      \"opened\": 688,\n      \"clicked\": 219,\n      \"bounced\": 19,\n      \"complained\": 1,\n      \"day\": \"2026-11-21\"\n    },\n    {\n      \"sent\": 1335,\n      \"delivered\": 1318,\n      \"opened\": 634,\n      \"clicked\": 201,\n      \"bounced\": 17,\n      \"complained\": 1,\n      \"day\": \"2026-11-22\"\n    },\n    {\n      \"sent\": 1463,\n      \"delivered\": 1444,\n      \"opened\": 694,\n      \"clicked\": 221,\n      \"bounced\": 19,\n      \"complained\": 1,\n      \"day\": \"2026-11-23\"\n    },\n    {\n      \"sent\": 1391,\n      \"delivered\": 1374,\n      \"opened\": 661,\n      \"clicked\": 210,\n      \"bounced\": 17,\n      \"complained\": 1,\n      \"day\": \"2026-11-24\"\n    },\n    {\n      \"sent\": 1492,\n      \"delivered\": 1473,\n      \"opened\": 709,\n      \"clicked\": 225,\n      \"bounced\": 19,\n      \"complained\": 1,\n      \"day\": \"2026-11-25\"\n    },\n    {\n      \"sent\": 1363,\n      \"delivered\": 1346,\n      \"opened\": 648,\n      \"clicked\": 206,\n      \"bounced\": 17,\n      \"complained\": 1,\n      \"day\": \"2026-11-26\"\n    },\n    {\n      \"sent\": 1420,\n      \"delivered\": 1402,\n      \"opened\": 674,\n      \"clicked\": 214,\n      \"bounced\": 18,\n      \"complained\": 1,\n      \"day\": \"2026-11-27\"\n    }\n  ],\n  \"domains\": [\n    {\n      \"sent\": 7330,\n      \"delivered\": 7271,\n      \"opened\": 3708,\n      \"clicked\": 1236,\n      \"bounced\": 59,\n      \"complained\": 0,\n      \"domain\": \"mail.example.com\"\n    },\n    {\n      \"sent\": 2304,\n      \"delivered\": 2237,\n      \"opened\": 827,\n      \"clicked\": 201,\n      \"bounced\": 67,\n      \"complained\": 7,\n      \"domain\": \"news.example.com\"\n    },\n    {\n      \"sent\": 279,\n      \"delivered\": 279,\n      \"opened\": 173,\n      \"clicked\": 59,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"domain\": \"example.org\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_METRICS_INSPECT: DashboardDocsSample = {
  "name": "metrics.inspect",
  "title": "Retrieve platform statistics",
  "description": "What the sending platform measured for a period: how many emails it accepted and where each of their recipients stands, as totals and as a series, with the kinds of email, the senders and the suppression list. The metrics count the events of your emails as they reach the API, and these statistics are what the sending platform measured itself.",
  "verb": "GET",
  "path": "/v1/metrics/statistics",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/metrics/statistics?range=week&grain=day\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.metrics.inspect({\n  range: 'week',\n  grain: 'day',\n})",
    "python": "opensend.metrics.inspect({\n    \"range\": \"week\",\n    \"grain\": \"day\",\n})",
    "ruby": "opensend.metrics.inspect_(range: \"week\", grain: \"day\")",
    "go": "result, err := client.Metrics.Inspect(ctx, &opensend.MetricsInspectInput{\n\tRange: opensend.String(\"week\"),\n\tGrain: opensend.String(\"day\"),\n})",
    "php": "$opensend->metrics->inspect(['range' => 'week', 'grain' => 'day'])",
    "java": "opensend.metrics().inspect(Body.of(\"range\", \"week\", \"grain\", \"day\"))",
    "dotnet": "await opensend.Metrics.InspectAsync(new Body\n{\n    [\"range\"] = \"week\",\n    [\"grain\"] = \"day\",\n})",
    "rust": "let result = opensend.metrics().inspect(json!({\n    \"range\": \"week\",\n    \"grain\": \"day\",\n}))?;",
    "cli": "opensend metrics inspect --range week --grain day",
    "mcp": "{\n  \"name\": \"metrics_inspect\",\n  \"arguments\": {\n    \"range\": \"week\",\n    \"grain\": \"day\"\n  }\n}",
    "response": "{\n  \"object\": \"statistics\",\n  \"connected\": true,\n  \"from\": \"2026-11-21T00:00:00.000Z\",\n  \"to\": \"2026-11-28T00:00:00.000Z\",\n  \"grain\": \"day\",\n  \"timezone\": null,\n  \"totals\": {\n    \"sent\": 1,\n    \"recipients\": 1,\n    \"delivered\": 0,\n    \"bounced\": 0,\n    \"complained\": 0,\n    \"failed\": 0,\n    \"uncertain\": 0,\n    \"pending\": 1\n  },\n  \"series\": [\n    {\n      \"start\": \"2026-11-21T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-22T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-23T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-24T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-25T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-26T00:00:00.000Z\",\n      \"sent\": 0,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    },\n    {\n      \"start\": \"2026-11-27T00:00:00.000Z\",\n      \"sent\": 1,\n      \"delivered\": 0,\n      \"bounced\": 0,\n      \"complained\": 0,\n      \"failed\": 0\n    }\n  ],\n  \"kinds\": [\n    {\n      \"kind\": \"transactional\",\n      \"sent\": 1\n    }\n  ],\n  \"senders\": [\n    {\n      \"address\": \"hello@mail.example.com\",\n      \"sent\": 1\n    }\n  ],\n  \"suppressed\": [\n    {\n      \"reason\": \"bounce\",\n      \"addresses\": 1\n    },\n    {\n      \"reason\": \"complaint\",\n      \"addresses\": 1\n    }\n  ]\n}"
  }
}
