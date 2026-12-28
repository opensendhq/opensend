import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_EMAILS_SEND: DashboardDocsSample = {
  "name": "emails.send",
  "title": "Send email",
  "description": "Sends one email to up to fifty addresses, from an address on a verified domain of the workspace. Each address counts as one email of the month, and an email that would pass the limit of the plan is refused with `email_limit`. It takes cc, bcc, a reply address, headers, tags, attachments, a published template with its variables and a time to send at. With a topic it only goes to the addresses that get that topic, and it is kept as `failed` and not sent when nobody it is for does. With a topic and a time to send at, the topic is checked again when that time comes, and the email goes out up to a minute after it. With an idempotency key (the field, or the Idempotency-Key header) a repeat within a day answers with the first email. Sent with a test key, or to test addresses only, the email belongs to the sandbox: its `mode` is `test`, it reaches nobody and what happens to it is simulated. With a live key, an email to test addresses and real ones together is refused with `sandbox_mixed`.",
  "verb": "POST",
  "path": "/v1/emails",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/emails\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": \"ada@example.com\",\n  \"subject\": \"Your receipt for November\",\n  \"html\": \"<p>Thanks for your order.</p>\"\n}'",
    "sdk": "await opensend.emails.send({\n  from: 'Acme <hello@mail.example.com>',\n  to: 'ada@example.com',\n  subject: 'Your receipt for November',\n  html: '<p>Thanks for your order.</p>',\n})",
    "python": "opensend.emails.send({\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your receipt for November\",\n    \"html\": \"<p>Thanks for your order.</p>\",\n})",
    "ruby": "opensend.emails.send(\n  from: \"Acme <hello@mail.example.com>\",\n  to: \"ada@example.com\",\n  subject: \"Your receipt for November\",\n  html: \"<p>Thanks for your order.</p>\",\n)",
    "go": "result, err := client.Emails.Send(ctx, &opensend.EmailsSendInput{\n\tFrom:    opensend.String(\"Acme <hello@mail.example.com>\"),\n\tTo:      \"ada@example.com\",\n\tSubject: opensend.String(\"Your receipt for November\"),\n\tHTML:    opensend.String(\"<p>Thanks for your order.</p>\"),\n})",
    "php": "$opensend->emails->send([\n    'from' => 'Acme <hello@mail.example.com>',\n    'to' => 'ada@example.com',\n    'subject' => 'Your receipt for November',\n    'html' => '<p>Thanks for your order.</p>',\n])",
    "java": "opensend.emails().send(Body.of(\n    \"from\", \"Acme <hello@mail.example.com>\",\n    \"to\", \"ada@example.com\",\n    \"subject\", \"Your receipt for November\",\n    \"html\", \"<p>Thanks for your order.</p>\"\n))",
    "dotnet": "await opensend.Emails.SendAsync(new Body\n{\n    [\"from\"] = \"Acme <hello@mail.example.com>\",\n    [\"to\"] = \"ada@example.com\",\n    [\"subject\"] = \"Your receipt for November\",\n    [\"html\"] = \"<p>Thanks for your order.</p>\",\n})",
    "rust": "let result = opensend.emails().send(json!({\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your receipt for November\",\n    \"html\": \"<p>Thanks for your order.</p>\",\n}))?;",
    "cli": "opensend emails send \\\n  --from 'Acme <hello@mail.example.com>' \\\n  --to ada@example.com \\\n  --subject 'Your receipt for November' \\\n  --html '<p>Thanks for your order.</p>'",
    "mcp": "{\n  \"name\": \"emails_send\",\n  \"arguments\": {\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your receipt for November\",\n    \"html\": \"<p>Thanks for your order.</p>\"\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_10\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"ada@example.com\"\n  ],\n  \"subject\": \"Your receipt for November\",\n  \"status\": \"queued\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"html\": \"<p>Thanks for your order.</p>\",\n  \"text\": null,\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"queued\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Accepted by the API and queued.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_EMAILS_BATCH: DashboardDocsSample = {
  "name": "emails.batch",
  "title": "Send emails in a batch",
  "description": "Sends up to a hundred emails in one request. Every email is checked first and one that is refused refuses the whole batch, unless `validation` is `permissive`: then the rest are sent and the refused one is listed with its reason. Either way, a malformed field in any email refuses the whole batch, and so does a batch that would pass the limit of the plan, with `email_limit`. After that each email is accepted or refused by itself, and the answer says which. An email on a topic that nobody it is for gets refuses nothing: it is kept as `failed`, and its entry says so with the code `topic_opted_out`.",
  "verb": "POST",
  "path": "/v1/emails/batch",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/emails/batch\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"emails\": [\n    {\n      \"from\": \"Acme <hello@mail.example.com>\",\n      \"to\": \"ada@example.com\",\n      \"subject\": \"Your receipt for November\",\n      \"html\": \"<p>Thanks for your order.</p>\"\n    }\n  ]\n}'",
    "sdk": "await opensend.emails.batch({\n  emails: [\n    {\n      from: 'Acme <hello@mail.example.com>',\n      to: 'ada@example.com',\n      subject: 'Your receipt for November',\n      html: '<p>Thanks for your order.</p>',\n    },\n  ],\n})",
    "python": "opensend.emails.batch({\n    \"emails\": [\n        {\n            \"from\": \"Acme <hello@mail.example.com>\",\n            \"to\": \"ada@example.com\",\n            \"subject\": \"Your receipt for November\",\n            \"html\": \"<p>Thanks for your order.</p>\",\n        },\n    ],\n})",
    "ruby": "opensend.emails.batch(\n  emails: [\n    {\n      from: \"Acme <hello@mail.example.com>\",\n      to: \"ada@example.com\",\n      subject: \"Your receipt for November\",\n      html: \"<p>Thanks for your order.</p>\",\n    },\n  ],\n)",
    "go": "result, err := client.Emails.Batch(ctx, &opensend.EmailsBatchInput{\n\tEmails: []opensend.EmailsBatchInputEmails{\n\t\t{\n\t\t\tFrom:    opensend.String(\"Acme <hello@mail.example.com>\"),\n\t\t\tTo:      \"ada@example.com\",\n\t\t\tSubject: opensend.String(\"Your receipt for November\"),\n\t\t\tHTML:    opensend.String(\"<p>Thanks for your order.</p>\"),\n\t\t},\n\t},\n})",
    "php": "$opensend->emails->batch([\n    'emails' => [\n        [\n            'from' => 'Acme <hello@mail.example.com>',\n            'to' => 'ada@example.com',\n            'subject' => 'Your receipt for November',\n            'html' => '<p>Thanks for your order.</p>',\n        ],\n    ],\n])",
    "java": "opensend.emails().batch(Body.of(\n    \"emails\", List.of(\n        Body.of(\n            \"from\", \"Acme <hello@mail.example.com>\",\n            \"to\", \"ada@example.com\",\n            \"subject\", \"Your receipt for November\",\n            \"html\", \"<p>Thanks for your order.</p>\"\n        )\n    )\n))",
    "dotnet": "await opensend.Emails.BatchAsync(new Body\n{\n    [\"emails\"] = new[]\n    {\n        new Body\n        {\n            [\"from\"] = \"Acme <hello@mail.example.com>\",\n            [\"to\"] = \"ada@example.com\",\n            [\"subject\"] = \"Your receipt for November\",\n            [\"html\"] = \"<p>Thanks for your order.</p>\",\n        },\n    },\n})",
    "rust": "let result = opensend.emails().batch(json!({\n    \"emails\": [\n        {\n            \"from\": \"Acme <hello@mail.example.com>\",\n            \"to\": \"ada@example.com\",\n            \"subject\": \"Your receipt for November\",\n            \"html\": \"<p>Thanks for your order.</p>\",\n        },\n    ],\n}))?;",
    "cli": "opensend emails batch \\\n  --emails '[{\"from\":\"Acme <hello@mail.example.com>\",\"to\":\"ada@example.com\",\"subject\":\"Your receipt for November\",\"html\":\"<p>Thanks for your order.</p>\"}]'",
    "mcp": "{\n  \"name\": \"emails_batch\",\n  \"arguments\": {\n    \"emails\": [\n      {\n        \"from\": \"Acme <hello@mail.example.com>\",\n        \"to\": \"ada@example.com\",\n        \"subject\": \"Your receipt for November\",\n        \"html\": \"<p>Thanks for your order.</p>\"\n      }\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"index\": 0,\n      \"id\": \"em_10\",\n      \"status\": \"queued\",\n      \"mode\": \"live\",\n      \"error\": null\n    }\n  ],\n  \"sent\": 1,\n  \"failed\": 0\n}"
  }
}

export const DOCS_SAMPLE_EMAILS_UPDATE: DashboardDocsSample = {
  "name": "emails.update",
  "title": "Reschedule email",
  "description": "Moves an email that is still scheduled to another time, at most 30 days ahead.",
  "verb": "PATCH",
  "path": "/v1/emails/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/emails/em_09\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"scheduledAt\": \"2026-12-05T09:00:00Z\"\n}'",
    "sdk": "await opensend.emails.update('em_09', {\n  scheduledAt: '2026-12-05T09:00:00Z',\n})",
    "python": "opensend.emails.update(\"em_09\", {\n    \"scheduledAt\": \"2026-12-05T09:00:00Z\",\n})",
    "ruby": "opensend.emails.update(\"em_09\", scheduledAt: \"2026-12-05T09:00:00Z\")",
    "go": "result, err := client.Emails.Update(ctx, \"em_09\", &opensend.EmailsUpdateInput{\n\tScheduledAt: \"2026-12-05T09:00:00Z\",\n})",
    "php": "$opensend->emails->update('em_09', ['scheduledAt' => '2026-12-05T09:00:00Z'])",
    "java": "opensend.emails().update(\"em_09\", Body.of(\n    \"scheduledAt\", \"2026-12-05T09:00:00Z\"\n))",
    "dotnet": "await opensend.Emails.UpdateAsync(\"em_09\", new Body\n{\n    [\"scheduledAt\"] = \"2026-12-05T09:00:00Z\",\n})",
    "rust": "let result = opensend.emails().update(\"em_09\", json!({\n    \"scheduledAt\": \"2026-12-05T09:00:00Z\",\n}))?;",
    "cli": "opensend emails update em_09 --scheduled-at 2026-12-05T09:00:00Z",
    "mcp": "{\n  \"name\": \"emails_update\",\n  \"arguments\": {\n    \"id\": \"em_09\",\n    \"scheduledAt\": \"2026-12-05T09:00:00Z\"\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_09\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"ada@example.com\"\n  ],\n  \"subject\": \"Your trial ends in three days\",\n  \"status\": \"scheduled\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": \"2026-12-05T09:00:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"html\": \"<p>Your trial ends on Friday.</p>\",\n  \"text\": null,\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"scheduled\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Scheduled. It is sent at the time you set.\"\n    },\n    {\n      \"type\": \"scheduled\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Moved to another time.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_EMAILS_CANCEL: DashboardDocsSample = {
  "name": "emails.cancel",
  "title": "Cancel email",
  "description": "Cancels an email that is still scheduled, so it is never sent.",
  "verb": "POST",
  "path": "/v1/emails/{id}/cancel",
  "effect": "destroy",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/emails/em_09/cancel\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.emails.cancel('em_09')",
    "python": "opensend.emails.cancel(\"em_09\")",
    "ruby": "opensend.emails.cancel(\"em_09\")",
    "go": "result, err := client.Emails.Cancel(ctx, \"em_09\")",
    "php": "$opensend->emails->cancel('em_09')",
    "java": "opensend.emails().cancel(\"em_09\")",
    "dotnet": "await opensend.Emails.CancelAsync(\"em_09\")",
    "rust": "let result = opensend.emails().cancel(\"em_09\")?;",
    "cli": "opensend emails cancel em_09 --yes",
    "mcp": "{\n  \"name\": \"emails_cancel\",\n  \"arguments\": {\n    \"id\": \"em_09\"\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_09\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"ada@example.com\"\n  ],\n  \"subject\": \"Your trial ends in three days\",\n  \"status\": \"canceled\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": \"2026-12-04T09:00:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"html\": \"<p>Your trial ends on Friday.</p>\",\n  \"text\": null,\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"scheduled\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Scheduled. It is sent at the time you set.\"\n    },\n    {\n      \"type\": \"canceled\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Cancelled before it was sent.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_EMAILS_GET: DashboardDocsSample = {
  "name": "emails.get",
  "title": "Retrieve email",
  "description": "One email with its body and every event that has happened to it.",
  "verb": "GET",
  "path": "/v1/emails/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/emails/em_02\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.emails.get('em_02')",
    "python": "opensend.emails.get(\"em_02\")",
    "ruby": "opensend.emails.get(\"em_02\")",
    "go": "result, err := client.Emails.Get(ctx, \"em_02\")",
    "php": "$opensend->emails->get('em_02')",
    "java": "opensend.emails().get(\"em_02\")",
    "dotnet": "await opensend.Emails.GetAsync(\"em_02\")",
    "rust": "let result = opensend.emails().get(\"em_02\")?;",
    "cli": "opensend emails get em_02",
    "mcp": "{\n  \"name\": \"emails_get\",\n  \"arguments\": {\n    \"id\": \"em_02\"\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_02\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"grace@example.com\"\n  ],\n  \"subject\": \"Confirm your new address\",\n  \"status\": \"opened\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": null,\n  \"createdAt\": \"2026-11-27T09:16:00.000Z\",\n  \"html\": \"<p>Confirm your new address</p>\",\n  \"text\": \"Confirm your new address\",\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"queued\",\n      \"at\": \"2026-11-27T09:16:00.000Z\",\n      \"detail\": \"Accepted by the API and queued.\"\n    },\n    {\n      \"type\": \"sent\",\n      \"at\": \"2026-11-27T09:17:00.000Z\",\n      \"detail\": \"Handed to the sending provider.\"\n    },\n    {\n      \"type\": \"delivered\",\n      \"at\": \"2026-11-27T09:18:00.000Z\",\n      \"detail\": \"The receiving server answered 250 OK.\"\n    },\n    {\n      \"type\": \"opened\",\n      \"at\": \"2026-11-27T09:19:00.000Z\",\n      \"detail\": \"Opened once, on a phone.\"\n    }\n  ],\n  \"threadId\": null\n}"
  }
}

export const DOCS_SAMPLE_EMAILS_LIST: DashboardDocsSample = {
  "name": "emails.list",
  "title": "List emails",
  "description": "The emails the workspace has sent, newest first, by status, time and search.",
  "verb": "GET",
  "path": "/v1/emails",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/emails?status=bounced&limit=20\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.emails.list({\n  status: 'bounced',\n  limit: 20,\n})",
    "python": "opensend.emails.list({\n    \"status\": \"bounced\",\n    \"limit\": 20,\n})",
    "ruby": "opensend.emails.list(status: \"bounced\", limit: 20)",
    "go": "result, err := client.Emails.List(ctx, &opensend.EmailsListInput{\n\tStatus: opensend.String(\"bounced\"),\n\tLimit:  opensend.Int(20),\n})",
    "php": "$opensend->emails->list(['status' => 'bounced', 'limit' => 20])",
    "java": "opensend.emails().list(Body.of(\"status\", \"bounced\", \"limit\", 20))",
    "dotnet": "await opensend.Emails.ListAsync(new Body\n{\n    [\"status\"] = \"bounced\",\n    [\"limit\"] = 20,\n})",
    "rust": "let result = opensend.emails().list(json!({\"status\": \"bounced\", \"limit\": 20}))?;",
    "cli": "opensend emails list --status bounced --limit 20",
    "mcp": "{\n  \"name\": \"emails_list\",\n  \"arguments\": {\n    \"status\": \"bounced\",\n    \"limit\": 20\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"email\",\n      \"id\": \"em_04\",\n      \"from\": \"Acme <hello@mail.example.com>\",\n      \"to\": [\n        \"margaret@example.net\"\n      ],\n      \"subject\": \"Welcome aboard\",\n      \"status\": \"bounced\",\n      \"mode\": \"live\",\n      \"domain\": \"mail.example.com\",\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": null,\n      \"topicId\": null,\n      \"scheduledAt\": null,\n      \"createdAt\": \"2026-11-27T06:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}
