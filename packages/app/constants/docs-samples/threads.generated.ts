import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_THREADS_LIST: DashboardDocsSample = {
  "name": "threads.list",
  "title": "List threads",
  "description": "The threads of your inboxes, the one that was active last first. Search their emails with `q`, or narrow them by inbox, folder, label, assignee and whether they were read.",
  "verb": "GET",
  "path": "/v1/threads",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/threads?inbox=inb_01&q=invoice\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.threads.list({\n  inbox: 'inb_01',\n  q: 'invoice',\n})",
    "python": "opensend.threads.list({\n    \"inbox\": \"inb_01\",\n    \"q\": \"invoice\",\n})",
    "ruby": "opensend.threads.list(inbox: \"inb_01\", q: \"invoice\")",
    "go": "result, err := client.Threads.List(ctx, &opensend.ThreadsListInput{\n\tInbox: opensend.String(\"inb_01\"),\n\tQ:     opensend.String(\"invoice\"),\n})",
    "php": "$opensend->threads->list(['inbox' => 'inb_01', 'q' => 'invoice'])",
    "java": "opensend.threads().list(Body.of(\"inbox\", \"inb_01\", \"q\", \"invoice\"))",
    "dotnet": "await opensend.Threads.ListAsync(new Body\n{\n    [\"inbox\"] = \"inb_01\",\n    [\"q\"] = \"invoice\",\n})",
    "rust": "let result = opensend.threads().list(json!({\n    \"inbox\": \"inb_01\",\n    \"q\": \"invoice\",\n}))?;",
    "cli": "opensend threads list --inbox inb_01 --q invoice",
    "mcp": "{\n  \"name\": \"threads_list\",\n  \"arguments\": {\n    \"inbox\": \"inb_01\",\n    \"q\": \"invoice\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n      \"emails\": 1,\n      \"drafts\": 1,\n      \"hasAttachments\": true,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\",\n      \"matchedEmailId\": \"in_01\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_THREADS_GET: DashboardDocsSample = {
  "name": "threads.get",
  "title": "Retrieve thread",
  "description": "One thread with the notes of your team and the drafts that wait in it. `threads.emails` answers its emails.",
  "verb": "GET",
  "path": "/v1/threads/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/threads/thr_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.threads.get('thr_01')",
    "python": "opensend.threads.get(\"thr_01\")",
    "ruby": "opensend.threads.get(\"thr_01\")",
    "go": "result, err := client.Threads.Get(ctx, \"thr_01\")",
    "php": "$opensend->threads->get('thr_01')",
    "java": "opensend.threads().get(\"thr_01\")",
    "dotnet": "await opensend.Threads.GetAsync(\"thr_01\")",
    "rust": "let result = opensend.threads().get(\"thr_01\")?;",
    "cli": "opensend threads get thr_01",
    "mcp": "{\n  \"name\": \"threads_get\",\n  \"arguments\": {\n    \"id\": \"thr_01\"\n  }\n}",
    "response": "{\n  \"object\": \"thread\",\n  \"id\": \"thr_01\",\n  \"inboxId\": \"inb_01\",\n  \"subject\": \"A question about my invoice\",\n  \"folder\": \"inbox\",\n  \"read\": false,\n  \"labels\": [],\n  \"assignee\": {\n    \"id\": \"usr_demo\",\n    \"name\": \"Ada Lovelace\",\n    \"email\": \"ada@example.com\"\n  },\n  \"from\": \"Grace Hopper <grace@customer.example>\",\n  \"to\": [\n    \"support@mail.example.com\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"people\": [\n    \"Grace Hopper <grace@customer.example>\"\n  ],\n  \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n  \"emails\": 1,\n  \"drafts\": 1,\n  \"hasAttachments\": true,\n  \"deletesAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"activeAt\": \"2026-11-27T09:30:00.000Z\",\n  \"notes\": [\n    {\n      \"object\": \"note\",\n      \"id\": \"note_01\",\n      \"threadId\": \"thr_01\",\n      \"text\": \"Finance has the invoice.\",\n      \"author\": \"Ada Lovelace\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"openDrafts\": [\n    {\n      \"object\": \"draft\",\n      \"id\": \"dft_01\",\n      \"inboxId\": \"inb_01\",\n      \"threadId\": \"thr_01\",\n      \"emailId\": \"in_01\",\n      \"kind\": \"reply\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"subject\": \"Re: A question about my invoice\",\n      \"snippet\": \"Hello Grace, here is the invoice for November again.\",\n      \"source\": \"dashboard\",\n      \"author\": \"Ada Lovelace\",\n      \"sentId\": null,\n      \"attachments\": [],\n      \"withFiles\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"text\": \"Hello Grace, here is the invoice for November again.\",\n      \"html\": null\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_THREADS_EMAILS: DashboardDocsSample = {
  "name": "threads.emails",
  "title": "List the emails of a thread",
  "description": "What was received and sent in one thread, oldest first, each with its text, its HTML and links to its files. When they are very long, the older ones of the page come without their text and say so. Reading them this way marks nothing as read.",
  "verb": "GET",
  "path": "/v1/threads/{id}/emails",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/threads/thr_01/emails\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.threads.emails('thr_01')",
    "python": "opensend.threads.emails(\"thr_01\")",
    "ruby": "opensend.threads.emails(\"thr_01\")",
    "go": "result, err := client.Threads.Emails(ctx, \"thr_01\", nil)",
    "php": "$opensend->threads->emails('thr_01')",
    "java": "opensend.threads().emails(\"thr_01\")",
    "dotnet": "await opensend.Threads.EmailsAsync(\"thr_01\")",
    "rust": "let result = opensend.threads().emails(\"thr_01\", None)?;",
    "cli": "opensend threads emails thr_01",
    "mcp": "{\n  \"name\": \"threads_emails\",\n  \"arguments\": {\n    \"id\": \"thr_01\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"thread_email\",\n      \"id\": \"in_01\",\n      \"threadId\": \"thr_01\",\n      \"direction\": \"inbound\",\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": [],\n      \"senderCheck\": null,\n      \"newcomer\": false,\n      \"subject\": \"A question about my invoice\",\n      \"messageId\": \"<b7f1c2d4@mail.customer.example>\",\n      \"read\": false,\n      \"source\": \"system\",\n      \"author\": null,\n      \"mode\": \"live\",\n      \"attachments\": [\n        {\n          \"id\": \"att_01_0\",\n          \"filename\": \"invoice-october.pdf\",\n          \"mimeType\": \"application/pdf\",\n          \"size\": 41213,\n          \"contentId\": null,\n          \"downloadUrl\": \"https://api.opensend.sh/v1/downloads/ws_demo.in_01.att_01_0.1795775400000.a522ddcd3c0f3ddd8849418a3e55088f497556a531cfffcd0c169790743be839\",\n          \"inlineUrl\": null,\n          \"reason\": null\n        }\n      ],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"text\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n      \"html\": \"<p>Hello, could you send the invoice for November again?</p><p>Thanks, Grace</p>\",\n      \"bodyReason\": null,\n      \"status\": null\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_THREADS_REPLY: DashboardDocsSample = {
  "name": "threads.reply",
  "title": "Reply in a thread",
  "description": "Answers an email from the address of its inbox and keeps the answer in the thread. It goes to who wrote it, or to the address they asked for answers at. To let somebody read it first, make a draft instead.",
  "verb": "POST",
  "path": "/v1/threads/{id}/reply",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/threads/thr_01/reply\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"text\": \"Thank you for writing. The refund is on its way.\"\n}'",
    "sdk": "await opensend.threads.reply('thr_01', {\n  text: 'Thank you for writing. The refund is on its way.',\n})",
    "python": "opensend.threads.reply(\"thr_01\", {\n    \"text\": \"Thank you for writing. The refund is on its way.\",\n})",
    "ruby": "opensend.threads.reply(\n  \"thr_01\",\n  text: \"Thank you for writing. The refund is on its way.\",\n)",
    "go": "result, err := client.Threads.Reply(ctx, \"thr_01\", &opensend.ThreadsReplyInput{\n\tText: opensend.String(\"Thank you for writing. The refund is on its way.\"),\n})",
    "php": "$opensend->threads->reply('thr_01', [\n    'text' => 'Thank you for writing. The refund is on its way.',\n])",
    "java": "opensend.threads().reply(\"thr_01\", Body.of(\n    \"text\", \"Thank you for writing. The refund is on its way.\"\n))",
    "dotnet": "await opensend.Threads.ReplyAsync(\"thr_01\", new Body\n{\n    [\"text\"] = \"Thank you for writing. The refund is on its way.\",\n})",
    "rust": "let result = opensend.threads().reply(\"thr_01\", json!({\n    \"text\": \"Thank you for writing. The refund is on its way.\",\n}))?;",
    "cli": "opensend threads reply thr_01 \\\n  --text 'Thank you for writing. The refund is on its way.'",
    "mcp": "{\n  \"name\": \"threads_reply\",\n  \"arguments\": {\n    \"id\": \"thr_01\",\n    \"text\": \"Thank you for writing. The refund is on its way.\"\n  }\n}",
    "response": "{\n  \"object\": \"thread_email\",\n  \"id\": \"em_10\",\n  \"threadId\": \"thr_01\",\n  \"direction\": \"outbound\",\n  \"from\": \"Acme Support <support@mail.example.com>\",\n  \"to\": [\n    \"grace@customer.example\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": [\n    \"support@mail.example.com\"\n  ],\n  \"senderCheck\": null,\n  \"newcomer\": false,\n  \"subject\": \"Re: A question about my invoice\",\n  \"messageId\": null,\n  \"read\": true,\n  \"source\": \"api\",\n  \"author\": \"Backend\",\n  \"mode\": \"live\",\n  \"attachments\": [],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_THREADS_FORWARD: DashboardDocsSample = {
  "name": "threads.forward",
  "title": "Forward an email of a thread",
  "description": "Sends an email of a thread on to somebody else from the address of its inbox, under what you write, with its files. The forward stays in the thread, and so does an answer to it. It passes on what the email says, so it needs `emails:read` too.",
  "verb": "POST",
  "path": "/v1/threads/{id}/forward",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/threads/thr_01/forward\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"to\": \"linus@example.org\",\n  \"text\": \"Can you look at this one?\"\n}'",
    "sdk": "await opensend.threads.forward('thr_01', {\n  to: 'linus@example.org',\n  text: 'Can you look at this one?',\n})",
    "python": "opensend.threads.forward(\"thr_01\", {\n    \"to\": \"linus@example.org\",\n    \"text\": \"Can you look at this one?\",\n})",
    "ruby": "opensend.threads.forward(\n  \"thr_01\",\n  to: \"linus@example.org\",\n  text: \"Can you look at this one?\",\n)",
    "go": "result, err := client.Threads.Forward(ctx, \"thr_01\", &opensend.ThreadsForwardInput{\n\tTo:   \"linus@example.org\",\n\tText: opensend.String(\"Can you look at this one?\"),\n})",
    "php": "$opensend->threads->forward('thr_01', [\n    'to' => 'linus@example.org',\n    'text' => 'Can you look at this one?',\n])",
    "java": "opensend.threads().forward(\"thr_01\", Body.of(\n    \"to\", \"linus@example.org\",\n    \"text\", \"Can you look at this one?\"\n))",
    "dotnet": "await opensend.Threads.ForwardAsync(\"thr_01\", new Body\n{\n    [\"to\"] = \"linus@example.org\",\n    [\"text\"] = \"Can you look at this one?\",\n})",
    "rust": "let result = opensend.threads().forward(\"thr_01\", json!({\n    \"to\": \"linus@example.org\",\n    \"text\": \"Can you look at this one?\",\n}))?;",
    "cli": "opensend threads forward thr_01 \\\n  --to linus@example.org \\\n  --text 'Can you look at this one?'",
    "mcp": "{\n  \"name\": \"threads_forward\",\n  \"arguments\": {\n    \"id\": \"thr_01\",\n    \"to\": \"linus@example.org\",\n    \"text\": \"Can you look at this one?\"\n  }\n}",
    "response": "{\n  \"object\": \"thread_email\",\n  \"id\": \"em_10\",\n  \"threadId\": \"thr_01\",\n  \"direction\": \"outbound\",\n  \"from\": \"Acme Support <support@mail.example.com>\",\n  \"to\": [\n    \"linus@example.org\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"replyTo\": [\n    \"support@mail.example.com\"\n  ],\n  \"senderCheck\": null,\n  \"newcomer\": false,\n  \"subject\": \"Fwd: A question about my invoice\",\n  \"messageId\": null,\n  \"read\": true,\n  \"source\": \"api\",\n  \"author\": \"Backend\",\n  \"mode\": \"live\",\n  \"attachments\": [\n    {\n      \"id\": \"att_01_0\",\n      \"filename\": \"invoice-october.pdf\",\n      \"mimeType\": \"application/pdf\",\n      \"size\": 41213,\n      \"contentId\": null\n    }\n  ],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_THREADS_UPDATE: DashboardDocsSample = {
  "name": "threads.update",
  "title": "Update thread",
  "description": "Moves a thread to another folder, marks it as read or unread, changes its labels or gives it to a member. What you leave out stays as it is.",
  "verb": "PATCH",
  "path": "/v1/threads/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/threads/thr_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"folder\": \"archive\",\n  \"addLabels\": [\n    \"Billing\"\n  ]\n}'",
    "sdk": "await opensend.threads.update('thr_01', {\n  folder: 'archive',\n  addLabels: ['Billing'],\n})",
    "python": "opensend.threads.update(\"thr_01\", {\n    \"folder\": \"archive\",\n    \"addLabels\": [\"Billing\"],\n})",
    "ruby": "opensend.threads.update(\"thr_01\", folder: \"archive\", addLabels: [\"Billing\"])",
    "go": "result, err := client.Threads.Update(ctx, \"thr_01\", &opensend.ThreadsUpdateInput{\n\tFolder:    opensend.String(\"archive\"),\n\tAddLabels: []string{\"Billing\"},\n})",
    "php": "$opensend->threads->update('thr_01', [\n    'folder' => 'archive',\n    'addLabels' => ['Billing'],\n])",
    "java": "opensend.threads().update(\"thr_01\", Body.of(\n    \"folder\", \"archive\",\n    \"addLabels\", List.of(\"Billing\")\n))",
    "dotnet": "await opensend.Threads.UpdateAsync(\"thr_01\", new Body\n{\n    [\"folder\"] = \"archive\",\n    [\"addLabels\"] = new[] { \"Billing\" },\n})",
    "rust": "let result = opensend.threads().update(\"thr_01\", json!({\n    \"folder\": \"archive\",\n    \"addLabels\": [\"Billing\"],\n}))?;",
    "cli": "opensend threads update thr_01 --folder archive --add-labels Billing",
    "mcp": "{\n  \"name\": \"threads_update\",\n  \"arguments\": {\n    \"id\": \"thr_01\",\n    \"folder\": \"archive\",\n    \"addLabels\": [\n      \"Billing\"\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"thread\",\n  \"id\": \"thr_01\",\n  \"inboxId\": \"inb_01\",\n  \"subject\": \"A question about my invoice\",\n  \"folder\": \"archive\",\n  \"read\": false,\n  \"labels\": [\n    {\n      \"id\": \"lbl_01\",\n      \"name\": \"Billing\",\n      \"color\": \"#2563EB\"\n    }\n  ],\n  \"assignee\": {\n    \"id\": \"usr_demo\",\n    \"name\": \"Ada Lovelace\",\n    \"email\": \"ada@example.com\"\n  },\n  \"from\": \"Grace Hopper <grace@customer.example>\",\n  \"to\": [\n    \"support@mail.example.com\"\n  ],\n  \"cc\": [],\n  \"bcc\": [],\n  \"people\": [\n    \"Grace Hopper <grace@customer.example>\"\n  ],\n  \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n  \"emails\": 1,\n  \"drafts\": 1,\n  \"hasAttachments\": true,\n  \"deletesAt\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_THREADS_REMOVE: DashboardDocsSample = {
  "name": "threads.remove",
  "title": "Delete thread",
  "description": "Deletes a thread at once and for good, with its notes, its drafts and the files that were sent from it. To be able to bring it back for 30 days, move it to the trash with `threads.update` instead. Its emails stay among the sent and the received ones.",
  "verb": "DELETE",
  "path": "/v1/threads/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/threads/thr_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.threads.remove('thr_01')",
    "python": "opensend.threads.remove(\"thr_01\")",
    "ruby": "opensend.threads.remove(\"thr_01\")",
    "go": "result, err := client.Threads.Remove(ctx, \"thr_01\")",
    "php": "$opensend->threads->remove('thr_01')",
    "java": "opensend.threads().remove(\"thr_01\")",
    "dotnet": "await opensend.Threads.RemoveAsync(\"thr_01\")",
    "rust": "let result = opensend.threads().remove(\"thr_01\")?;",
    "cli": "opensend threads remove thr_01 --yes",
    "mcp": "{\n  \"name\": \"threads_remove\",\n  \"arguments\": {\n    \"id\": \"thr_01\"\n  }\n}",
    "response": "{\n  \"object\": \"thread\",\n  \"id\": \"thr_01\",\n  \"deleted\": true\n}"
  }
}
