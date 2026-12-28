import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_DRAFTS_CREATE: DashboardDocsSample = {
  "name": "drafts.create",
  "title": "Create draft",
  "description": "Writes an email for your team to look at before it is sent: a new one from an inbox, or an answer or a forward of an email in a thread. An email has one unsent reply at a time, so when somebody started it you get theirs back, unchanged.",
  "verb": "POST",
  "path": "/v1/drafts",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/drafts\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"inbox\": \"inb_01\",\n  \"to\": \"ada@example.com\",\n  \"subject\": \"Your invoice for December\",\n  \"text\": \"Hello Ada, the invoice for December is attached to your account.\"\n}'",
    "sdk": "await opensend.drafts.create({\n  inbox: 'inb_01',\n  to: 'ada@example.com',\n  subject: 'Your invoice for December',\n  text: 'Hello Ada, the invoice for December is attached to your account.',\n})",
    "python": "opensend.drafts.create({\n    \"inbox\": \"inb_01\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your invoice for December\",\n    \"text\": \"Hello Ada, the invoice for December is attached to your account.\",\n})",
    "ruby": "opensend.drafts.create(\n  inbox: \"inb_01\",\n  to: \"ada@example.com\",\n  subject: \"Your invoice for December\",\n  text: \"Hello Ada, the invoice for December is attached to your account.\",\n)",
    "go": "result, err := client.Drafts.Create(ctx, &opensend.DraftsCreateInput{\n\tInbox:   opensend.String(\"inb_01\"),\n\tTo:      \"ada@example.com\",\n\tSubject: opensend.String(\"Your invoice for December\"),\n\tText:    opensend.String(\"Hello Ada, the invoice for December is attached to your account.\"),\n})",
    "php": "$opensend->drafts->create([\n    'inbox' => 'inb_01',\n    'to' => 'ada@example.com',\n    'subject' => 'Your invoice for December',\n    'text' => 'Hello Ada, the invoice for December is attached to your account.',\n])",
    "java": "opensend.drafts().create(Body.of(\n    \"inbox\", \"inb_01\",\n    \"to\", \"ada@example.com\",\n    \"subject\", \"Your invoice for December\",\n    \"text\", \"Hello Ada, the invoice for December is attached to your account.\"\n))",
    "dotnet": "await opensend.Drafts.CreateAsync(new Body\n{\n    [\"inbox\"] = \"inb_01\",\n    [\"to\"] = \"ada@example.com\",\n    [\"subject\"] = \"Your invoice for December\",\n    [\"text\"] = \"Hello Ada, the invoice for December is attached to your account.\",\n})",
    "rust": "let result = opensend.drafts().create(json!({\n    \"inbox\": \"inb_01\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your invoice for December\",\n    \"text\": \"Hello Ada, the invoice for December is attached to your account.\",\n}))?;",
    "cli": "opensend drafts create \\\n  --inbox inb_01 \\\n  --to ada@example.com \\\n  --subject 'Your invoice for December' \\\n  --text 'Hello Ada, the invoice for December is attached to your account.'",
    "mcp": "{\n  \"name\": \"drafts_create\",\n  \"arguments\": {\n    \"inbox\": \"inb_01\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your invoice for December\",\n    \"text\": \"Hello Ada, the invoice for December is attached to your account.\"\n  }\n}",
    "response": "{\n  \"object\": \"draft\",\n  \"id\": \"dft_02\",\n  \"inboxId\": \"inb_01\",\n  \"threadId\": null,\n  \"emailId\": null,\n  \"kind\": \"new\",\n  \"to\": [\n    \"ada@example.com\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"subject\": \"Your invoice for December\",\n  \"snippet\": \"Hello Ada, the invoice for December is attached to your account.\",\n  \"source\": \"api\",\n  \"author\": \"Backend\",\n  \"sentId\": null,\n  \"attachments\": [],\n  \"withFiles\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"text\": \"Hello Ada, the invoice for December is attached to your account.\",\n  \"html\": null\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_LIST: DashboardDocsSample = {
  "name": "drafts.list",
  "title": "List drafts",
  "description": "The drafts that were not sent yet, the one that changed last first.",
  "verb": "GET",
  "path": "/v1/drafts",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/drafts?inbox=inb_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.drafts.list({\n  inbox: 'inb_01',\n})",
    "python": "opensend.drafts.list({\n    \"inbox\": \"inb_01\",\n})",
    "ruby": "opensend.drafts.list(inbox: \"inb_01\")",
    "go": "result, err := client.Drafts.List(ctx, &opensend.DraftsListInput{\n\tInbox: opensend.String(\"inb_01\"),\n})",
    "php": "$opensend->drafts->list(['inbox' => 'inb_01'])",
    "java": "opensend.drafts().list(Body.of(\"inbox\", \"inb_01\"))",
    "dotnet": "await opensend.Drafts.ListAsync(new Body { [\"inbox\"] = \"inb_01\" })",
    "rust": "let result = opensend.drafts().list(json!({\"inbox\": \"inb_01\"}))?;",
    "cli": "opensend drafts list --inbox inb_01",
    "mcp": "{\n  \"name\": \"drafts_list\",\n  \"arguments\": {\n    \"inbox\": \"inb_01\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"draft\",\n      \"id\": \"dft_01\",\n      \"inboxId\": \"inb_01\",\n      \"threadId\": \"thr_01\",\n      \"emailId\": \"in_01\",\n      \"kind\": \"reply\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"subject\": \"Re: A question about my invoice\",\n      \"snippet\": \"Hello Grace, here is the invoice for November again.\",\n      \"source\": \"dashboard\",\n      \"author\": \"Ada Lovelace\",\n      \"sentId\": null,\n      \"attachments\": [],\n      \"withFiles\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_GET: DashboardDocsSample = {
  "name": "drafts.get",
  "title": "Retrieve draft",
  "description": "One draft with its text and its files. One that was sent is still there, and `sentId` names the email it became.",
  "verb": "GET",
  "path": "/v1/drafts/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/drafts/dft_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.drafts.get('dft_01')",
    "python": "opensend.drafts.get(\"dft_01\")",
    "ruby": "opensend.drafts.get(\"dft_01\")",
    "go": "result, err := client.Drafts.Get(ctx, \"dft_01\")",
    "php": "$opensend->drafts->get('dft_01')",
    "java": "opensend.drafts().get(\"dft_01\")",
    "dotnet": "await opensend.Drafts.GetAsync(\"dft_01\")",
    "rust": "let result = opensend.drafts().get(\"dft_01\")?;",
    "cli": "opensend drafts get dft_01",
    "mcp": "{\n  \"name\": \"drafts_get\",\n  \"arguments\": {\n    \"id\": \"dft_01\"\n  }\n}",
    "response": "{\n  \"object\": \"draft\",\n  \"id\": \"dft_01\",\n  \"inboxId\": \"inb_01\",\n  \"threadId\": \"thr_01\",\n  \"emailId\": \"in_01\",\n  \"kind\": \"reply\",\n  \"to\": [\n    \"grace@customer.example\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"subject\": \"Re: A question about my invoice\",\n  \"snippet\": \"Hello Grace, here is the invoice for November again.\",\n  \"source\": \"dashboard\",\n  \"author\": \"Ada Lovelace\",\n  \"sentId\": null,\n  \"attachments\": [],\n  \"withFiles\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"text\": \"Hello Grace, here is the invoice for November again.\",\n  \"html\": null\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_UPDATE: DashboardDocsSample = {
  "name": "drafts.update",
  "title": "Update draft",
  "description": "Changes a draft that was not sent yet. What you leave out stays as it is.",
  "verb": "PATCH",
  "path": "/v1/drafts/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/drafts/dft_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"text\": \"Sorry for the wait. Your refund is on its way.\"\n}'",
    "sdk": "await opensend.drafts.update('dft_01', {\n  text: 'Sorry for the wait. Your refund is on its way.',\n})",
    "python": "opensend.drafts.update(\"dft_01\", {\n    \"text\": \"Sorry for the wait. Your refund is on its way.\",\n})",
    "ruby": "opensend.drafts.update(\n  \"dft_01\",\n  text: \"Sorry for the wait. Your refund is on its way.\",\n)",
    "go": "result, err := client.Drafts.Update(ctx, \"dft_01\", &opensend.DraftsUpdateInput{\n\tText: opensend.NewNullable(\"Sorry for the wait. Your refund is on its way.\"),\n})",
    "php": "$opensend->drafts->update('dft_01', [\n    'text' => 'Sorry for the wait. Your refund is on its way.',\n])",
    "java": "opensend.drafts().update(\"dft_01\", Body.of(\n    \"text\", \"Sorry for the wait. Your refund is on its way.\"\n))",
    "dotnet": "await opensend.Drafts.UpdateAsync(\"dft_01\", new Body\n{\n    [\"text\"] = \"Sorry for the wait. Your refund is on its way.\",\n})",
    "rust": "let result = opensend.drafts().update(\"dft_01\", json!({\n    \"text\": \"Sorry for the wait. Your refund is on its way.\",\n}))?;",
    "cli": "opensend drafts update dft_01 \\\n  --text 'Sorry for the wait. Your refund is on its way.'",
    "mcp": "{\n  \"name\": \"drafts_update\",\n  \"arguments\": {\n    \"id\": \"dft_01\",\n    \"text\": \"Sorry for the wait. Your refund is on its way.\"\n  }\n}",
    "response": "{\n  \"object\": \"draft\",\n  \"id\": \"dft_01\",\n  \"inboxId\": \"inb_01\",\n  \"threadId\": \"thr_01\",\n  \"emailId\": \"in_01\",\n  \"kind\": \"reply\",\n  \"to\": [\n    \"grace@customer.example\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"subject\": \"Re: A question about my invoice\",\n  \"snippet\": \"Sorry for the wait. Your refund is on its way.\",\n  \"source\": \"dashboard\",\n  \"author\": \"Ada Lovelace\",\n  \"sentId\": null,\n  \"attachments\": [],\n  \"withFiles\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\",\n  \"text\": \"Sorry for the wait. Your refund is on its way.\",\n  \"html\": null\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_REMOVE: DashboardDocsSample = {
  "name": "drafts.remove",
  "title": "Delete draft",
  "description": "Deletes a draft that was not sent yet, with its files.",
  "verb": "DELETE",
  "path": "/v1/drafts/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/drafts/dft_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.drafts.remove('dft_01')",
    "python": "opensend.drafts.remove(\"dft_01\")",
    "ruby": "opensend.drafts.remove(\"dft_01\")",
    "go": "result, err := client.Drafts.Remove(ctx, \"dft_01\")",
    "php": "$opensend->drafts->remove('dft_01')",
    "java": "opensend.drafts().remove(\"dft_01\")",
    "dotnet": "await opensend.Drafts.RemoveAsync(\"dft_01\")",
    "rust": "let result = opensend.drafts().remove(\"dft_01\")?;",
    "cli": "opensend drafts remove dft_01 --yes",
    "mcp": "{\n  \"name\": \"drafts_remove\",\n  \"arguments\": {\n    \"id\": \"dft_01\"\n  }\n}",
    "response": "{\n  \"object\": \"draft\",\n  \"id\": \"dft_01\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_SEND: DashboardDocsSample = {
  "name": "drafts.send",
  "title": "Send draft",
  "description": "Sends a draft from the address of its inbox. It needs an address to go to and a text, and a new email needs a subject. A reply or a forward without one gets the subject of its thread. A forward takes the email it is about along, with its files unless `withFiles` is `false`, and needs `emails:read` too.",
  "verb": "POST",
  "path": "/v1/drafts/{id}/send",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/drafts/dft_01/send\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.drafts.send('dft_01')",
    "python": "opensend.drafts.send(\"dft_01\")",
    "ruby": "opensend.drafts.send(\"dft_01\")",
    "go": "result, err := client.Drafts.Send(ctx, \"dft_01\", nil)",
    "php": "$opensend->drafts->send('dft_01')",
    "java": "opensend.drafts().send(\"dft_01\")",
    "dotnet": "await opensend.Drafts.SendAsync(\"dft_01\")",
    "rust": "let result = opensend.drafts().send(\"dft_01\", None)?;",
    "cli": "opensend drafts send dft_01",
    "mcp": "{\n  \"name\": \"drafts_send\",\n  \"arguments\": {\n    \"id\": \"dft_01\"\n  }\n}",
    "response": "{\n  \"object\": \"thread_email\",\n  \"id\": \"em_10\",\n  \"threadId\": \"thr_01\",\n  \"direction\": \"outbound\",\n  \"from\": \"Acme Support <support@mail.example.com>\",\n  \"to\": [\n    \"grace@customer.example\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": [\n    \"support@mail.example.com\"\n  ],\n  \"senderCheck\": null,\n  \"newcomer\": false,\n  \"subject\": \"Re: A question about my invoice\",\n  \"messageId\": null,\n  \"read\": true,\n  \"source\": \"api\",\n  \"author\": \"Backend\",\n  \"mode\": \"live\",\n  \"attachments\": [],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_DRAFTS_WRITE: DashboardDocsSample = {
  "name": "drafts.write",
  "title": "Write draft text",
  "description": "Has a model write the text of an email from what you ask for, in the tone of the inbox. For an answer it reads the thread first. Nothing is saved and nothing is sent: put the text into a draft yourself.",
  "verb": "POST",
  "path": "/v1/drafts/write",
  "effect": "read",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/drafts/write\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"in_01\",\n  \"prompt\": \"Say the refund is on its way and takes three days.\"\n}'",
    "sdk": "await opensend.drafts.write({\n  email: 'in_01',\n  prompt: 'Say the refund is on its way and takes three days.',\n})",
    "python": "opensend.drafts.write({\n    \"email\": \"in_01\",\n    \"prompt\": \"Say the refund is on its way and takes three days.\",\n})",
    "ruby": "opensend.drafts.write(\n  email: \"in_01\",\n  prompt: \"Say the refund is on its way and takes three days.\",\n)",
    "go": "result, err := client.Drafts.Write(ctx, &opensend.DraftsWriteInput{\n\tEmail:  opensend.String(\"in_01\"),\n\tPrompt: \"Say the refund is on its way and takes three days.\",\n})",
    "php": "$opensend->drafts->write([\n    'email' => 'in_01',\n    'prompt' => 'Say the refund is on its way and takes three days.',\n])",
    "java": "opensend.drafts().write(Body.of(\n    \"email\", \"in_01\",\n    \"prompt\", \"Say the refund is on its way and takes three days.\"\n))",
    "dotnet": "await opensend.Drafts.WriteAsync(new Body\n{\n    [\"email\"] = \"in_01\",\n    [\"prompt\"] = \"Say the refund is on its way and takes three days.\",\n})",
    "rust": "let result = opensend.drafts().write(json!({\n    \"email\": \"in_01\",\n    \"prompt\": \"Say the refund is on its way and takes three days.\",\n}))?;",
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"draft_text\",\n  \"subject\": null,\n  \"text\": \"Hello Grace,\\n\\nYour refund is on its way. It takes three days to reach your account.\"\n}"
  }
}
