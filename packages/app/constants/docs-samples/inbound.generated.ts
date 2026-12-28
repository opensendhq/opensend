import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_INBOUND_LIST: DashboardDocsSample = {
  "name": "inbound.list",
  "title": "List received emails",
  "description": "The mail that arrived at the domains of the workspace, newest first. A test key may not read it.",
  "verb": "GET",
  "path": "/v1/inbound",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inbound?domain=mail.example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inbound.list({\n  domain: 'mail.example.com',\n})",
    "python": "opensend.inbound.list({\n    \"domain\": \"mail.example.com\",\n})",
    "ruby": "opensend.inbound.list(domain: \"mail.example.com\")",
    "go": "result, err := client.Inbound.List(ctx, &opensend.InboundListInput{\n\tDomain: opensend.String(\"mail.example.com\"),\n})",
    "php": "$opensend->inbound->list(['domain' => 'mail.example.com'])",
    "java": "opensend.inbound().list(Body.of(\"domain\", \"mail.example.com\"))",
    "dotnet": "await opensend.Inbound.ListAsync(new Body { [\"domain\"] = \"mail.example.com\" })",
    "rust": "let result = opensend.inbound().list(json!({\"domain\": \"mail.example.com\"}))?;",
    "cli": "opensend inbound list --domain mail.example.com",
    "mcp": "{\n  \"name\": \"inbound_list\",\n  \"arguments\": {\n    \"domain\": \"mail.example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"inbound_email\",\n      \"id\": \"in_01\",\n      \"from\": \"grace@customer.example\",\n      \"fromName\": \"Grace Hopper\",\n      \"to\": \"support@mail.example.com\",\n      \"subject\": \"A question about my invoice\",\n      \"domain\": \"mail.example.com\",\n      \"spam\": false,\n      \"senderCheck\": null,\n      \"size\": 48920,\n      \"attachments\": 1,\n      \"files\": [\n        {\n          \"id\": \"att_01_0\",\n          \"filename\": \"invoice-october.pdf\",\n          \"mimeType\": \"application/pdf\",\n          \"size\": 41213,\n          \"state\": \"stored\",\n          \"reason\": null,\n          \"contentId\": null,\n          \"disposition\": null\n        }\n      ],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_INBOUND_GET: DashboardDocsSample = {
  "name": "inbound.get",
  "title": "Retrieve received email",
  "description": "One received email with its text, its HTML and its attached files. A test key may not read it.",
  "verb": "GET",
  "path": "/v1/inbound/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inbound/in_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inbound.get('in_01')",
    "python": "opensend.inbound.get(\"in_01\")",
    "ruby": "opensend.inbound.get(\"in_01\")",
    "go": "result, err := client.Inbound.Get(ctx, \"in_01\")",
    "php": "$opensend->inbound->get('in_01')",
    "java": "opensend.inbound().get(\"in_01\")",
    "dotnet": "await opensend.Inbound.GetAsync(\"in_01\")",
    "rust": "let result = opensend.inbound().get(\"in_01\")?;",
    "cli": "opensend inbound get in_01",
    "mcp": "{\n  \"name\": \"inbound_get\",\n  \"arguments\": {\n    \"id\": \"in_01\"\n  }\n}",
    "response": "{\n  \"object\": \"inbound_email\",\n  \"id\": \"in_01\",\n  \"from\": \"grace@customer.example\",\n  \"fromName\": \"Grace Hopper\",\n  \"to\": \"support@mail.example.com\",\n  \"subject\": \"A question about my invoice\",\n  \"domain\": \"mail.example.com\",\n  \"spam\": false,\n  \"senderCheck\": null,\n  \"size\": 48920,\n  \"attachments\": 1,\n  \"files\": [\n    {\n      \"id\": \"att_01_0\",\n      \"filename\": \"invoice-october.pdf\",\n      \"mimeType\": \"application/pdf\",\n      \"size\": 41213,\n      \"state\": \"stored\",\n      \"reason\": null,\n      \"contentId\": null,\n      \"disposition\": null\n    }\n  ],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"text\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n  \"html\": \"<p>Hello, could you send the invoice for November again?</p><p>Thanks, Grace</p>\",\n  \"truncated\": false,\n  \"bodyReason\": null,\n  \"messageId\": \"<b7f1c2d4@mail.customer.example>\",\n  \"threadId\": \"thr_01\"\n}"
  }
}

export const DOCS_SAMPLE_INBOUND_ATTACHMENTS: DashboardDocsSample = {
  "name": "inbound.attachments",
  "title": "List attachments",
  "description": "The files attached to one received email: the name, the type, the size and the state of each, and the links to each one that is stored. A link needs no key and works for 60 minutes, so it can be handed on. A test key may not read them.",
  "verb": "GET",
  "path": "/v1/inbound/{id}/attachments",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inbound/in_01/attachments\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inbound.attachments('in_01')",
    "python": "opensend.inbound.attachments(\"in_01\")",
    "ruby": "opensend.inbound.attachments(\"in_01\")",
    "go": "result, err := client.Inbound.Attachments(ctx, \"in_01\")",
    "php": "$opensend->inbound->attachments('in_01')",
    "java": "opensend.inbound().attachments(\"in_01\")",
    "dotnet": "await opensend.Inbound.AttachmentsAsync(\"in_01\")",
    "rust": "let result = opensend.inbound().attachments(\"in_01\")?;",
    "cli": "opensend inbound attachments in_01",
    "mcp": "{\n  \"name\": \"inbound_attachments\",\n  \"arguments\": {\n    \"id\": \"in_01\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"attachment\",\n      \"id\": \"att_01_0\",\n      \"filename\": \"invoice-october.pdf\",\n      \"mimeType\": \"application/pdf\",\n      \"size\": 41213,\n      \"state\": \"stored\",\n      \"reason\": null,\n      \"contentId\": null,\n      \"disposition\": null,\n      \"downloadUrl\": \"https://api.opensend.sh/v1/downloads/ws_demo.in_01.att_01_0.1795775400000.a522ddcd3c0f3ddd8849418a3e55088f497556a531cfffcd0c169790743be839\",\n      \"inlineUrl\": null,\n      \"expiresAt\": \"2026-11-27T10:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_INBOUND_ATTACHMENT: DashboardDocsSample = {
  "name": "inbound.attachment",
  "title": "Retrieve attachment",
  "description": "One file of a received email, with a link that downloads it while it is stored. The link needs no key and works for 60 minutes. A test key may not read it.",
  "verb": "GET",
  "path": "/v1/inbound/{id}/attachments/{attachment}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/inbound/in_01/attachments/att_01_0\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inbound.attachment('in_01', {\n  attachment: 'att_01_0',\n})",
    "python": "opensend.inbound.attachment(\"in_01\", {\n    \"attachment\": \"att_01_0\",\n})",
    "ruby": "opensend.inbound.attachment(\"in_01\", attachment: \"att_01_0\")",
    "go": "result, err := client.Inbound.Attachment(ctx, \"in_01\", &opensend.InboundAttachmentInput{\n\tAttachment: \"att_01_0\",\n})",
    "php": "$opensend->inbound->attachment('in_01', ['attachment' => 'att_01_0'])",
    "java": "opensend.inbound().attachment(\"in_01\", Body.of(\"attachment\", \"att_01_0\"))",
    "dotnet": "await opensend.Inbound.AttachmentAsync(\"in_01\", new Body\n{\n    [\"attachment\"] = \"att_01_0\",\n})",
    "rust": "let result = opensend.inbound().attachment(\"in_01\", json!({\n    \"attachment\": \"att_01_0\",\n}))?;",
    "cli": "opensend inbound attachment in_01 att_01_0",
    "mcp": "{\n  \"name\": \"inbound_attachment\",\n  \"arguments\": {\n    \"id\": \"in_01\",\n    \"attachment\": \"att_01_0\"\n  }\n}",
    "response": "{\n  \"object\": \"attachment\",\n  \"id\": \"att_01_0\",\n  \"filename\": \"invoice-october.pdf\",\n  \"mimeType\": \"application/pdf\",\n  \"size\": 41213,\n  \"state\": \"stored\",\n  \"reason\": null,\n  \"contentId\": null,\n  \"disposition\": null,\n  \"downloadUrl\": \"https://api.opensend.sh/v1/downloads/ws_demo.in_01.att_01_0.1795775400000.a522ddcd3c0f3ddd8849418a3e55088f497556a531cfffcd0c169790743be839\",\n  \"inlineUrl\": null,\n  \"expiresAt\": \"2026-11-27T10:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_INBOUND_UPDATE: DashboardDocsSample = {
  "name": "inbound.update",
  "title": "Delete attachments",
  "description": "Deletes files of one received email and frees the storage they took. The email stays, and each file stays in its list with the state `removed`. A file named twice, or deleted before, changes nothing. A test key may not.",
  "verb": "PATCH",
  "path": "/v1/inbound/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/inbound/in_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"removeAttachments\": [\n    \"att_01_0\"\n  ]\n}'",
    "sdk": "await opensend.inbound.update('in_01', {\n  removeAttachments: ['att_01_0'],\n})",
    "python": "opensend.inbound.update(\"in_01\", {\n    \"removeAttachments\": [\"att_01_0\"],\n})",
    "ruby": "opensend.inbound.update(\"in_01\", removeAttachments: [\"att_01_0\"])",
    "go": "result, err := client.Inbound.Update(ctx, \"in_01\", &opensend.InboundUpdateInput{\n\tRemoveAttachments: []string{\"att_01_0\"},\n})",
    "php": "$opensend->inbound->update('in_01', ['removeAttachments' => ['att_01_0']])",
    "java": "opensend.inbound().update(\"in_01\", Body.of(\n    \"removeAttachments\", List.of(\"att_01_0\")\n))",
    "dotnet": "await opensend.Inbound.UpdateAsync(\"in_01\", new Body\n{\n    [\"removeAttachments\"] = new[] { \"att_01_0\" },\n})",
    "rust": "let result = opensend.inbound().update(\"in_01\", json!({\n    \"removeAttachments\": [\"att_01_0\"],\n}))?;",
    "cli": "opensend inbound update in_01 --remove-attachments att_01_0 --yes",
    "mcp": "{\n  \"name\": \"inbound_update\",\n  \"arguments\": {\n    \"id\": \"in_01\",\n    \"removeAttachments\": [\n      \"att_01_0\"\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"inbound_email\",\n  \"id\": \"in_01\",\n  \"from\": \"grace@customer.example\",\n  \"fromName\": \"Grace Hopper\",\n  \"to\": \"support@mail.example.com\",\n  \"subject\": \"A question about my invoice\",\n  \"domain\": \"mail.example.com\",\n  \"spam\": false,\n  \"senderCheck\": null,\n  \"size\": 48920,\n  \"attachments\": 1,\n  \"files\": [\n    {\n      \"id\": \"att_01_0\",\n      \"filename\": \"invoice-october.pdf\",\n      \"mimeType\": \"application/pdf\",\n      \"size\": 41213,\n      \"state\": \"removed\",\n      \"reason\": \"It was deleted.\",\n      \"contentId\": null,\n      \"disposition\": null\n    }\n  ],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"text\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n  \"html\": \"<p>Hello, could you send the invoice for November again?</p><p>Thanks, Grace</p>\",\n  \"truncated\": false,\n  \"bodyReason\": null,\n  \"messageId\": \"<b7f1c2d4@mail.customer.example>\"\n}"
  }
}

export const DOCS_SAMPLE_INBOUND_REMOVE: DashboardDocsSample = {
  "name": "inbound.remove",
  "title": "Delete received email",
  "description": "Deletes one received email with every file of it that is stored, and frees the storage they took. Nothing deletes received mail by itself. It still counts toward the received emails of its month. A test key may not.",
  "verb": "DELETE",
  "path": "/v1/inbound/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/inbound/in_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.inbound.remove('in_01')",
    "python": "opensend.inbound.remove(\"in_01\")",
    "ruby": "opensend.inbound.remove(\"in_01\")",
    "go": "result, err := client.Inbound.Remove(ctx, \"in_01\")",
    "php": "$opensend->inbound->remove('in_01')",
    "java": "opensend.inbound().remove(\"in_01\")",
    "dotnet": "await opensend.Inbound.RemoveAsync(\"in_01\")",
    "rust": "let result = opensend.inbound().remove(\"in_01\")?;",
    "cli": "opensend inbound remove in_01 --yes",
    "mcp": "{\n  \"name\": \"inbound_remove\",\n  \"arguments\": {\n    \"id\": \"in_01\"\n  }\n}",
    "response": "{\n  \"object\": \"inbound_email\",\n  \"id\": \"in_01\",\n  \"deleted\": true\n}"
  }
}
