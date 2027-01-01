import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_MEMBERS_INVITE: DashboardDocsSample = {
  "name": "members.invite",
  "title": "Invite member",
  "description": "Invites a person to the workspace by email, with the role they will hold. The invitation counts toward the `members` limit of the plan at once, and the person can join with it for 7 days.",
  "verb": "POST",
  "path": "/v1/members",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/members\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"joan@example.com\",\n  \"role\": \"admin\"\n}'",
    "sdk": "await opensend.members.invite({\n  email: 'joan@example.com',\n  role: 'admin',\n})",
    "python": "opensend.members.invite({\n    \"email\": \"joan@example.com\",\n    \"role\": \"admin\",\n})",
    "ruby": "opensend.members.invite(email: \"joan@example.com\", role: \"admin\")",
    "go": "result, err := client.Members.Invite(ctx, &opensend.MembersInviteInput{\n\tEmail: \"joan@example.com\",\n\tRole:  opensend.String(\"admin\"),\n})",
    "php": "$opensend->members->invite(['email' => 'joan@example.com', 'role' => 'admin'])",
    "java": "opensend.members().invite(Body.of(\"email\", \"joan@example.com\", \"role\", \"admin\"))",
    "dotnet": "await opensend.Members.InviteAsync(new Body\n{\n    [\"email\"] = \"joan@example.com\",\n    [\"role\"] = \"admin\",\n})",
    "rust": "let result = opensend.members().invite(json!({\n    \"email\": \"joan@example.com\",\n    \"role\": \"admin\",\n}))?;",
    "cli": "opensend members invite --email joan@example.com --role admin",
    "mcp": "{\n  \"name\": \"members_invite\",\n  \"arguments\": {\n    \"email\": \"joan@example.com\",\n    \"role\": \"admin\"\n  }\n}",
    "response": "{\n  \"object\": \"member\",\n  \"id\": \"mem_01\",\n  \"name\": \"joan@example.com\",\n  \"email\": \"joan@example.com\",\n  \"role\": \"admin\",\n  \"status\": \"invited\",\n  \"invitedBy\": \"Backend\",\n  \"invitedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"lastActiveAt\": null,\n  \"invitationUrl\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_MEMBERS_LIST: DashboardDocsSample = {
  "name": "members.list",
  "title": "List members",
  "description": "The people in the workspace and the invitations still waiting for an answer.",
  "verb": "GET",
  "path": "/v1/members",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/members?status=invited\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.members.list({\n  status: 'invited',\n})",
    "python": "opensend.members.list({\n    \"status\": \"invited\",\n})",
    "ruby": "opensend.members.list(status: \"invited\")",
    "go": "result, err := client.Members.List(ctx, &opensend.MembersListInput{\n\tStatus: opensend.String(\"invited\"),\n})",
    "php": "$opensend->members->list(['status' => 'invited'])",
    "java": "opensend.members().list(Body.of(\"status\", \"invited\"))",
    "dotnet": "await opensend.Members.ListAsync(new Body { [\"status\"] = \"invited\" })",
    "rust": "let result = opensend.members().list(json!({\"status\": \"invited\"}))?;",
    "cli": "opensend members list --status invited",
    "mcp": "{\n  \"name\": \"members_list\",\n  \"arguments\": {\n    \"status\": \"invited\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"member\",\n      \"id\": \"mem_katherine\",\n      \"name\": \"katherine@example.org\",\n      \"email\": \"katherine@example.org\",\n      \"role\": \"member\",\n      \"status\": \"invited\",\n      \"invitedBy\": \"Ada Lovelace\",\n      \"invitedAt\": \"2026-11-25T09:30:00.000Z\",\n      \"lastActiveAt\": null,\n      \"invitationUrl\": null,\n      \"createdAt\": \"2026-11-25T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_MEMBERS_UPDATE: DashboardDocsSample = {
  "name": "members.update",
  "title": "Update member",
  "description": "Changes the role of a person, or sends an invitation again. A new role that cannot make API keys signs out the programs the person signed in.",
  "verb": "PATCH",
  "path": "/v1/members/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/members/mem_grace\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"role\": \"admin\"\n}'",
    "sdk": "await opensend.members.update('mem_grace', {\n  role: 'admin',\n})",
    "python": "opensend.members.update(\"mem_grace\", {\n    \"role\": \"admin\",\n})",
    "ruby": "opensend.members.update(\"mem_grace\", role: \"admin\")",
    "go": "result, err := client.Members.Update(ctx, \"mem_grace\", &opensend.MembersUpdateInput{\n\tRole: opensend.String(\"admin\"),\n})",
    "php": "$opensend->members->update('mem_grace', ['role' => 'admin'])",
    "java": "opensend.members().update(\"mem_grace\", Body.of(\"role\", \"admin\"))",
    "dotnet": "await opensend.Members.UpdateAsync(\"mem_grace\", new Body { [\"role\"] = \"admin\" })",
    "rust": "let result = opensend.members().update(\"mem_grace\", json!({\"role\": \"admin\"}))?;",
    "cli": "opensend members update mem_grace --role admin",
    "mcp": "{\n  \"name\": \"members_update\",\n  \"arguments\": {\n    \"id\": \"mem_grace\",\n    \"role\": \"admin\"\n  }\n}",
    "response": "{\n  \"object\": \"member\",\n  \"id\": \"mem_grace\",\n  \"name\": \"Grace Hopper\",\n  \"email\": \"grace@example.com\",\n  \"role\": \"admin\",\n  \"status\": \"active\",\n  \"invitedBy\": \"\",\n  \"invitedAt\": null,\n  \"lastActiveAt\": \"2026-11-27T09:18:00.000Z\",\n  \"invitationUrl\": null,\n  \"createdAt\": \"2026-01-15T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_MEMBERS_REMOVE: DashboardDocsSample = {
  "name": "members.remove",
  "title": "Remove member",
  "description": "Removes a person, or withdraws an invitation, from the workspace. When an invitation that is still open is withdrawn, the invited address gets an email that says so. The owner cannot be removed. The programs the person signed in are signed out, and an API key they made by hand keeps working.",
  "verb": "DELETE",
  "path": "/v1/members/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/members/mem_alan\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.members.remove('mem_alan')",
    "python": "opensend.members.remove(\"mem_alan\")",
    "ruby": "opensend.members.remove(\"mem_alan\")",
    "go": "result, err := client.Members.Remove(ctx, \"mem_alan\")",
    "php": "$opensend->members->remove('mem_alan')",
    "java": "opensend.members().remove(\"mem_alan\")",
    "dotnet": "await opensend.Members.RemoveAsync(\"mem_alan\")",
    "rust": "let result = opensend.members().remove(\"mem_alan\")?;",
    "cli": "opensend members remove mem_alan --yes",
    "mcp": "{\n  \"name\": \"members_remove\",\n  \"arguments\": {\n    \"id\": \"mem_alan\"\n  }\n}",
    "response": "{\n  \"object\": \"member\",\n  \"id\": \"mem_alan\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_MEMBERS_INSPECT: DashboardDocsSample = {
  "name": "members.inspect",
  "title": "Retrieve your notices",
  "description": "Which emails about the plan and its limits the signed-in person gets from the workspace the request acts in. The emails that ask something of you, or say that money or access changes, are always sent: a payment that failed, is still open or needs your approval, money paid back, a card that expires, a move to a smaller plan that is planned, a plan that is cancelled, kept or about to end, one that ended, a new workspace that is ready, access that ended, a limit that was reached and an invitation that was withdrawn. It answers a signed-in person only: an API key is not a person and gets none of these emails.",
  "verb": "GET",
  "path": "/v1/members/me/notices",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/members/me/notices\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"member_notices\",\n  \"workspaceId\": \"ws_demo\",\n  \"usage\": true,\n  \"billing\": true\n}"
  }
}

export const DOCS_SAMPLE_MEMBERS_EDIT: DashboardDocsSample = {
  "name": "members.edit",
  "title": "Update your notices",
  "description": "Turns off, or on again, the emails about the plan and its limits that ask nothing of the signed-in person, for the workspace the request acts in: the email about a limit that is close (`usage`) and the emails that say how the plan goes (`billing`). Each workspace keeps its own. A field left out keeps its value. It answers a signed-in person only.",
  "verb": "PATCH",
  "path": "/v1/members/me/notices",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/members/me/notices\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"billing\": false\n}'",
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
    "response": "{\n  \"object\": \"member_notices\",\n  \"workspaceId\": \"ws_demo\",\n  \"usage\": true,\n  \"billing\": false\n}"
  }
}
