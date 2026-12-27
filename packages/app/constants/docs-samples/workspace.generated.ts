import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_WORKSPACE_GET: DashboardDocsSample = {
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
    "response": "{\n  \"object\": \"workspace\",\n  \"id\": \"ws_demo\",\n  \"name\": \"Acme Mail\",\n  \"slug\": \"acme-mail\",\n  \"image\": null,\n  \"named\": true,\n  \"plan\": {\n    \"id\": \"growth\",\n    \"name\": \"Growth\",\n    \"renewsAt\": \"2026-12-01T00:00:00.000Z\",\n    \"interval\": null,\n    \"paidUntil\": null,\n    \"endsAt\": null,\n    \"next\": null,\n    \"onHold\": null,\n    \"extraEmailCents\": null,\n    \"stopsAtLimit\": false\n  },\n  \"limits\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325,\n      \"limit\": 30000\n    },\n    {\n      \"id\": \"marketing\",\n      \"used\": 8879,\n      \"limit\": 20000\n    },\n    {\n      \"id\": \"received\",\n      \"used\": 3185,\n      \"limit\": 10000\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914,\n      \"limit\": 20000\n    },\n    {\n      \"id\": \"domains\",\n      \"used\": 3,\n      \"limit\": 5\n    },\n    {\n      \"id\": \"members\",\n      \"used\": 6,\n      \"limit\": 10\n    },\n    {\n      \"id\": \"requests\",\n      \"used\": 412900,\n      \"limit\": 1000000\n    },\n    {\n      \"id\": \"storage\",\n      \"used\": 9234221116,\n      \"limit\": 10737418240\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0,\n      \"limit\": 30000\n    }\n  ],\n  \"usage\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325\n    },\n    {\n      \"id\": \"marketing\",\n      \"used\": 8879\n    },\n    {\n      \"id\": \"received\",\n      \"used\": 3185\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914\n    },\n    {\n      \"id\": \"domains\",\n      \"used\": 3\n    },\n    {\n      \"id\": \"members\",\n      \"used\": 6\n    },\n    {\n      \"id\": \"requests\",\n      \"used\": 412900\n    },\n    {\n      \"id\": \"storage\",\n      \"used\": 9234221116\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0\n    }\n  ],\n  \"extra\": {\n    \"emails\": 0,\n    \"cents\": 0\n  },\n  \"viewer\": {\n    \"name\": \"Backend\",\n    \"email\": \"\",\n    \"image\": null,\n    \"kind\": \"key\",\n    \"role\": null\n  },\n  \"storage\": \"memory\",\n  \"services\": [\n    {\n      \"id\": \"api\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"sending\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"receiving\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"webhooks\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"payments\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"assistant\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"images\",\n      \"state\": \"ok\"\n    }\n  ],\n  \"unsubscribePage\": {\n    \"title\": \"You are unsubscribed\",\n    \"message\": \"You will not get any more emails from this list. It can take a day to reach every sender.\",\n    \"button\": \"Subscribe again\",\n    \"accent\": \"#0a0a0b\",\n    \"askReason\": true,\n    \"showLogo\": true\n  },\n  \"billingEmail\": \"billing@example.com\",\n  \"replyTo\": \"\",\n  \"hostImages\": true,\n  \"createdAt\": \"2026-01-15T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_WORKSPACE_UPDATE: DashboardDocsSample = {
  "name": "workspace.update",
  "title": "Update workspace",
  "description": "Renames the workspace, sets or removes its picture, sets where invoices go, sets the reply address its messages get by default, or replaces the page a recipient sees after they unsubscribe.",
  "verb": "PATCH",
  "path": "/v1/workspace",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/workspace\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Acme Mail\"\n}'",
    "sdk": "await opensend.workspace.update({\n  name: 'Acme Mail',\n})",
    "python": "opensend.workspace.update({\n    \"name\": \"Acme Mail\",\n})",
    "ruby": "opensend.workspace.update(name: \"Acme Mail\")",
    "go": "result, err := client.Workspace.Update(ctx, &opensend.WorkspaceUpdateInput{\n\tName: opensend.String(\"Acme Mail\"),\n})",
    "php": "$opensend->workspace->update(['name' => 'Acme Mail'])",
    "java": "opensend.workspace().update(Body.of(\"name\", \"Acme Mail\"))",
    "dotnet": "await opensend.Workspace.UpdateAsync(new Body { [\"name\"] = \"Acme Mail\" })",
    "rust": "let result = opensend.workspace().update(json!({\"name\": \"Acme Mail\"}))?;",
    "cli": "opensend workspace update --name 'Acme Mail'",
    "mcp": "{\n  \"name\": \"workspace_update\",\n  \"arguments\": {\n    \"name\": \"Acme Mail\"\n  }\n}",
    "response": "{\n  \"object\": \"workspace\",\n  \"id\": \"ws_demo\",\n  \"name\": \"Acme Mail\",\n  \"slug\": \"acme-mail\",\n  \"image\": null,\n  \"named\": true,\n  \"plan\": {\n    \"id\": \"growth\",\n    \"name\": \"Growth\",\n    \"renewsAt\": \"2026-12-01T00:00:00.000Z\",\n    \"interval\": null,\n    \"paidUntil\": null,\n    \"endsAt\": null,\n    \"next\": null,\n    \"onHold\": null,\n    \"extraEmailCents\": null,\n    \"stopsAtLimit\": false\n  },\n  \"limits\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325,\n      \"limit\": 30000\n    },\n    {\n      \"id\": \"marketing\",\n      \"used\": 8879,\n      \"limit\": 20000\n    },\n    {\n      \"id\": \"received\",\n      \"used\": 3185,\n      \"limit\": 10000\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914,\n      \"limit\": 20000\n    },\n    {\n      \"id\": \"domains\",\n      \"used\": 3,\n      \"limit\": 5\n    },\n    {\n      \"id\": \"members\",\n      \"used\": 6,\n      \"limit\": 10\n    },\n    {\n      \"id\": \"requests\",\n      \"used\": 412900,\n      \"limit\": 1000000\n    },\n    {\n      \"id\": \"storage\",\n      \"used\": 9234221116,\n      \"limit\": 10737418240\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0,\n      \"limit\": 30000\n    }\n  ],\n  \"usage\": [\n    {\n      \"id\": \"transactional\",\n      \"used\": 29325\n    },\n    {\n      \"id\": \"marketing\",\n      \"used\": 8879\n    },\n    {\n      \"id\": \"received\",\n      \"used\": 3185\n    },\n    {\n      \"id\": \"contacts\",\n      \"used\": 14914\n    },\n    {\n      \"id\": \"domains\",\n      \"used\": 3\n    },\n    {\n      \"id\": \"members\",\n      \"used\": 6\n    },\n    {\n      \"id\": \"requests\",\n      \"used\": 412900\n    },\n    {\n      \"id\": \"storage\",\n      \"used\": 9234221116\n    },\n    {\n      \"id\": \"test\",\n      \"used\": 0\n    }\n  ],\n  \"extra\": {\n    \"emails\": 0,\n    \"cents\": 0\n  },\n  \"viewer\": {\n    \"name\": \"Backend\",\n    \"email\": \"\",\n    \"image\": null,\n    \"kind\": \"key\",\n    \"role\": null\n  },\n  \"storage\": \"memory\",\n  \"services\": [\n    {\n      \"id\": \"api\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"sending\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"receiving\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"webhooks\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"payments\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"assistant\",\n      \"state\": \"ok\"\n    },\n    {\n      \"id\": \"images\",\n      \"state\": \"ok\"\n    }\n  ],\n  \"unsubscribePage\": {\n    \"title\": \"You are unsubscribed\",\n    \"message\": \"You will not get any more emails from this list. It can take a day to reach every sender.\",\n    \"button\": \"Subscribe again\",\n    \"accent\": \"#0a0a0b\",\n    \"askReason\": true,\n    \"showLogo\": true\n  },\n  \"billingEmail\": \"billing@example.com\",\n  \"replyTo\": \"\",\n  \"hostImages\": true,\n  \"createdAt\": \"2026-01-15T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_WORKSPACE_CREATE: DashboardDocsSample = {
  "name": "workspace.create",
  "title": "Create workspace",
  "description": "Makes another workspace, owned by the signed-in person. One person has one free workspace: with none, the new one is made on the free plan at once. With one already, another has to be paid for before it exists: send `planId`, and the answer is the address of a checkout page. The workspace is made, with the id in the answer, when the payment arrives. On a server a team hosts itself nothing is paid for, and every new workspace is made at once. It answers a signed-in person only: an API key belongs to one workspace and can own none. To act in the new workspace, send its id in the `x-workspace` header.",
  "verb": "POST",
  "path": "/v1/workspace",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/workspace\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Acme Mail\"\n}'",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"id\": \"ws_01\",\n  \"workspace\": {\n    \"id\": \"ws_01\",\n    \"name\": \"Acme Mail\",\n    \"image\": null,\n    \"plan\": \"free\",\n    \"role\": \"owner\",\n    \"current\": false\n  },\n  \"checkout\": null\n}"
  }
}

export const DOCS_SAMPLE_WORKSPACE_CLOSE: DashboardDocsSample = {
  "name": "workspace.close",
  "title": "Close workspace",
  "description": "Removes the workspace with every domain, key, email, contact and member in it. Only its owner can, signed in, by sending its name. It is refused while the workspace is on a paid plan. It cannot be undone.",
  "verb": "DELETE",
  "path": "/v1/workspace",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/workspace?confirm=Acme+Mail\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"workspace\",\n  \"id\": \"ws_demo\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_WORKSPACE_INSPECT: DashboardDocsSample = {
  "name": "workspace.inspect",
  "title": "Retrieve workspace security",
  "description": "Whether the workspace requires two-factor authentication, and for an owner or an admin, who in it has it on. It answers a signed-in person only: a key is never told which people have no second step.",
  "verb": "GET",
  "path": "/v1/workspace/security",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/workspace/security\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"workspace_security\",\n  \"requireTwoFactor\": false,\n  \"viewer\": {\n    \"owner\": true,\n    \"twoFactor\": true\n  },\n  \"members\": [\n    {\n      \"id\": \"usr_demo\",\n      \"name\": \"Ada Lovelace\",\n      \"email\": \"ada@example.com\",\n      \"role\": \"owner\",\n      \"twoFactor\": true\n    },\n    {\n      \"id\": \"mem_grace\",\n      \"name\": \"Grace Hopper\",\n      \"email\": \"grace@example.com\",\n      \"role\": \"admin\",\n      \"twoFactor\": true\n    },\n    {\n      \"id\": \"mem_linus\",\n      \"name\": \"Linus Torvalds\",\n      \"email\": \"linus@example.org\",\n      \"role\": \"member\",\n      \"twoFactor\": false\n    },\n    {\n      \"id\": \"mem_margaret\",\n      \"name\": \"Margaret Hamilton\",\n      \"email\": \"margaret@example.net\",\n      \"role\": \"member\",\n      \"twoFactor\": false\n    },\n    {\n      \"id\": \"mem_alan\",\n      \"name\": \"Alan Turing\",\n      \"email\": \"alan@example.com\",\n      \"role\": \"viewer\",\n      \"twoFactor\": false\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_WORKSPACE_EDIT: DashboardDocsSample = {
  "name": "workspace.edit",
  "title": "Update workspace security",
  "description": "Sets whether the workspace lets in only people who have two-factor authentication on. Only its owner can, signed in and with two-factor authentication on for their own account, so that neither a leaked key nor an assistant can switch the rule off.",
  "verb": "PATCH",
  "path": "/v1/workspace/security",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/workspace/security\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"requireTwoFactor\": true\n}'",
    "sdk": null,
    "python": null,
    "ruby": null,
    "go": null,
    "php": null,
    "java": null,
    "dotnet": null,
    "rust": null,
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"workspace_security\",\n  \"requireTwoFactor\": true,\n  \"viewer\": {\n    \"owner\": true,\n    \"twoFactor\": true\n  },\n  \"members\": [\n    {\n      \"id\": \"usr_demo\",\n      \"name\": \"Ada Lovelace\",\n      \"email\": \"ada@example.com\",\n      \"role\": \"owner\",\n      \"twoFactor\": true\n    },\n    {\n      \"id\": \"mem_grace\",\n      \"name\": \"Grace Hopper\",\n      \"email\": \"grace@example.com\",\n      \"role\": \"admin\",\n      \"twoFactor\": true\n    },\n    {\n      \"id\": \"mem_linus\",\n      \"name\": \"Linus Torvalds\",\n      \"email\": \"linus@example.org\",\n      \"role\": \"member\",\n      \"twoFactor\": false\n    },\n    {\n      \"id\": \"mem_margaret\",\n      \"name\": \"Margaret Hamilton\",\n      \"email\": \"margaret@example.net\",\n      \"role\": \"member\",\n      \"twoFactor\": false\n    },\n    {\n      \"id\": \"mem_alan\",\n      \"name\": \"Alan Turing\",\n      \"email\": \"alan@example.com\",\n      \"role\": \"viewer\",\n      \"twoFactor\": false\n    }\n  ]\n}"
  }
}
