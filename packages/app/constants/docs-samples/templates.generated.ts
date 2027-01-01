import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_TEMPLATES_CREATE: DashboardDocsSample = {
  "name": "templates.create",
  "title": "Create template",
  "description": "Creates a draft template: a subject and HTML, and when you want them a plain text version, a sender, a reply address and defaults for its variables. Give `design` to build it from blocks, or `starter` to begin with a ready-made one. Its alias is made from its name unless you give one, and a template whose alias is taken is refused with `alias_taken`.",
  "verb": "POST",
  "path": "/v1/templates",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"order-confirmation\",\n  \"subject\": \"Your order is on its way\",\n  \"html\": \"<p>Total: {{PRICE}}</p>\"\n}'",
    "sdk": "await opensend.templates.create({\n  name: 'order-confirmation',\n  subject: 'Your order is on its way',\n  html: '<p>Total: {{PRICE}}</p>',\n})",
    "python": "opensend.templates.create({\n    \"name\": \"order-confirmation\",\n    \"subject\": \"Your order is on its way\",\n    \"html\": \"<p>Total: {{PRICE}}</p>\",\n})",
    "ruby": "opensend.templates.create(\n  name: \"order-confirmation\",\n  subject: \"Your order is on its way\",\n  html: \"<p>Total: {{PRICE}}</p>\",\n)",
    "go": "result, err := client.Templates.Create(ctx, &opensend.TemplatesCreateInput{\n\tName:    \"order-confirmation\",\n\tSubject: opensend.String(\"Your order is on its way\"),\n\tHTML:    opensend.String(\"<p>Total: {{PRICE}}</p>\"),\n})",
    "php": "$opensend->templates->create([\n    'name' => 'order-confirmation',\n    'subject' => 'Your order is on its way',\n    'html' => '<p>Total: {{PRICE}}</p>',\n])",
    "java": "opensend.templates().create(Body.of(\n    \"name\", \"order-confirmation\",\n    \"subject\", \"Your order is on its way\",\n    \"html\", \"<p>Total: {{PRICE}}</p>\"\n))",
    "dotnet": "await opensend.Templates.CreateAsync(new Body\n{\n    [\"name\"] = \"order-confirmation\",\n    [\"subject\"] = \"Your order is on its way\",\n    [\"html\"] = \"<p>Total: {{PRICE}}</p>\",\n})",
    "rust": "let result = opensend.templates().create(json!({\n    \"name\": \"order-confirmation\",\n    \"subject\": \"Your order is on its way\",\n    \"html\": \"<p>Total: {{PRICE}}</p>\",\n}))?;",
    "cli": "opensend templates create \\\n  --name order-confirmation \\\n  --subject 'Your order is on its way' \\\n  --html '<p>Total: {{PRICE}}</p>'",
    "mcp": "{\n  \"name\": \"templates_create\",\n  \"arguments\": {\n    \"name\": \"order-confirmation\",\n    \"subject\": \"Your order is on its way\",\n    \"html\": \"<p>Total: {{PRICE}}</p>\"\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_07\",\n  \"name\": \"order-confirmation\",\n  \"alias\": \"order-confirmation\",\n  \"status\": \"draft\",\n  \"subject\": \"Your order is on its way\",\n  \"html\": \"<p>Total: {{PRICE}}</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null,\n  \"layout\": \"start\",\n  \"variables\": [\n    \"PRICE\"\n  ],\n  \"version\": 0,\n  \"publishedAt\": null,\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_GET: DashboardDocsSample = {
  "name": "templates.get",
  "title": "Get template",
  "description": "One template with its subject, HTML, plain text, sender and defaults.",
  "verb": "GET",
  "path": "/v1/templates/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/templates/tmpl_06\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.get('tmpl_06')",
    "python": "opensend.templates.get(\"tmpl_06\")",
    "ruby": "opensend.templates.get(\"tmpl_06\")",
    "go": "result, err := client.Templates.Get(ctx, \"tmpl_06\")",
    "php": "$opensend->templates->get('tmpl_06')",
    "java": "opensend.templates().get(\"tmpl_06\")",
    "dotnet": "await opensend.Templates.GetAsync(\"tmpl_06\")",
    "rust": "let result = opensend.templates().get(\"tmpl_06\")?;",
    "cli": "opensend templates get tmpl_06",
    "mcp": "{\n  \"name\": \"templates_get\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\"\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_06\",\n  \"name\": \"Welcome email\",\n  \"alias\": \"welcome-email\",\n  \"status\": \"published\",\n  \"subject\": \"Welcome to Acme\",\n  \"html\": \"<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null,\n  \"layout\": \"start\",\n  \"variables\": [\n    \"NAME\"\n  ],\n  \"version\": 1,\n  \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T07:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T07:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_LIST: DashboardDocsSample = {
  "name": "templates.list",
  "title": "List templates",
  "description": "The templates of the workspace, newest first, by status and search.",
  "verb": "GET",
  "path": "/v1/templates",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/templates?status=draft\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.list({\n  status: 'draft',\n})",
    "python": "opensend.templates.list({\n    \"status\": \"draft\",\n})",
    "ruby": "opensend.templates.list(status: \"draft\")",
    "go": "result, err := client.Templates.List(ctx, &opensend.TemplatesListInput{\n\tStatus: opensend.String(\"draft\"),\n})",
    "php": "$opensend->templates->list(['status' => 'draft'])",
    "java": "opensend.templates().list(Body.of(\"status\", \"draft\"))",
    "dotnet": "await opensend.Templates.ListAsync(new Body { [\"status\"] = \"draft\" })",
    "rust": "let result = opensend.templates().list(json!({\"status\": \"draft\"}))?;",
    "cli": "opensend templates list --status draft",
    "mcp": "{\n  \"name\": \"templates_list\",\n  \"arguments\": {\n    \"status\": \"draft\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"template\",\n      \"id\": \"tmpl_02\",\n      \"name\": \"Weekly digest\",\n      \"alias\": \"weekly-digest\",\n      \"status\": \"draft\",\n      \"subject\": \"Your week at a glance\",\n      \"html\": \"<p>{{SUMMARY}}</p>\",\n      \"text\": null,\n      \"from\": \"\",\n      \"replyTo\": \"\",\n      \"defaults\": {},\n      \"design\": null,\n      \"layout\": \"split\",\n      \"variables\": [\n        \"SUMMARY\"\n      ],\n      \"version\": 0,\n      \"publishedAt\": null,\n      \"changed\": false,\n      \"updatedAt\": \"2026-11-05T09:30:00.000Z\",\n      \"createdAt\": \"2026-11-05T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"template\",\n      \"id\": \"tmpl_01\",\n      \"name\": \"Trial ending\",\n      \"alias\": \"trial-ending\",\n      \"status\": \"draft\",\n      \"subject\": \"Your trial ends in {{DAYS}} days\",\n      \"html\": \"<p>Pick a plan to keep sending.</p>\",\n      \"text\": null,\n      \"from\": \"\",\n      \"replyTo\": \"\",\n      \"defaults\": {},\n      \"design\": null,\n      \"layout\": \"start\",\n      \"variables\": [\n        \"DAYS\"\n      ],\n      \"version\": 0,\n      \"publishedAt\": null,\n      \"changed\": false,\n      \"updatedAt\": \"2026-10-29T09:30:00.000Z\",\n      \"createdAt\": \"2026-10-29T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 2,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_UPDATE: DashboardDocsSample = {
  "name": "templates.update",
  "title": "Update template",
  "description": "Changes a template: its name, alias, subject, HTML, plain text, design, sender, reply address or the defaults of its variables. What was published keeps being sent until the template is published again.",
  "verb": "PATCH",
  "path": "/v1/templates/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/templates/tmpl_06\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"subject\": \"Welcome aboard\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"defaults\": {\n    \"NAME\": \"there\"\n  }\n}'",
    "sdk": "await opensend.templates.update('tmpl_06', {\n  subject: 'Welcome aboard',\n  from: 'Acme <hello@mail.example.com>',\n  defaults: {\n    NAME: 'there',\n  },\n})",
    "python": "opensend.templates.update(\"tmpl_06\", {\n    \"subject\": \"Welcome aboard\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"defaults\": {\n        \"NAME\": \"there\",\n    },\n})",
    "ruby": "opensend.templates.update(\n  \"tmpl_06\",\n  subject: \"Welcome aboard\",\n  from: \"Acme <hello@mail.example.com>\",\n  defaults: {\n    NAME: \"there\",\n  },\n)",
    "go": "result, err := client.Templates.Update(ctx, \"tmpl_06\", &opensend.TemplatesUpdateInput{\n\tSubject: opensend.String(\"Welcome aboard\"),\n\tFrom:    opensend.String(\"Acme <hello@mail.example.com>\"),\n\tDefaults: map[string]string{\n\t\t\"NAME\": \"there\",\n\t},\n})",
    "php": "$opensend->templates->update('tmpl_06', [\n    'subject' => 'Welcome aboard',\n    'from' => 'Acme <hello@mail.example.com>',\n    'defaults' => [\n        'NAME' => 'there',\n    ],\n])",
    "java": "opensend.templates().update(\"tmpl_06\", Body.of(\n    \"subject\", \"Welcome aboard\",\n    \"from\", \"Acme <hello@mail.example.com>\",\n    \"defaults\", Body.of(\n        \"NAME\", \"there\"\n    )\n))",
    "dotnet": "await opensend.Templates.UpdateAsync(\"tmpl_06\", new Body\n{\n    [\"subject\"] = \"Welcome aboard\",\n    [\"from\"] = \"Acme <hello@mail.example.com>\",\n    [\"defaults\"] = new Body\n    {\n        [\"NAME\"] = \"there\",\n    },\n})",
    "rust": "let result = opensend.templates().update(\"tmpl_06\", json!({\n    \"subject\": \"Welcome aboard\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"defaults\": {\n        \"NAME\": \"there\",\n    },\n}))?;",
    "cli": "opensend templates update tmpl_06 \\\n  --subject 'Welcome aboard' \\\n  --from 'Acme <hello@mail.example.com>' \\\n  --defaults '{\"NAME\":\"there\"}'",
    "mcp": "{\n  \"name\": \"templates_update\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\",\n    \"subject\": \"Welcome aboard\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"defaults\": {\n      \"NAME\": \"there\"\n    }\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_06\",\n  \"name\": \"Welcome email\",\n  \"alias\": \"welcome-email\",\n  \"status\": \"published\",\n  \"subject\": \"Welcome aboard\",\n  \"html\": \"<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"replyTo\": \"\",\n  \"defaults\": {\n    \"NAME\": \"there\"\n  },\n  \"design\": null,\n  \"layout\": \"start\",\n  \"variables\": [\n    \"NAME\"\n  ],\n  \"version\": 1,\n  \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"changed\": true,\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T07:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_EDIT: DashboardDocsSample = {
  "name": "templates.edit",
  "title": "Edit template design",
  "description": "Changes single blocks of a template built from blocks, in place of sending its whole design: add a block, change its fields, its style, its phone style or its dark mode colours, move it, take it out or copy it, or change the style, the dark mode colours, the preview, the fonts or the CSS of the whole message. The operations run in order, and when one is refused nothing is saved. The HTML and the plain text are made from the design again.",
  "verb": "POST",
  "path": "/v1/templates/{id}/edit",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/tmpl_02/edit\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"operations\": [\n    {\n      \"op\": \"update\",\n      \"id\": \"headline\",\n      \"set\": {\n        \"text\": \"Your week in review\"\n      },\n      \"style\": {\n        \"color\": \"#111111\"\n      }\n    }\n  ]\n}'",
    "sdk": "await opensend.templates.edit('tmpl_02', {\n  operations: [\n    {\n      op: 'update',\n      id: 'headline',\n      set: {\n        text: 'Your week in review',\n      },\n      style: {\n        color: '#111111',\n      },\n    },\n  ],\n})",
    "python": "opensend.templates.edit(\"tmpl_02\", {\n    \"operations\": [\n        {\n            \"op\": \"update\",\n            \"id\": \"headline\",\n            \"set\": {\n                \"text\": \"Your week in review\",\n            },\n            \"style\": {\n                \"color\": \"#111111\",\n            },\n        },\n    ],\n})",
    "ruby": "opensend.templates.edit(\n  \"tmpl_02\",\n  operations: [\n    {\n      op: \"update\",\n      id: \"headline\",\n      set: {\n        text: \"Your week in review\",\n      },\n      style: {\n        color: \"#111111\",\n      },\n    },\n  ],\n)",
    "go": "result, err := client.Templates.Edit(ctx, \"tmpl_02\", &opensend.TemplatesEditInput{\n\tOperations: []opensend.TemplatesEditInputOperations{\n\t\t{\n\t\t\tOp: \"update\",\n\t\t\tID: opensend.String(\"headline\"),\n\t\t\tSet: &opensend.TemplatesEditInputOperationsSet{\n\t\t\t\tText: opensend.NewNullable(\"Your week in review\"),\n\t\t\t},\n\t\t\tStyle: map[string]any{\n\t\t\t\t\"color\": \"#111111\",\n\t\t\t},\n\t\t},\n\t},\n})",
    "php": "$opensend->templates->edit('tmpl_02', [\n    'operations' => [\n        [\n            'op' => 'update',\n            'id' => 'headline',\n            'set' => [\n                'text' => 'Your week in review',\n            ],\n            'style' => [\n                'color' => '#111111',\n            ],\n        ],\n    ],\n])",
    "java": "opensend.templates().edit(\"tmpl_02\", Body.of(\n    \"operations\", List.of(\n        Body.of(\n            \"op\", \"update\",\n            \"id\", \"headline\",\n            \"set\", Body.of(\n                \"text\", \"Your week in review\"\n            ),\n            \"style\", Body.of(\n                \"color\", \"#111111\"\n            )\n        )\n    )\n))",
    "dotnet": "await opensend.Templates.EditAsync(\"tmpl_02\", new Body\n{\n    [\"operations\"] = new[]\n    {\n        new Body\n        {\n            [\"op\"] = \"update\",\n            [\"id\"] = \"headline\",\n            [\"set\"] = new Body\n            {\n                [\"text\"] = \"Your week in review\",\n            },\n            [\"style\"] = new Body\n            {\n                [\"color\"] = \"#111111\",\n            },\n        },\n    },\n})",
    "rust": "let result = opensend.templates().edit(\"tmpl_02\", json!({\n    \"operations\": [\n        {\n            \"op\": \"update\",\n            \"id\": \"headline\",\n            \"set\": {\n                \"text\": \"Your week in review\",\n            },\n            \"style\": {\n                \"color\": \"#111111\",\n            },\n        },\n    ],\n}))?;",
    "cli": "opensend templates edit tmpl_02 \\\n  --operations '[{\"op\":\"update\",\"id\":\"headline\",\"set\":{\"text\":\"Your week in review\"},\"style\":{\"color\":\"#111111\"}}]'",
    "mcp": "{\n  \"name\": \"templates_edit\",\n  \"arguments\": {\n    \"id\": \"tmpl_02\",\n    \"operations\": [\n      {\n        \"op\": \"update\",\n        \"id\": \"headline\",\n        \"set\": {\n          \"text\": \"Your week in review\"\n        },\n        \"style\": {\n          \"color\": \"#111111\"\n        }\n      }\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_02\",\n  \"name\": \"Weekly digest\",\n  \"alias\": \"weekly-digest\",\n  \"status\": \"draft\",\n  \"subject\": \"Your week at a glance\",\n  \"html\": \"<!DOCTYPE html PUBLIC \\\"-//W3C//DTD XHTML 1.0 Transitional//EN\\\" \\\"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\\\"><html dir=\\\"ltr\\\" lang=\\\"en\\\"><head><meta content=\\\"text/html; charset=UTF-8\\\" http-equiv=\\\"Content-Type\\\"/><meta name=\\\"x-apple-disable-message-reformatting\\\"/></head><body><table border=\\\"0\\\" width=\\\"100%\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" align=\\\"center\\\"><tbody><tr><td><h1 style=\\\"color:#111111\\\">Your week in review</h1><p style=\\\"font-size:14px;line-height:24px;margin-top:16px;margin-bottom:16px\\\">{{SUMMARY}}</p></td></tr></tbody></table></body></html>\",\n  \"text\": \"Your week in review\\n\\n{{SUMMARY}}\",\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": {\n    \"body\": [\n      {\n        \"kind\": \"Heading\",\n        \"id\": \"headline\",\n        \"style\": {\n          \"color\": \"#111111\"\n        },\n        \"text\": \"Your week in review\"\n      },\n      {\n        \"kind\": \"Text\",\n        \"id\": \"summary\",\n        \"text\": \"{{SUMMARY}}\"\n      }\n    ]\n  },\n  \"layout\": \"split\",\n  \"variables\": [\n    \"SUMMARY\"\n  ],\n  \"version\": 0,\n  \"publishedAt\": null,\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\",\n  \"createdAt\": \"2026-11-05T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_PUBLISH: DashboardDocsSample = {
  "name": "templates.publish",
  "title": "Publish template",
  "description": "Publishes a template as it is now, so emails can use it. Later edits are not sent until it is published again.",
  "verb": "POST",
  "path": "/v1/templates/{id}/publish",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/tmpl_02/publish\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.templates.publish('tmpl_02')",
    "python": "opensend.templates.publish(\"tmpl_02\")",
    "ruby": "opensend.templates.publish(\"tmpl_02\")",
    "go": "result, err := client.Templates.Publish(ctx, \"tmpl_02\")",
    "php": "$opensend->templates->publish('tmpl_02')",
    "java": "opensend.templates().publish(\"tmpl_02\")",
    "dotnet": "await opensend.Templates.PublishAsync(\"tmpl_02\")",
    "rust": "let result = opensend.templates().publish(\"tmpl_02\")?;",
    "cli": "opensend templates publish tmpl_02",
    "mcp": "{\n  \"name\": \"templates_publish\",\n  \"arguments\": {\n    \"id\": \"tmpl_02\"\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_02\",\n  \"name\": \"Weekly digest\",\n  \"alias\": \"weekly-digest\",\n  \"status\": \"published\",\n  \"subject\": \"Your week at a glance\",\n  \"html\": \"<p>{{SUMMARY}}</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null,\n  \"layout\": \"split\",\n  \"variables\": [\n    \"SUMMARY\"\n  ],\n  \"version\": 1,\n  \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-05T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_TEST: DashboardDocsSample = {
  "name": "templates.test",
  "title": "Send test of template",
  "description": "Sends the template as it is saved now, published or not, to the addresses you give, with \"[Test]\" before the subject. It needs a subject, a message and a sender, given here or saved on the template. It is a real email and counts as one. A test key may send it to test addresses only, and the email is then simulated.",
  "verb": "POST",
  "path": "/v1/templates/{id}/test",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/tmpl_06/test\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"to\": \"you@example.com\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"variables\": {\n    \"NAME\": \"Ada\"\n  }\n}'",
    "sdk": "await opensend.templates.test('tmpl_06', {\n  to: 'you@example.com',\n  from: 'Acme <hello@mail.example.com>',\n  variables: {\n    NAME: 'Ada',\n  },\n})",
    "python": "opensend.templates.test(\"tmpl_06\", {\n    \"to\": \"you@example.com\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"variables\": {\n        \"NAME\": \"Ada\",\n    },\n})",
    "ruby": "opensend.templates.test(\n  \"tmpl_06\",\n  to: \"you@example.com\",\n  from: \"Acme <hello@mail.example.com>\",\n  variables: {\n    NAME: \"Ada\",\n  },\n)",
    "go": "result, err := client.Templates.Test(ctx, \"tmpl_06\", &opensend.TemplatesTestInput{\n\tTo:   \"you@example.com\",\n\tFrom: opensend.String(\"Acme <hello@mail.example.com>\"),\n\tVariables: map[string]string{\n\t\t\"NAME\": \"Ada\",\n\t},\n})",
    "php": "$opensend->templates->test('tmpl_06', [\n    'to' => 'you@example.com',\n    'from' => 'Acme <hello@mail.example.com>',\n    'variables' => [\n        'NAME' => 'Ada',\n    ],\n])",
    "java": "opensend.templates().test(\"tmpl_06\", Body.of(\n    \"to\", \"you@example.com\",\n    \"from\", \"Acme <hello@mail.example.com>\",\n    \"variables\", Body.of(\n        \"NAME\", \"Ada\"\n    )\n))",
    "dotnet": "await opensend.Templates.TestAsync(\"tmpl_06\", new Body\n{\n    [\"to\"] = \"you@example.com\",\n    [\"from\"] = \"Acme <hello@mail.example.com>\",\n    [\"variables\"] = new Body\n    {\n        [\"NAME\"] = \"Ada\",\n    },\n})",
    "rust": "let result = opensend.templates().test(\"tmpl_06\", json!({\n    \"to\": \"you@example.com\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"variables\": {\n        \"NAME\": \"Ada\",\n    },\n}))?;",
    "cli": "opensend templates test tmpl_06 \\\n  --to you@example.com \\\n  --from 'Acme <hello@mail.example.com>' \\\n  --variables '{\"NAME\":\"Ada\"}'",
    "mcp": "{\n  \"name\": \"templates_test\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\",\n    \"to\": \"you@example.com\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"variables\": {\n      \"NAME\": \"Ada\"\n    }\n  }\n}",
    "response": "{\n  \"object\": \"email\",\n  \"id\": \"em_10\",\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": [\n    \"you@example.com\"\n  ],\n  \"subject\": \"[Test] Welcome to Acme\",\n  \"status\": \"queued\",\n  \"mode\": \"live\",\n  \"domain\": \"mail.example.com\",\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": null,\n  \"topicId\": null,\n  \"scheduledAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"html\": \"<h1>Welcome, Ada</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"headers\": {},\n  \"tags\": {},\n  \"attachments\": [],\n  \"templateId\": null,\n  \"automation\": null,\n  \"events\": [\n    {\n      \"type\": \"queued\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"detail\": \"Accepted by the API and queued.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_RENDER: DashboardDocsSample = {
  "name": "templates.render",
  "title": "Render template design",
  "description": "Turns a design, the blocks a template can be built from, into the HTML and the plain text an email gets from it. Nothing is saved and nothing is sent. Give values for variables to see the message filled in.",
  "verb": "POST",
  "path": "/v1/templates/render",
  "effect": "read",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/render\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"design\": {\n    \"fonts\": [\n      {\n        \"family\": \"Inter\",\n        \"fallback\": \"Helvetica, Arial, sans-serif\",\n        \"url\": \"https://cdn.example.com/fonts/inter.woff2\",\n        \"format\": \"woff2\"\n      }\n    ],\n    \"body\": [\n      {\n        \"kind\": \"Heading\",\n        \"text\": \"Welcome, {{NAME}}\",\n        \"style\": {\n          \"fontFamily\": \"Inter\"\n        }\n      },\n      {\n        \"kind\": \"Text\",\n        \"text\": \"Your plan is {{PLAN}}.\"\n      },\n      {\n        \"kind\": \"Button\",\n        \"text\": \"Open your account\",\n        \"href\": \"{{URL}}\"\n      }\n    ]\n  },\n  \"variables\": {\n    \"NAME\": \"Ada\"\n  }\n}'",
    "sdk": "await opensend.templates.render({\n  design: {\n    fonts: [\n      {\n        family: 'Inter',\n        fallback: 'Helvetica, Arial, sans-serif',\n        url: 'https://cdn.example.com/fonts/inter.woff2',\n        format: 'woff2',\n      },\n    ],\n    body: [\n      {\n        kind: 'Heading',\n        text: 'Welcome, {{NAME}}',\n        style: {\n          fontFamily: 'Inter',\n        },\n      },\n      {\n        kind: 'Text',\n        text: 'Your plan is {{PLAN}}.',\n      },\n      {\n        kind: 'Button',\n        text: 'Open your account',\n        href: '{{URL}}',\n      },\n    ],\n  },\n  variables: {\n    NAME: 'Ada',\n  },\n})",
    "python": "opensend.templates.render({\n    \"design\": {\n        \"fonts\": [\n            {\n                \"family\": \"Inter\",\n                \"fallback\": \"Helvetica, Arial, sans-serif\",\n                \"url\": \"https://cdn.example.com/fonts/inter.woff2\",\n                \"format\": \"woff2\",\n            },\n        ],\n        \"body\": [\n            {\n                \"kind\": \"Heading\",\n                \"text\": \"Welcome, {{NAME}}\",\n                \"style\": {\n                    \"fontFamily\": \"Inter\",\n                },\n            },\n            {\n                \"kind\": \"Text\",\n                \"text\": \"Your plan is {{PLAN}}.\",\n            },\n            {\n                \"kind\": \"Button\",\n                \"text\": \"Open your account\",\n                \"href\": \"{{URL}}\",\n            },\n        ],\n    },\n    \"variables\": {\n        \"NAME\": \"Ada\",\n    },\n})",
    "ruby": "opensend.templates.render(\n  design: {\n    fonts: [\n      {\n        family: \"Inter\",\n        fallback: \"Helvetica, Arial, sans-serif\",\n        url: \"https://cdn.example.com/fonts/inter.woff2\",\n        format: \"woff2\",\n      },\n    ],\n    body: [\n      {\n        kind: \"Heading\",\n        text: \"Welcome, {{NAME}}\",\n        style: {\n          fontFamily: \"Inter\",\n        },\n      },\n      {\n        kind: \"Text\",\n        text: \"Your plan is {{PLAN}}.\",\n      },\n      {\n        kind: \"Button\",\n        text: \"Open your account\",\n        href: \"{{URL}}\",\n      },\n    ],\n  },\n  variables: {\n    NAME: \"Ada\",\n  },\n)",
    "go": "result, err := client.Templates.Render(ctx, &opensend.TemplatesRenderInput{\n\tDesign: opensend.TemplatesRenderInputDesign{\n\t\tFonts: []opensend.TemplatesRenderInputDesignFonts{\n\t\t\t{\n\t\t\t\tFamily:   \"Inter\",\n\t\t\t\tFallback: \"Helvetica, Arial, sans-serif\",\n\t\t\t\tURL:      \"https://cdn.example.com/fonts/inter.woff2\",\n\t\t\t\tFormat:   \"woff2\",\n\t\t\t},\n\t\t},\n\t\tBody: []opensend.TemplatesRenderInputDesignBody{\n\t\t\t{\n\t\t\t\tKind: \"Heading\",\n\t\t\t\tText: opensend.String(\"Welcome, {{NAME}}\"),\n\t\t\t\tStyle: map[string]any{\n\t\t\t\t\t\"fontFamily\": \"Inter\",\n\t\t\t\t},\n\t\t\t},\n\t\t\t{\n\t\t\t\tKind: \"Text\",\n\t\t\t\tText: opensend.String(\"Your plan is {{PLAN}}.\"),\n\t\t\t},\n\t\t\t{\n\t\t\t\tKind: \"Button\",\n\t\t\t\tText: opensend.String(\"Open your account\"),\n\t\t\t\tHref: opensend.String(\"{{URL}}\"),\n\t\t\t},\n\t\t},\n\t},\n\tVariables: map[string]string{\n\t\t\"NAME\": \"Ada\",\n\t},\n})",
    "php": "$opensend->templates->render([\n    'design' => [\n        'fonts' => [\n            [\n                'family' => 'Inter',\n                'fallback' => 'Helvetica, Arial, sans-serif',\n                'url' => 'https://cdn.example.com/fonts/inter.woff2',\n                'format' => 'woff2',\n            ],\n        ],\n        'body' => [\n            [\n                'kind' => 'Heading',\n                'text' => 'Welcome, {{NAME}}',\n                'style' => [\n                    'fontFamily' => 'Inter',\n                ],\n            ],\n            [\n                'kind' => 'Text',\n                'text' => 'Your plan is {{PLAN}}.',\n            ],\n            [\n                'kind' => 'Button',\n                'text' => 'Open your account',\n                'href' => '{{URL}}',\n            ],\n        ],\n    ],\n    'variables' => [\n        'NAME' => 'Ada',\n    ],\n])",
    "java": "opensend.templates().render(Body.of(\n    \"design\", Body.of(\n        \"fonts\", List.of(\n            Body.of(\n                \"family\", \"Inter\",\n                \"fallback\", \"Helvetica, Arial, sans-serif\",\n                \"url\", \"https://cdn.example.com/fonts/inter.woff2\",\n                \"format\", \"woff2\"\n            )\n        ),\n        \"body\", List.of(\n            Body.of(\n                \"kind\", \"Heading\",\n                \"text\", \"Welcome, {{NAME}}\",\n                \"style\", Body.of(\n                    \"fontFamily\", \"Inter\"\n                )\n            ),\n            Body.of(\n                \"kind\", \"Text\",\n                \"text\", \"Your plan is {{PLAN}}.\"\n            ),\n            Body.of(\n                \"kind\", \"Button\",\n                \"text\", \"Open your account\",\n                \"href\", \"{{URL}}\"\n            )\n        )\n    ),\n    \"variables\", Body.of(\n        \"NAME\", \"Ada\"\n    )\n))",
    "dotnet": "await opensend.Templates.RenderAsync(new Body\n{\n    [\"design\"] = new Body\n    {\n        [\"fonts\"] = new[]\n        {\n            new Body\n            {\n                [\"family\"] = \"Inter\",\n                [\"fallback\"] = \"Helvetica, Arial, sans-serif\",\n                [\"url\"] = \"https://cdn.example.com/fonts/inter.woff2\",\n                [\"format\"] = \"woff2\",\n            },\n        },\n        [\"body\"] = new[]\n        {\n            new Body\n            {\n                [\"kind\"] = \"Heading\",\n                [\"text\"] = \"Welcome, {{NAME}}\",\n                [\"style\"] = new Body\n                {\n                    [\"fontFamily\"] = \"Inter\",\n                },\n            },\n            new Body\n            {\n                [\"kind\"] = \"Text\",\n                [\"text\"] = \"Your plan is {{PLAN}}.\",\n            },\n            new Body\n            {\n                [\"kind\"] = \"Button\",\n                [\"text\"] = \"Open your account\",\n                [\"href\"] = \"{{URL}}\",\n            },\n        },\n    },\n    [\"variables\"] = new Body\n    {\n        [\"NAME\"] = \"Ada\",\n    },\n})",
    "rust": "let result = opensend.templates().render(json!({\n    \"design\": {\n        \"fonts\": [\n            {\n                \"family\": \"Inter\",\n                \"fallback\": \"Helvetica, Arial, sans-serif\",\n                \"url\": \"https://cdn.example.com/fonts/inter.woff2\",\n                \"format\": \"woff2\",\n            },\n        ],\n        \"body\": [\n            {\n                \"kind\": \"Heading\",\n                \"text\": \"Welcome, {{NAME}}\",\n                \"style\": {\n                    \"fontFamily\": \"Inter\",\n                },\n            },\n            {\n                \"kind\": \"Text\",\n                \"text\": \"Your plan is {{PLAN}}.\",\n            },\n            {\n                \"kind\": \"Button\",\n                \"text\": \"Open your account\",\n                \"href\": \"{{URL}}\",\n            },\n        ],\n    },\n    \"variables\": {\n        \"NAME\": \"Ada\",\n    },\n}))?;",
    "cli": "opensend templates render \\\n  --design '{\"fonts\":[{\"family\":\"Inter\",\"fallback\":\"Helvetica, Arial, sans-serif\",\"url\":\"https://cdn.example.com/fonts/inter.woff2\",\"format\":\"woff2\"}],\"body\":[{\"kind\":\"Heading\",\"text\":\"Welcome, {{NAME}}\",\"style\":{\"fontFamily\":\"Inter\"}},{\"kind\":\"Text\",\"text\":\"Your plan is {{PLAN}}.\"},{\"kind\":\"Button\",\"text\":\"Open your account\",\"href\":\"{{URL}}\"}]}' \\\n  --variables '{\"NAME\":\"Ada\"}'",
    "mcp": "{\n  \"name\": \"templates_render\",\n  \"arguments\": {\n    \"design\": {\n      \"fonts\": [\n        {\n          \"family\": \"Inter\",\n          \"fallback\": \"Helvetica, Arial, sans-serif\",\n          \"url\": \"https://cdn.example.com/fonts/inter.woff2\",\n          \"format\": \"woff2\"\n        }\n      ],\n      \"body\": [\n        {\n          \"kind\": \"Heading\",\n          \"text\": \"Welcome, {{NAME}}\",\n          \"style\": {\n            \"fontFamily\": \"Inter\"\n          }\n        },\n        {\n          \"kind\": \"Text\",\n          \"text\": \"Your plan is {{PLAN}}.\"\n        },\n        {\n          \"kind\": \"Button\",\n          \"text\": \"Open your account\",\n          \"href\": \"{{URL}}\"\n        }\n      ]\n    },\n    \"variables\": {\n      \"NAME\": \"Ada\"\n    }\n  }\n}",
    "response": "{\n  \"html\": \"<!DOCTYPE html PUBLIC \\\"-//W3C//DTD XHTML 1.0 Transitional//EN\\\" \\\"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\\\"><html dir=\\\"ltr\\\" lang=\\\"en\\\"><head><meta content=\\\"text/html; charset=UTF-8\\\" http-equiv=\\\"Content-Type\\\"/><meta name=\\\"x-apple-disable-message-reformatting\\\"/><style>@font-face{font-family:Inter;font-style:normal;font-weight:400;font-display:swap;mso-font-alt:Helvetica;src:url(\\\"https://cdn.example.com/fonts/inter.woff2\\\") format('woff2')}</style></head><body><table border=\\\"0\\\" width=\\\"100%\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" align=\\\"center\\\"><tbody><tr><td><h1 style=\\\"font-family:Inter, Helvetica, Arial, sans-serif\\\">Welcome, Ada</h1><p style=\\\"font-size:14px;line-height:24px;margin-top:16px;margin-bottom:16px\\\">Your plan is {{PLAN}}.</p><a href=\\\"{{URL}}\\\" style=\\\"line-height:100%;text-decoration:none;display:inline-block;max-width:100%;mso-padding-alt:0px\\\" target=\\\"_blank\\\"><span><!--[if mso]><i style=\\\"mso-font-width:0%;mso-text-raise:0\\\" hidden></i><![endif]--></span><span style=\\\"max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px\\\">Open your account</span><span><!--[if mso]><i style=\\\"mso-font-width:0%\\\" hidden>&#8203;</i><![endif]--></span></a></td></tr></tbody></table></body></html>\",\n  \"text\": \"Welcome, Ada\\n\\nYour plan is {{PLAN}}.\\n\\nOpen your account {{URL}}\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_DUPLICATE: DashboardDocsSample = {
  "name": "templates.duplicate",
  "title": "Duplicate template",
  "description": "Copies a template as it is saved now into a new draft, with a free alias. The copy is not published.",
  "verb": "POST",
  "path": "/v1/templates/{id}/duplicate",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/tmpl_06/duplicate\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.templates.duplicate('tmpl_06')",
    "python": "opensend.templates.duplicate(\"tmpl_06\")",
    "ruby": "opensend.templates.duplicate(\"tmpl_06\")",
    "go": "result, err := client.Templates.Duplicate(ctx, \"tmpl_06\", nil)",
    "php": "$opensend->templates->duplicate('tmpl_06')",
    "java": "opensend.templates().duplicate(\"tmpl_06\")",
    "dotnet": "await opensend.Templates.DuplicateAsync(\"tmpl_06\")",
    "rust": "let result = opensend.templates().duplicate(\"tmpl_06\", None)?;",
    "cli": "opensend templates duplicate tmpl_06",
    "mcp": "{\n  \"name\": \"templates_duplicate\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\"\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_07\",\n  \"name\": \"Welcome email (copy)\",\n  \"alias\": \"welcome-email-copy\",\n  \"status\": \"draft\",\n  \"subject\": \"Welcome to Acme\",\n  \"html\": \"<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null,\n  \"layout\": \"start\",\n  \"variables\": [\n    \"NAME\"\n  ],\n  \"version\": 0,\n  \"publishedAt\": null,\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_VERSIONS: DashboardDocsSample = {
  "name": "templates.versions",
  "title": "List template versions",
  "description": "The versions of one template, newest first. Every publish that changes something makes one, and the last 50 are kept.",
  "verb": "GET",
  "path": "/v1/templates/{id}/versions",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/templates/tmpl_06/versions\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.versions('tmpl_06')",
    "python": "opensend.templates.versions(\"tmpl_06\")",
    "ruby": "opensend.templates.versions(\"tmpl_06\")",
    "go": "result, err := client.Templates.Versions(ctx, \"tmpl_06\", nil)",
    "php": "$opensend->templates->versions('tmpl_06')",
    "java": "opensend.templates().versions(\"tmpl_06\")",
    "dotnet": "await opensend.Templates.VersionsAsync(\"tmpl_06\")",
    "rust": "let result = opensend.templates().versions(\"tmpl_06\", None)?;",
    "cli": "opensend templates versions tmpl_06",
    "mcp": "{\n  \"name\": \"templates_versions\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"template_version\",\n      \"templateId\": \"tmpl_06\",\n      \"version\": 1,\n      \"subject\": \"Welcome to Acme\",\n      \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"live\": true\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_VERSION: DashboardDocsSample = {
  "name": "templates.version",
  "title": "Get template version",
  "description": "One version of a template with everything it holds: the subject, the HTML, the plain text, the sender, the reply address, the defaults and the design.",
  "verb": "GET",
  "path": "/v1/templates/{id}/versions/{version}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/templates/tmpl_06/versions/1\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.version('tmpl_06', {\n  version: 1,\n})",
    "python": "opensend.templates.version(\"tmpl_06\", {\n    \"version\": 1,\n})",
    "ruby": "opensend.templates.version(\"tmpl_06\", version: 1)",
    "go": "result, err := client.Templates.Version(ctx, \"tmpl_06\", &opensend.TemplatesVersionInput{\n\tVersion: 1,\n})",
    "php": "$opensend->templates->version('tmpl_06', ['version' => 1])",
    "java": "opensend.templates().version(\"tmpl_06\", Body.of(\"version\", 1))",
    "dotnet": "await opensend.Templates.VersionAsync(\"tmpl_06\", new Body { [\"version\"] = 1 })",
    "rust": "let result = opensend.templates().version(\"tmpl_06\", json!({\"version\": 1}))?;",
    "cli": "opensend templates version tmpl_06 1",
    "mcp": "{\n  \"name\": \"templates_version\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\",\n    \"version\": 1\n  }\n}",
    "response": "{\n  \"object\": \"template_version\",\n  \"templateId\": \"tmpl_06\",\n  \"version\": 1,\n  \"subject\": \"Welcome to Acme\",\n  \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"live\": true,\n  \"html\": \"<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_RESTORE: DashboardDocsSample = {
  "name": "templates.restore",
  "title": "Restore template version",
  "description": "Copies a version back into the template as the copy you edit. What is published keeps being sent until you publish again.",
  "verb": "POST",
  "path": "/v1/templates/{id}/versions/{version}/restore",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/templates/tmpl_06/versions/1/restore\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.templates.restore('tmpl_06', {\n  version: 1,\n})",
    "python": "opensend.templates.restore(\"tmpl_06\", {\n    \"version\": 1,\n})",
    "ruby": "opensend.templates.restore(\"tmpl_06\", version: 1)",
    "go": "result, err := client.Templates.Restore(ctx, \"tmpl_06\", &opensend.TemplatesRestoreInput{\n\tVersion: 1,\n})",
    "php": "$opensend->templates->restore('tmpl_06', ['version' => 1])",
    "java": "opensend.templates().restore(\"tmpl_06\", Body.of(\"version\", 1))",
    "dotnet": "await opensend.Templates.RestoreAsync(\"tmpl_06\", new Body { [\"version\"] = 1 })",
    "rust": "let result = opensend.templates().restore(\"tmpl_06\", json!({\"version\": 1}))?;",
    "cli": "opensend templates restore tmpl_06 1",
    "mcp": "{\n  \"name\": \"templates_restore\",\n  \"arguments\": {\n    \"id\": \"tmpl_06\",\n    \"version\": 1\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_06\",\n  \"name\": \"Welcome email\",\n  \"alias\": \"welcome-email\",\n  \"status\": \"published\",\n  \"subject\": \"Welcome to Acme\",\n  \"html\": \"<h1>Welcome, {{NAME}}</h1><p>Here is how to get started.</p>\",\n  \"text\": null,\n  \"from\": \"\",\n  \"replyTo\": \"\",\n  \"defaults\": {},\n  \"design\": null,\n  \"layout\": \"start\",\n  \"variables\": [\n    \"NAME\"\n  ],\n  \"version\": 1,\n  \"publishedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"changed\": false,\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T07:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_REMOVE: DashboardDocsSample = {
  "name": "templates.remove",
  "title": "Delete template",
  "description": "Deletes a template and its versions. Emails already sent with it keep their content. A send that names it is refused with `template_missing`, and an automation that sends it pauses when a run reaches that step.",
  "verb": "DELETE",
  "path": "/v1/templates/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/templates/tmpl_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.remove('tmpl_01')",
    "python": "opensend.templates.remove(\"tmpl_01\")",
    "ruby": "opensend.templates.remove(\"tmpl_01\")",
    "go": "result, err := client.Templates.Remove(ctx, \"tmpl_01\")",
    "php": "$opensend->templates->remove('tmpl_01')",
    "java": "opensend.templates().remove(\"tmpl_01\")",
    "dotnet": "await opensend.Templates.RemoveAsync(\"tmpl_01\")",
    "rust": "let result = opensend.templates().remove(\"tmpl_01\")?;",
    "cli": "opensend templates remove tmpl_01 --yes",
    "mcp": "{\n  \"name\": \"templates_remove\",\n  \"arguments\": {\n    \"id\": \"tmpl_01\"\n  }\n}",
    "response": "{\n  \"object\": \"template\",\n  \"id\": \"tmpl_01\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_STARTERS: DashboardDocsSample = {
  "name": "templates.starters",
  "title": "List template starters",
  "description": "The ready-made templates a new template or broadcast can start from, by kind and search. Each has a name, what it is for, the subject it starts with and the looks it can be drawn in. Its variables and its message come with `templates.starter`.",
  "verb": "GET",
  "path": "/v1/template-starters",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/template-starters?category=marketing\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.starters({\n  category: 'marketing',\n})",
    "python": "opensend.templates.starters({\n    \"category\": \"marketing\",\n})",
    "ruby": "opensend.templates.starters(category: \"marketing\")",
    "go": "result, err := client.Templates.Starters(ctx, &opensend.TemplatesStartersInput{\n\tCategory: opensend.String(\"marketing\"),\n})",
    "php": "$opensend->templates->starters(['category' => 'marketing'])",
    "java": "opensend.templates().starters(Body.of(\"category\", \"marketing\"))",
    "dotnet": "await opensend.Templates.StartersAsync(new Body { [\"category\"] = \"marketing\" })",
    "rust": "let result = opensend.templates().starters(json!({\"category\": \"marketing\"}))?;",
    "cli": "opensend templates starters --category marketing",
    "mcp": "{\n  \"name\": \"templates_starters\",\n  \"arguments\": {\n    \"category\": \"marketing\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"newsletter\",\n      \"name\": \"Newsletter\",\n      \"description\": \"One lead story with a picture, three short ones with a link each, and the unsubscribe link.\",\n      \"category\": \"marketing\",\n      \"subject\": \"{{headline}}\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"classic\"\n    },\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"product-announcement\",\n      \"name\": \"Product announcement\",\n      \"description\": \"A release note with a cover picture, a headline, three numbered changes and a link to the full entry.\",\n      \"category\": \"marketing\",\n      \"subject\": \"{{releaseLabel}}: {{headline}}\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"minimal\"\n    },\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"abandoned-cart\",\n      \"name\": \"Abandoned cart\",\n      \"description\": \"Shows a shopper what is still in the cart, with the prices, the total and a button to finish.\",\n      \"category\": \"marketing\",\n      \"subject\": \"You left something in your cart\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"bold\"\n    },\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"win-back\",\n      \"name\": \"Win-back\",\n      \"description\": \"Writes to a customer who has not been back for a while: what is new, and a code with its last day.\",\n      \"category\": \"marketing\",\n      \"subject\": \"It has been a while\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"soft\"\n    },\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"announcement\",\n      \"name\": \"Announcement\",\n      \"description\": \"A note from the founder: your logo up top, a personal hello, one message and one call to action.\",\n      \"category\": \"marketing\",\n      \"subject\": \"{{headline}}\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"minimal\"\n    },\n    {\n      \"object\": \"template_starter\",\n      \"id\": \"waitlist-invite\",\n      \"name\": \"Waitlist invitation\",\n      \"description\": \"Tells somebody on a waitlist that a place is free, with one button and the last day to claim it.\",\n      \"category\": \"marketing\",\n      \"subject\": \"Your {{productName}} invitation is ready\",\n      \"styles\": [\n        \"minimal\",\n        \"modern\",\n        \"bold\",\n        \"classic\",\n        \"dark\",\n        \"soft\"\n      ],\n      \"defaultStyle\": \"minimal\"\n    }\n  ],\n  \"total\": 6,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_TEMPLATES_STARTER: DashboardDocsSample = {
  "name": "templates.starter",
  "title": "Get template starter",
  "description": "One ready-made template drawn in one of its looks: its blocks with their colours for dark mode, the defaults of its variables, and the HTML and the plain text it makes with those defaults filled in. Nothing is saved. To make a template from it, pass its id as `starter` to `templates.create`, or to `broadcasts.create` for a broadcast.",
  "verb": "GET",
  "path": "/v1/template-starters/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/template-starters/verify-code?style=modern\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.templates.starter('verify-code', {\n  style: 'modern',\n})",
    "python": "opensend.templates.starter(\"verify-code\", {\n    \"style\": \"modern\",\n})",
    "ruby": "opensend.templates.starter(\"verify-code\", style: \"modern\")",
    "go": "result, err := client.Templates.Starter(ctx, \"verify-code\", &opensend.TemplatesStarterInput{\n\tStyle: opensend.String(\"modern\"),\n})",
    "php": "$opensend->templates->starter('verify-code', ['style' => 'modern'])",
    "java": "opensend.templates().starter(\"verify-code\", Body.of(\"style\", \"modern\"))",
    "dotnet": "await opensend.Templates.StarterAsync(\"verify-code\", new Body\n{\n    [\"style\"] = \"modern\",\n})",
    "rust": "let result = opensend.templates().starter(\"verify-code\", json!({\n    \"style\": \"modern\",\n}))?;",
    "cli": "opensend templates starter verify-code --style modern",
    "mcp": "{\n  \"name\": \"templates_starter\",\n  \"arguments\": {\n    \"id\": \"verify-code\",\n    \"style\": \"modern\"\n  }\n}",
    "response": "{\n  \"object\": \"template_starter\",\n  \"id\": \"verify-code\",\n  \"name\": \"Verification code\",\n  \"description\": \"A one-time code, set large enough to read off a second screen.\",\n  \"category\": \"account\",\n  \"subject\": \"Your {{productName}} verification code\",\n  \"styles\": [\n    \"minimal\",\n    \"modern\",\n    \"bold\",\n    \"classic\",\n    \"dark\",\n    \"soft\"\n  ],\n  \"defaultStyle\": \"minimal\",\n  \"variables\": [\n    {\n      \"name\": \"productName\",\n      \"label\": \"Product name\",\n      \"kind\": \"text\",\n      \"default\": null\n    },\n    {\n      \"name\": \"code\",\n      \"label\": \"The code\",\n      \"kind\": \"text\",\n      \"default\": null\n    },\n    {\n      \"name\": \"expiryMinutes\",\n      \"label\": \"Expires in (minutes)\",\n      \"kind\": \"text\",\n      \"default\": \"10\"\n    },\n    {\n      \"name\": \"footerNote\",\n      \"label\": \"Footer note\",\n      \"kind\": \"text\",\n      \"default\": \"You are receiving this because somebody asked to sign in.\"\n    }\n  ],\n  \"style\": \"modern\",\n  \"design\": {\n    \"preview\": \"Your {{productName}} verification code\",\n    \"style\": {\n      \"backgroundColor\": \"#F2F1ED\",\n      \"padding\": \"40px 12px 48px\",\n      \"color\": \"#3F434A\",\n      \"fontFamily\": \"Inter, Helvetica, Arial, sans-serif\",\n      \"fontSize\": \"15px\",\n      \"lineHeight\": \"24px\"\n    },\n    \"dark\": {\n      \"color\": \"#C4C7CC\",\n      \"backgroundColor\": \"#121210\"\n    },\n    \"fonts\": [\n      {\n        \"family\": \"Inter\",\n        \"fallback\": \"Helvetica, Arial, sans-serif\",\n        \"url\": \"https://opensend.sh/fonts/inter.woff2\",\n        \"format\": \"woff2\",\n        \"weight\": \"100 900\"\n      }\n    ],\n    \"body\": [\n      {\n        \"kind\": \"Container\",\n        \"id\": \"card\",\n        \"style\": {\n          \"width\": \"100%\",\n          \"maxWidth\": \"600px\",\n          \"backgroundColor\": \"#FFFFFF\",\n          \"borderCollapse\": \"separate\",\n          \"border\": \"1px solid #E4E2DC\",\n          \"borderRadius\": \"14px\"\n        },\n        \"dark\": {\n          \"backgroundColor\": \"#1C1C1A\",\n          \"borderColor\": \"#2F2E2B\"\n        },\n        \"children\": [\n          {\n            \"kind\": \"Row\",\n            \"id\": \"headline-row\",\n            \"children\": [\n              {\n                \"kind\": \"Column\",\n                \"style\": {\n                  \"padding\": \"20px 32px 0px\",\n                  \"textAlign\": \"left\"\n                },\n                \"align\": \"left\",\n                \"id\": \"headline-col\",\n                \"children\": [\n                  {\n                    \"kind\": \"Heading\",\n                    \"style\": {\n                      \"color\": \"#16181D\",\n                      \"fontFamily\": \"Inter, Helvetica, Arial, sans-serif\",\n                      \"fontSize\": \"26px\",\n                      \"fontWeight\": \"600\",\n                      \"letterSpacing\": \"-0.02em\",\n                      \"lineHeight\": \"32px\",\n                      \"textAlign\": \"left\",\n                      \"margin\": \"0\"\n                    },\n                    \"dark\": {\n                      \"color\": \"#F1F2F4\"\n                    },\n                    \"text\": \"Confirm your email\",\n                    \"as\": \"h1\",\n                    \"id\": \"headline\"\n                  }\n                ]\n              }\n            ]\n          },\n          {\n            \"kind\": \"Row\",\n            \"id\": \"content\",\n            \"children\": [\n              {\n                \"kind\": \"Column\",\n                \"style\": {\n                  \"padding\": \"12px 32px 12px\",\n                  \"textAlign\": \"left\"\n                },\n                \"align\": \"left\",\n                \"id\": \"content-col\",\n                \"children\": [\n                  {\n                    \"kind\": \"Text\",\n                    \"style\": {\n                      \"color\": \"#16181D\",\n                      \"fontFamily\": \"Inter, Helvetica, Arial, sans-serif\",\n                      \"fontSize\": \"17px\",\n                      \"lineHeight\": \"27px\",\n                      \"textAlign\": \"left\",\n                      \"margin\": \"0 0 20px\"\n                    },\n                    \"dark\": {\n                      \"color\": \"#F1F2F4\"\n                    },\n                    \"text\": \"Enter this code to finish signing in to {{productName}}. It expires in {{expiryMinutes}} minutes.\",\n                    \"id\": \"lede\"\n                  },\n                  {\n                    \"kind\": \"Row\",\n                    \"style\": {\n                      \"marginTop\": \"8px\",\n                      \"marginBottom\": \"24px\"\n                    },\n                    \"id\": \"code\",\n                    \"children\": [\n                      {\n                        \"kind\": \"Column\",\n                        \"style\": {\n                          \"backgroundColor\": \"#F6F5F1\",\n                          \"borderRadius\": \"10px\",\n                          \"padding\": \"22px 18px\",\n                          \"textAlign\": \"center\"\n                        },\n                        \"align\": \"center\",\n                        \"dark\": {\n                          \"backgroundColor\": \"#252523\"\n                        },\n                        \"id\": \"code-cell\",\n                        \"children\": [\n                          {\n                            \"kind\": \"Text\",\n                            \"style\": {\n                              \"color\": \"#16181D\",\n                              \"fontFamily\": \"'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace\",\n                              \"fontSize\": \"32px\",\n                              \"fontWeight\": \"600\",\n                              \"letterSpacing\": \"0.32em\",\n                              \"lineHeight\": \"40px\",\n                              \"textAlign\": \"center\",\n                              \"margin\": \"0\"\n                            },\n                            \"dark\": {\n                              \"color\": \"#F1F2F4\"\n                            },\n                            \"text\": \"{{code}}\",\n                            \"id\": \"code-value\"\n                          }\n                        ]\n                      }\n                    ]\n                  },\n                  {\n                    \"kind\": \"Text\",\n                    \"style\": {\n                      \"color\": \"#62656C\",\n                      \"fontFamily\": \"Inter, Helvetica, Arial, sans-serif\",\n                      \"fontSize\": \"13px\",\n                      \"lineHeight\": \"20px\",\n                      \"textAlign\": \"left\",\n                      \"margin\": \"0 0 16px\"\n                    },\n                    \"dark\": {\n                      \"color\": \"#9B9EA5\"\n                    },\n                    \"text\": \"If you did not ask for this, nothing has happened yet and you can ignore this message, because the code is useless on its own.\",\n                    \"id\": \"ignore\"\n                  }\n                ]\n              }\n            ]\n          }\n        ]\n      },\n      {\n        \"kind\": \"Container\",\n        \"id\": \"footer\",\n        \"style\": {\n          \"width\": \"100%\",\n          \"maxWidth\": \"600px\"\n        },\n        \"children\": [\n          {\n            \"kind\": \"Row\",\n            \"id\": \"footer-row\",\n            \"children\": [\n              {\n                \"kind\": \"Column\",\n                \"style\": {\n                  \"padding\": \"24px 32px 0\",\n                  \"textAlign\": \"left\"\n                },\n                \"align\": \"left\",\n                \"id\": \"footer-col\",\n                \"children\": [\n                  {\n                    \"kind\": \"Text\",\n                    \"style\": {\n                      \"color\": \"#62656C\",\n                      \"fontFamily\": \"Inter, Helvetica, Arial, sans-serif\",\n                      \"fontSize\": \"12px\",\n                      \"lineHeight\": \"18px\",\n                      \"textAlign\": \"left\",\n                      \"margin\": \"0\"\n                    },\n                    \"dark\": {\n                      \"color\": \"#9B9EA5\"\n                    },\n                    \"text\": \"{{footerNote}}\",\n                    \"id\": \"footer-note\"\n                  }\n                ]\n              }\n            ]\n          }\n        ]\n      }\n    ]\n  },\n  \"defaults\": {\n    \"expiryMinutes\": \"10\",\n    \"footerNote\": \"You are receiving this because somebody asked to sign in.\"\n  },\n  \"html\": \"<!DOCTYPE html PUBLIC \\\"-//W3C//DTD XHTML 1.0 Transitional//EN\\\" \\\"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\\\"><html dir=\\\"ltr\\\" lang=\\\"en\\\"><head><meta content=\\\"text/html; charset=UTF-8\\\" http-equiv=\\\"Content-Type\\\"/><meta name=\\\"x-apple-disable-message-reformatting\\\"/><meta name=\\\"color-scheme\\\" content=\\\"light dark\\\"/><meta name=\\\"supported-color-schemes\\\" content=\\\"light dark\\\"/><style>@media (prefers-color-scheme: dark){.r-body,.r-body>table>tbody>tr>td{background-color:#121210!important}.r-page{color:#C4C7CC!important;background-color:#121210!important}.r-card{background-color:#1C1C1A!important;border-color:#2F2E2B!important}.r-headline{color:#F1F2F4!important}.r-lede{color:#F1F2F4!important}.r-code-cell{background-color:#252523!important}.r-code-value{color:#F1F2F4!important}.r-ignore{color:#9B9EA5!important}.r-footer-note{color:#9B9EA5!important}}</style></head><body class=\\\"r-body\\\" style=\\\"background-color:#F2F1ED\\\"><div style=\\\"display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0\\\" data-skip-in-text=\\\"true\\\">Your {{productName}} verification code<div> ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿ ‌​‍‎‏﻿</div></div><table border=\\\"0\\\" width=\\\"100%\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" align=\\\"center\\\"><tbody><tr><td style=\\\"background-color:#F2F1ED\\\"><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" class=\\\"r-page\\\" style=\\\"background-color:#F2F1ED;padding:40px 12px 48px;color:#3F434A;font-family:Inter, Helvetica, Arial, sans-serif;font-size:15px;line-height:24px\\\"><tbody><tr><td><table align=\\\"center\\\" width=\\\"100%\\\" class=\\\"r-card\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" style=\\\"max-width:600px;width:100%;background-color:#FFFFFF;border-collapse:separate;border:1px solid #E4E2DC;border-radius:14px\\\"><tbody><tr style=\\\"width:100%\\\"><td><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\"><tbody style=\\\"width:100%\\\"><tr style=\\\"width:100%\\\"><td align=\\\"left\\\" data-id=\\\"__react-email-column\\\" style=\\\"padding:20px 32px 0px;text-align:left\\\"><h1 class=\\\"r-headline\\\" style=\\\"font-family:Inter, Helvetica, Arial, sans-serif;color:#16181D;font-size:26px;font-weight:600;letter-spacing:-0.02em;line-height:32px;text-align:left;margin:0\\\">Confirm your email</h1></td></tr></tbody></table><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\"><tbody style=\\\"width:100%\\\"><tr style=\\\"width:100%\\\"><td align=\\\"left\\\" data-id=\\\"__react-email-column\\\" style=\\\"padding:12px 32px 12px;text-align:left\\\"><p class=\\\"r-lede\\\" style=\\\"font-size:17px;line-height:27px;font-family:Inter, Helvetica, Arial, sans-serif;color:#16181D;text-align:left;margin:0 0 20px;margin-top:0;margin-right:0;margin-bottom:20px;margin-left:0\\\">Enter this code to finish signing in to {{productName}}. It expires in 10 minutes.</p><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" style=\\\"margin-top:8px;margin-bottom:24px\\\"><tbody style=\\\"width:100%\\\"><tr style=\\\"width:100%\\\"><td align=\\\"center\\\" class=\\\"r-code-cell\\\" data-id=\\\"__react-email-column\\\" style=\\\"background-color:#F6F5F1;border-radius:10px;padding:22px 18px;text-align:center\\\"><p class=\\\"r-code-value\\\" style=\\\"font-size:32px;line-height:40px;font-family:&#x27;SFMono-Regular&#x27;, Menlo, Consolas, &#x27;Liberation Mono&#x27;, monospace;color:#16181D;font-weight:600;letter-spacing:0.32em;text-align:center;margin:0;margin-top:0;margin-bottom:0;margin-left:0;margin-right:0\\\">{{code}}</p></td></tr></tbody></table><p class=\\\"r-ignore\\\" style=\\\"font-size:13px;line-height:20px;font-family:Inter, Helvetica, Arial, sans-serif;color:#62656C;text-align:left;margin:0 0 16px;margin-top:0;margin-right:0;margin-bottom:16px;margin-left:0\\\">If you did not ask for this, nothing has happened yet and you can ignore this message, because the code is useless on its own.</p></td></tr></tbody></table></td></tr></tbody></table><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\" style=\\\"max-width:600px;width:100%\\\"><tbody><tr style=\\\"width:100%\\\"><td><table align=\\\"center\\\" width=\\\"100%\\\" border=\\\"0\\\" cellPadding=\\\"0\\\" cellSpacing=\\\"0\\\" role=\\\"presentation\\\"><tbody style=\\\"width:100%\\\"><tr style=\\\"width:100%\\\"><td align=\\\"left\\\" data-id=\\\"__react-email-column\\\" style=\\\"padding:24px 32px 0;text-align:left\\\"><p class=\\\"r-footer-note\\\" style=\\\"font-size:12px;line-height:18px;font-family:Inter, Helvetica, Arial, sans-serif;color:#62656C;text-align:left;margin:0;margin-top:0;margin-bottom:0;margin-left:0;margin-right:0\\\">You are receiving this because somebody asked to sign in.</p></td></tr></tbody></table></td></tr></tbody></table></td></tr></tbody></table></td></tr></tbody></table></body></html>\",\n  \"text\": \"Confirm your email\\n\\nEnter this code to finish signing in to {{productName}}. It expires in 10 minutes.\\n\\n{{code}}\\n\\nIf you did not ask for this, nothing has happened yet and you can ignore this message, because the code is useless on its own.\\n\\nYou are receiving this because somebody asked to sign in.\"\n}"
  }
}
