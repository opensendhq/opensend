import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_BROADCASTS_CREATE: DashboardDocsSample = {
  "name": "broadcasts.create",
  "title": "Create broadcast",
  "description": "Creates a draft broadcast for one audience, written as `html`, built from blocks with `design`, or begun from a ready-made template with `starter`. Nothing is sent until you send it.",
  "verb": "POST",
  "path": "/v1/broadcasts",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/broadcasts\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"December product update\",\n  \"audienceId\": \"aud_01\",\n  \"subject\": \"What is new\"\n}'",
    "sdk": "await opensend.broadcasts.create({\n  name: 'December product update',\n  audienceId: 'aud_01',\n  subject: 'What is new',\n})",
    "python": "opensend.broadcasts.create({\n    \"name\": \"December product update\",\n    \"audienceId\": \"aud_01\",\n    \"subject\": \"What is new\",\n})",
    "ruby": "opensend.broadcasts.create(\n  name: \"December product update\",\n  audienceId: \"aud_01\",\n  subject: \"What is new\",\n)",
    "go": "result, err := client.Broadcasts.Create(ctx, &opensend.BroadcastsCreateInput{\n\tName:       \"December product update\",\n\tAudienceID: \"aud_01\",\n\tSubject:    opensend.String(\"What is new\"),\n})",
    "php": "$opensend->broadcasts->create([\n    'name' => 'December product update',\n    'audienceId' => 'aud_01',\n    'subject' => 'What is new',\n])",
    "java": "opensend.broadcasts().create(Body.of(\n    \"name\", \"December product update\",\n    \"audienceId\", \"aud_01\",\n    \"subject\", \"What is new\"\n))",
    "dotnet": "await opensend.Broadcasts.CreateAsync(new Body\n{\n    [\"name\"] = \"December product update\",\n    [\"audienceId\"] = \"aud_01\",\n    [\"subject\"] = \"What is new\",\n})",
    "rust": "let result = opensend.broadcasts().create(json!({\n    \"name\": \"December product update\",\n    \"audienceId\": \"aud_01\",\n    \"subject\": \"What is new\",\n}))?;",
    "cli": "opensend broadcasts create \\\n  --name 'December product update' \\\n  --audience-id aud_01 \\\n  --subject 'What is new'",
    "mcp": "{\n  \"name\": \"broadcasts_create\",\n  \"arguments\": {\n    \"name\": \"December product update\",\n    \"audienceId\": \"aud_01\",\n    \"subject\": \"What is new\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_07\",\n  \"name\": \"December product update\",\n  \"subject\": \"What is new\",\n  \"audienceId\": \"aud_01\",\n  \"audienceName\": \"Newsletter\",\n  \"topicId\": null,\n  \"status\": \"draft\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": null,\n  \"sentAt\": null,\n  \"recipients\": 12105,\n  \"delivered\": 0,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": null,\n  \"text\": null,\n  \"design\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_UPDATE: DashboardDocsSample = {
  "name": "broadcasts.update",
  "title": "Update broadcast",
  "description": "Changes the name, audience, topic, subject, sender, reply address or message of a broadcast that has not started sending. A scheduled one keeps its time.",
  "verb": "PATCH",
  "path": "/v1/broadcasts/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/broadcasts/bc_05\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"subject\": \"What is new in December\"\n}'",
    "sdk": "await opensend.broadcasts.update('bc_05', {\n  subject: 'What is new in December',\n})",
    "python": "opensend.broadcasts.update(\"bc_05\", {\n    \"subject\": \"What is new in December\",\n})",
    "ruby": "opensend.broadcasts.update(\"bc_05\", subject: \"What is new in December\")",
    "go": "result, err := client.Broadcasts.Update(ctx, \"bc_05\", &opensend.BroadcastsUpdateInput{\n\tSubject: opensend.String(\"What is new in December\"),\n})",
    "php": "$opensend->broadcasts->update('bc_05', ['subject' => 'What is new in December'])",
    "java": "opensend.broadcasts().update(\"bc_05\", Body.of(\n    \"subject\", \"What is new in December\"\n))",
    "dotnet": "await opensend.Broadcasts.UpdateAsync(\"bc_05\", new Body\n{\n    [\"subject\"] = \"What is new in December\",\n})",
    "rust": "let result = opensend.broadcasts().update(\"bc_05\", json!({\n    \"subject\": \"What is new in December\",\n}))?;",
    "cli": "opensend broadcasts update bc_05 --subject 'What is new in December'",
    "mcp": "{\n  \"name\": \"broadcasts_update\",\n  \"arguments\": {\n    \"id\": \"bc_05\",\n    \"subject\": \"What is new in December\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_05\",\n  \"name\": \"Holiday support hours\",\n  \"subject\": \"What is new in December\",\n  \"audienceId\": \"aud_02\",\n  \"audienceName\": \"Product updates\",\n  \"topicId\": null,\n  \"status\": \"draft\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": null,\n  \"sentAt\": null,\n  \"recipients\": 3845,\n  \"delivered\": 0,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": null,\n  \"text\": \"Hello {{first_name}}, here is what is new.\",\n  \"design\": null,\n  \"createdAt\": \"2026-11-26T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_EDIT: DashboardDocsSample = {
  "name": "broadcasts.edit",
  "title": "Edit broadcast design",
  "description": "Changes single blocks of a broadcast built from blocks, in place of sending its whole design, while it is a draft or scheduled: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. It takes the operations `templates.edit` takes. They run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again, and the audience, the recipients and the schedule stay as they are.",
  "verb": "POST",
  "path": "/v1/broadcasts/{id}/edit",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/broadcasts/bc_05/edit\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"operations\": [\n    {\n      \"op\": \"update\",\n      \"id\": \"headline\",\n      \"set\": {\n        \"text\": \"Our hours over the holidays\"\n      }\n    },\n    {\n      \"op\": \"insert\",\n      \"block\": {\n        \"kind\": \"Button\",\n        \"text\": \"Visit the help center\",\n        \"href\": \"https://example.com/help\"\n      }\n    }\n  ]\n}'",
    "sdk": "await opensend.broadcasts.edit('bc_05', {\n  operations: [\n    {\n      op: 'update',\n      id: 'headline',\n      set: {\n        text: 'Our hours over the holidays',\n      },\n    },\n    {\n      op: 'insert',\n      block: {\n        kind: 'Button',\n        text: 'Visit the help center',\n        href: 'https://example.com/help',\n      },\n    },\n  ],\n})",
    "python": "opensend.broadcasts.edit(\"bc_05\", {\n    \"operations\": [\n        {\n            \"op\": \"update\",\n            \"id\": \"headline\",\n            \"set\": {\n                \"text\": \"Our hours over the holidays\",\n            },\n        },\n        {\n            \"op\": \"insert\",\n            \"block\": {\n                \"kind\": \"Button\",\n                \"text\": \"Visit the help center\",\n                \"href\": \"https://example.com/help\",\n            },\n        },\n    ],\n})",
    "ruby": "opensend.broadcasts.edit(\n  \"bc_05\",\n  operations: [\n    {\n      op: \"update\",\n      id: \"headline\",\n      set: {\n        text: \"Our hours over the holidays\",\n      },\n    },\n    {\n      op: \"insert\",\n      block: {\n        kind: \"Button\",\n        text: \"Visit the help center\",\n        href: \"https://example.com/help\",\n      },\n    },\n  ],\n)",
    "go": "result, err := client.Broadcasts.Edit(ctx, \"bc_05\", &opensend.BroadcastsEditInput{\n\tOperations: []opensend.BroadcastsEditInputOperations{\n\t\t{\n\t\t\tOp: \"update\",\n\t\t\tID: opensend.String(\"headline\"),\n\t\t\tSet: &opensend.BroadcastsEditInputOperationsSet{\n\t\t\t\tText: opensend.NewNullable(\"Our hours over the holidays\"),\n\t\t\t},\n\t\t},\n\t\t{\n\t\t\tOp: \"insert\",\n\t\t\tBlock: &opensend.BroadcastsEditInputOperationsBlock{\n\t\t\t\tKind: \"Button\",\n\t\t\t\tText: opensend.String(\"Visit the help center\"),\n\t\t\t\tHref: opensend.String(\"https://example.com/help\"),\n\t\t\t},\n\t\t},\n\t},\n})",
    "php": "$opensend->broadcasts->edit('bc_05', [\n    'operations' => [\n        [\n            'op' => 'update',\n            'id' => 'headline',\n            'set' => [\n                'text' => 'Our hours over the holidays',\n            ],\n        ],\n        [\n            'op' => 'insert',\n            'block' => [\n                'kind' => 'Button',\n                'text' => 'Visit the help center',\n                'href' => 'https://example.com/help',\n            ],\n        ],\n    ],\n])",
    "java": "opensend.broadcasts().edit(\"bc_05\", Body.of(\n    \"operations\", List.of(\n        Body.of(\n            \"op\", \"update\",\n            \"id\", \"headline\",\n            \"set\", Body.of(\n                \"text\", \"Our hours over the holidays\"\n            )\n        ),\n        Body.of(\n            \"op\", \"insert\",\n            \"block\", Body.of(\n                \"kind\", \"Button\",\n                \"text\", \"Visit the help center\",\n                \"href\", \"https://example.com/help\"\n            )\n        )\n    )\n))",
    "dotnet": "await opensend.Broadcasts.EditAsync(\"bc_05\", new Body\n{\n    [\"operations\"] = new[]\n    {\n        new Body\n        {\n            [\"op\"] = \"update\",\n            [\"id\"] = \"headline\",\n            [\"set\"] = new Body\n            {\n                [\"text\"] = \"Our hours over the holidays\",\n            },\n        },\n        new Body\n        {\n            [\"op\"] = \"insert\",\n            [\"block\"] = new Body\n            {\n                [\"kind\"] = \"Button\",\n                [\"text\"] = \"Visit the help center\",\n                [\"href\"] = \"https://example.com/help\",\n            },\n        },\n    },\n})",
    "rust": "let result = opensend.broadcasts().edit(\"bc_05\", json!({\n    \"operations\": [\n        {\n            \"op\": \"update\",\n            \"id\": \"headline\",\n            \"set\": {\n                \"text\": \"Our hours over the holidays\",\n            },\n        },\n        {\n            \"op\": \"insert\",\n            \"block\": {\n                \"kind\": \"Button\",\n                \"text\": \"Visit the help center\",\n                \"href\": \"https://example.com/help\",\n            },\n        },\n    ],\n}))?;",
    "cli": "opensend broadcasts edit bc_05 \\\n  --operations '[{\"op\":\"update\",\"id\":\"headline\",\"set\":{\"text\":\"Our hours over the holidays\"}},{\"op\":\"insert\",\"block\":{\"kind\":\"Button\",\"text\":\"Visit the help center\",\"href\":\"https://example.com/help\"}}]'",
    "mcp": "{\n  \"name\": \"broadcasts_edit\",\n  \"arguments\": {\n    \"id\": \"bc_05\",\n    \"operations\": [\n      {\n        \"op\": \"update\",\n        \"id\": \"headline\",\n        \"set\": {\n          \"text\": \"Our hours over the holidays\"\n        }\n      },\n      {\n        \"op\": \"insert\",\n        \"block\": {\n          \"kind\": \"Button\",\n          \"text\": \"Visit the help center\",\n          \"href\": \"https://example.com/help\"\n        }\n      }\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_05\",\n  \"name\": \"Holiday support hours\",\n  \"subject\": \"Our support hours over the holidays\",\n  \"audienceId\": \"aud_02\",\n  \"audienceName\": \"Product updates\",\n  \"topicId\": null,\n  \"status\": \"draft\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": null,\n  \"sentAt\": null,\n  \"recipients\": 3845,\n  \"delivered\": 0,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": \"<!DOCTYPE html PUBLIC \\\"-//W3C//DTD XHTML 1.0 Transitional//EN\\\" \\\"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\\\"><html dir=\\\"ltr\\\" lang=\\\"en\\\"><head><meta content=\\\"text/html; charset=UTF-8\\\" http-equiv=\\\"Content-Type\\\"/><meta name=\\\"x-apple-disable-message-reformatting\\\"/></head><body><table border=\\\"0\\\" width=\\\"100%\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" align=\\\"center\\\"><tbody><tr><td><h1>Our hours over the holidays</h1><p style=\\\"font-size:14px;line-height:24px;margin-top:16px;margin-bottom:16px\\\">Hello {{first_name}}, we answer from 9 to 5 until January 2.</p><a href=\\\"https://example.com/help\\\" style=\\\"line-height:100%;text-decoration:none;display:inline-block;max-width:100%;mso-padding-alt:0px\\\" target=\\\"_blank\\\"><span><!--[if mso]><i style=\\\"mso-font-width:0%;mso-text-raise:0\\\" hidden></i><![endif]--></span><span style=\\\"max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px\\\">Visit the help center</span><span><!--[if mso]><i style=\\\"mso-font-width:0%\\\" hidden>&#8203;</i><![endif]--></span></a></td></tr></tbody></table></body></html>\",\n  \"text\": \"Our hours over the holidays\\n\\nHello {{first_name}}, we answer from 9 to 5 until January 2.\\n\\nVisit the help center https://example.com/help\",\n  \"design\": {\n    \"body\": [\n      {\n        \"kind\": \"Heading\",\n        \"id\": \"headline\",\n        \"text\": \"Our hours over the holidays\"\n      },\n      {\n        \"kind\": \"Text\",\n        \"id\": \"hours\",\n        \"text\": \"Hello {{first_name}}, we answer from 9 to 5 until January 2.\"\n      },\n      {\n        \"kind\": \"Button\",\n        \"id\": \"b2\",\n        \"text\": \"Visit the help center\",\n        \"href\": \"https://example.com/help\"\n      }\n    ]\n  },\n  \"createdAt\": \"2026-11-26T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_SEND: DashboardDocsSample = {
  "name": "broadcasts.send",
  "title": "Send broadcast",
  "description": "Sends a broadcast now, or at `scheduledAt`, to everyone subscribed to its audience. It is refused without a subject or a message, with a sender not on a verified domain, when nobody is subscribed, or when the plan stops at its limit and has too few emails left this month. A paid plan charges for the ones past it. Sending a scheduled one again replaces its time, and deleting a broadcast is the only way to stop it.",
  "verb": "POST",
  "path": "/v1/broadcasts/{id}/send",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/broadcasts/bc_05/send\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.broadcasts.send('bc_05')",
    "python": "opensend.broadcasts.send(\"bc_05\")",
    "ruby": "opensend.broadcasts.send(\"bc_05\")",
    "go": "result, err := client.Broadcasts.Send(ctx, \"bc_05\", nil)",
    "php": "$opensend->broadcasts->send('bc_05')",
    "java": "opensend.broadcasts().send(\"bc_05\")",
    "dotnet": "await opensend.Broadcasts.SendAsync(\"bc_05\")",
    "rust": "let result = opensend.broadcasts().send(\"bc_05\", None)?;",
    "cli": "opensend broadcasts send bc_05",
    "mcp": "{\n  \"name\": \"broadcasts_send\",\n  \"arguments\": {\n    \"id\": \"bc_05\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_05\",\n  \"name\": \"Holiday support hours\",\n  \"subject\": \"Our support hours over the holidays\",\n  \"audienceId\": \"aud_02\",\n  \"audienceName\": \"Product updates\",\n  \"topicId\": null,\n  \"status\": \"sent\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": \"2026-11-27T09:30:00.000Z\",\n  \"sentAt\": \"2026-11-27T09:30:00.000Z\",\n  \"recipients\": 0,\n  \"delivered\": 0,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": null,\n  \"text\": \"Hello {{first_name}}, here is what is new.\",\n  \"design\": null,\n  \"createdAt\": \"2026-11-26T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_TEST: DashboardDocsSample = {
  "name": "broadcasts.test",
  "title": "Send test of broadcast",
  "description": "Sends the broadcast as it is saved now to the addresses you give, with \"[Test]\" before the subject, and leaves the broadcast as it is. It needs a sender, a subject and a message, and it is a real email that counts as one. Only `{{first_name}}`, `{{last_name}}`, `{{email}}` and `{{unsubscribe_url}}` are filled in, and the names and the link are empty unless the first address is a contact of the audience and the key may read contacts, which one with sending access may not. A test key may send it to test addresses only, and the email is then simulated.",
  "verb": "POST",
  "path": "/v1/broadcasts/{id}/test",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/broadcasts/bc_05/test\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"to\": \"you@example.com\"\n}'",
    "sdk": "await opensend.broadcasts.test('bc_05', {\n  to: 'you@example.com',\n})",
    "python": "opensend.broadcasts.test(\"bc_05\", {\n    \"to\": \"you@example.com\",\n})",
    "ruby": "opensend.broadcasts.test(\"bc_05\", to: \"you@example.com\")",
    "go": "result, err := client.Broadcasts.Test(ctx, \"bc_05\", &opensend.BroadcastsTestInput{\n\tTo: \"you@example.com\",\n})",
    "php": "$opensend->broadcasts->test('bc_05', ['to' => 'you@example.com'])",
    "java": "opensend.broadcasts().test(\"bc_05\", Body.of(\"to\", \"you@example.com\"))",
    "dotnet": "await opensend.Broadcasts.TestAsync(\"bc_05\", new Body\n{\n    [\"to\"] = \"you@example.com\",\n})",
    "rust": "let result = opensend.broadcasts().test(\"bc_05\", json!({\n    \"to\": \"you@example.com\",\n}))?;",
    "cli": "opensend broadcasts test bc_05 --to you@example.com",
    "mcp": "{\n  \"name\": \"broadcasts_test\",\n  \"arguments\": {\n    \"id\": \"bc_05\",\n    \"to\": \"you@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_10\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"to\": [\n    \"you@example.com\"\n  ],\n  \"subject\": \"[Test] Our support hours over the holidays\",\n  \"status\": \"queued\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"html\": null,\n  \"text\": \"Hello , here is what is new.\",\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"queued\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Accepted by the API and queued.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_DUPLICATE: DashboardDocsSample = {
  "name": "broadcasts.duplicate",
  "title": "Duplicate broadcast",
  "description": "Copies a broadcast into a new draft: its audience, topic, sender, reply address, subject and message. It works on one that was already sent, and the copy is not scheduled.",
  "verb": "POST",
  "path": "/v1/broadcasts/{id}/duplicate",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/broadcasts/bc_04/duplicate\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.broadcasts.duplicate('bc_04')",
    "python": "opensend.broadcasts.duplicate(\"bc_04\")",
    "ruby": "opensend.broadcasts.duplicate(\"bc_04\")",
    "go": "result, err := client.Broadcasts.Duplicate(ctx, \"bc_04\", nil)",
    "php": "$opensend->broadcasts->duplicate('bc_04')",
    "java": "opensend.broadcasts().duplicate(\"bc_04\")",
    "dotnet": "await opensend.Broadcasts.DuplicateAsync(\"bc_04\")",
    "rust": "let result = opensend.broadcasts().duplicate(\"bc_04\", None)?;",
    "cli": "opensend broadcasts duplicate bc_04",
    "mcp": "{\n  \"name\": \"broadcasts_duplicate\",\n  \"arguments\": {\n    \"id\": \"bc_04\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_07\",\n  \"name\": \"November product update (copy)\",\n  \"subject\": \"What shipped in November\",\n  \"audienceId\": \"aud_02\",\n  \"audienceName\": \"Product updates\",\n  \"topicId\": null,\n  \"status\": \"draft\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": null,\n  \"sentAt\": null,\n  \"recipients\": 3845,\n  \"delivered\": 0,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": null,\n  \"text\": \"Hello {{first_name}}, here is what is new.\",\n  \"design\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_GET: DashboardDocsSample = {
  "name": "broadcasts.get",
  "title": "Retrieve broadcast",
  "description": "One broadcast with its audience, its schedule and how many it reached.",
  "verb": "GET",
  "path": "/v1/broadcasts/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/broadcasts/bc_04\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.broadcasts.get('bc_04')",
    "python": "opensend.broadcasts.get(\"bc_04\")",
    "ruby": "opensend.broadcasts.get(\"bc_04\")",
    "go": "result, err := client.Broadcasts.Get(ctx, \"bc_04\")",
    "php": "$opensend->broadcasts->get('bc_04')",
    "java": "opensend.broadcasts().get(\"bc_04\")",
    "dotnet": "await opensend.Broadcasts.GetAsync(\"bc_04\")",
    "rust": "let result = opensend.broadcasts().get(\"bc_04\")?;",
    "cli": "opensend broadcasts get bc_04",
    "mcp": "{\n  \"name\": \"broadcasts_get\",\n  \"arguments\": {\n    \"id\": \"bc_04\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_04\",\n  \"name\": \"November product update\",\n  \"subject\": \"What shipped in November\",\n  \"audienceId\": \"aud_02\",\n  \"audienceName\": \"Product updates\",\n  \"topicId\": null,\n  \"status\": \"sent\",\n  \"pausedReason\": null,\n  \"pausedDetail\": \"\",\n  \"scheduledAt\": \"2026-11-25T09:30:00.000Z\",\n  \"sentAt\": \"2026-11-25T09:30:00.000Z\",\n  \"recipients\": 3790,\n  \"delivered\": 3756,\n  \"failed\": 0,\n  \"failedDetail\": \"\",\n  \"from\": \"Acme <news@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"html\": null,\n  \"text\": \"Hello {{first_name}}, here is what is new.\",\n  \"design\": null,\n  \"createdAt\": \"2026-11-24T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_LIST: DashboardDocsSample = {
  "name": "broadcasts.list",
  "title": "List broadcasts",
  "description": "The broadcasts of the workspace, newest first, by status and audience.",
  "verb": "GET",
  "path": "/v1/broadcasts",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/broadcasts?status=scheduled\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.broadcasts.list({\n  status: 'scheduled',\n})",
    "python": "opensend.broadcasts.list({\n    \"status\": \"scheduled\",\n})",
    "ruby": "opensend.broadcasts.list(status: \"scheduled\")",
    "go": "result, err := client.Broadcasts.List(ctx, &opensend.BroadcastsListInput{\n\tStatus: opensend.String(\"scheduled\"),\n})",
    "php": "$opensend->broadcasts->list(['status' => 'scheduled'])",
    "java": "opensend.broadcasts().list(Body.of(\"status\", \"scheduled\"))",
    "dotnet": "await opensend.Broadcasts.ListAsync(new Body { [\"status\"] = \"scheduled\" })",
    "rust": "let result = opensend.broadcasts().list(json!({\"status\": \"scheduled\"}))?;",
    "cli": "opensend broadcasts list --status scheduled",
    "mcp": "{\n  \"name\": \"broadcasts_list\",\n  \"arguments\": {\n    \"status\": \"scheduled\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"broadcast\",\n      \"id\": \"bc_06\",\n      \"name\": \"Winter sale early access\",\n      \"subject\": \"Early access starts tomorrow\",\n      \"audienceId\": \"aud_01\",\n      \"audienceName\": \"Newsletter\",\n      \"topicId\": null,\n      \"status\": \"scheduled\",\n      \"pausedReason\": null,\n      \"pausedDetail\": \"\",\n      \"scheduledAt\": \"2026-11-28T09:30:00.000Z\",\n      \"sentAt\": null,\n      \"recipients\": 12104,\n      \"delivered\": 0,\n      \"failed\": 0,\n      \"failedDetail\": \"\",\n      \"from\": \"Acme <news@mail.example.com>\",\n      \"replyTo\": \"\",\n      \"openTracking\": true,\n      \"clickTracking\": true,\n      \"html\": null,\n      \"text\": \"Hello {{first_name}}, here is what is new.\",\n      \"design\": null,\n      \"createdAt\": \"2026-11-27T08:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_BROADCASTS_REMOVE: DashboardDocsSample = {
  "name": "broadcasts.remove",
  "title": "Delete broadcast",
  "description": "Deletes a broadcast. A scheduled one is never sent, and one that is sending stops. The emails it already sent are kept.",
  "verb": "DELETE",
  "path": "/v1/broadcasts/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/broadcasts/bc_05\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.broadcasts.remove('bc_05')",
    "python": "opensend.broadcasts.remove(\"bc_05\")",
    "ruby": "opensend.broadcasts.remove(\"bc_05\")",
    "go": "result, err := client.Broadcasts.Remove(ctx, \"bc_05\")",
    "php": "$opensend->broadcasts->remove('bc_05')",
    "java": "opensend.broadcasts().remove(\"bc_05\")",
    "dotnet": "await opensend.Broadcasts.RemoveAsync(\"bc_05\")",
    "rust": "let result = opensend.broadcasts().remove(\"bc_05\")?;",
    "cli": "opensend broadcasts remove bc_05 --yes",
    "mcp": "{\n  \"name\": \"broadcasts_remove\",\n  \"arguments\": {\n    \"id\": \"bc_05\"\n  }\n}",
    "response": "{\n  \"object\": \"broadcast\",\n  \"id\": \"bc_05\",\n  \"deleted\": true\n}"
  }
}
