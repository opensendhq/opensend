import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_ACCOUNT_GET: DashboardDocsSample = {
  "name": "account.get",
  "title": "Retrieve account",
  "description": "Who is asking and every workspace they can open. A workspace a person was invited to is not one of them until they join it.",
  "verb": "GET",
  "path": "/v1/account",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/account\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.account.get()",
    "python": "opensend.account.get()",
    "ruby": "opensend.account.get",
    "go": "result, err := client.Account.Get(ctx)",
    "php": "$opensend->account->get()",
    "java": "opensend.account().get()",
    "dotnet": "await opensend.Account.GetAsync()",
    "rust": "let result = opensend.account().get()?;",
    "cli": "opensend account get",
    "mcp": "{\n  \"name\": \"account_get\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"account\",\n  \"kind\": \"key\",\n  \"user\": null,\n  \"workspaces\": [\n    {\n      \"id\": \"ws_demo\",\n      \"name\": \"Acme Mail\",\n      \"image\": null,\n      \"plan\": \"growth\",\n      \"role\": null,\n      \"current\": true\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_UPDATE: DashboardDocsSample = {
  "name": "account.update",
  "title": "Update account",
  "description": "Changes the name or the picture of the signed-in person, in every workspace they are in. It answers a signed-in person only: an API key is not a person and has neither.",
  "verb": "PATCH",
  "path": "/v1/account",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/account\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Ada Lovelace\"\n}'",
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
    "response": "{\n  \"object\": \"account\",\n  \"kind\": \"session\",\n  \"user\": {\n    \"id\": \"usr_demo\",\n    \"name\": \"Ada Lovelace\",\n    \"email\": \"ada@example.com\",\n    \"image\": null\n  },\n  \"workspaces\": [\n    {\n      \"id\": \"ws_demo\",\n      \"name\": \"Acme Mail\",\n      \"image\": null,\n      \"plan\": \"growth\",\n      \"role\": \"owner\",\n      \"current\": true\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_EDIT: DashboardDocsSample = {
  "name": "account.edit",
  "title": "Change sign-in address",
  "description": "Sends a code to a new address for the signed-in person. The account signs in with that address once the code comes back through `account.verify`. It answers a signed-in person only. While two-factor authentication is on it asks for a two-factor code, and otherwise for a sign-in of the last 15 minutes.",
  "verb": "POST",
  "path": "/v1/account/email",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/account/email\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"ada@example.org\",\n  \"twoFactorCode\": \"123456\"\n}'",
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
    "response": "{\n  \"object\": \"account\",\n  \"email\": \"ada@example.org\",\n  \"expiresAt\": \"2026-11-27T09:50:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_VERIFY: DashboardDocsSample = {
  "name": "account.verify",
  "title": "Confirm sign-in address",
  "description": "Takes the code sent by `account.edit` and makes the new address the one the account signs in with. The old address is told, and every other browser the person was signed in with is signed out. It answers a signed-in person only.",
  "verb": "POST",
  "path": "/v1/account/email/verify",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/account/email/verify\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"email\": \"ada@example.org\",\n  \"code\": \"235754\"\n}'",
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
    "response": "{\n  \"object\": \"account\",\n  \"kind\": \"session\",\n  \"user\": {\n    \"id\": \"usr_demo\",\n    \"name\": \"Ada Lovelace\",\n    \"email\": \"ada@example.org\",\n    \"image\": null\n  },\n  \"workspaces\": [\n    {\n      \"id\": \"ws_demo\",\n      \"name\": \"Acme Mail\",\n      \"image\": null,\n      \"plan\": \"growth\",\n      \"role\": \"owner\",\n      \"current\": true\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_REMOVE: DashboardDocsSample = {
  "name": "account.remove",
  "title": "Delete account",
  "description": "Deletes the signed-in person: their sign-in, their sessions, their visits and chats, their place in every workspace, the keys of the programs they signed in, and every workspace they own that nobody else works in. Only that person can, signed in, by sending the address they sign in with, and with a two-factor code while two-factor authentication is on. It is refused while they own a workspace other people work in or one on a paid plan, and on a server a team hosts itself while they own the server. It cannot be undone.",
  "verb": "DELETE",
  "path": "/v1/account",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/account?confirm=ada%40example.com&twoFactorCode=123456\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"account\",\n  \"id\": \"usr_demo\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_INSPECT: DashboardDocsSample = {
  "name": "account.inspect",
  "title": "List your invitations",
  "description": "The workspaces the signed-in person was invited to and has not joined: who invited them, the role they would have and until when it works. Nobody joins a workspace by signing in. It answers a signed-in person only: an API key has no address to invite.",
  "verb": "GET",
  "path": "/v1/account/invitations",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/account/invitations\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"account\",\n  \"invitations\": [\n    {\n      \"id\": \"mem_harbor\",\n      \"workspace\": \"Harbor\",\n      \"image\": null,\n      \"role\": \"member\",\n      \"invitedBy\": \"Grace Hopper\",\n      \"expiresAt\": \"2026-12-04T09:30:00.000Z\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_JOIN: DashboardDocsSample = {
  "name": "account.join",
  "title": "Join a workspace",
  "description": "Accepts an invitation of the signed-in person, who is a member of the workspace from then on, with the role they were invited with. The people there see their name, their address and when they were last active. It answers a signed-in person only.",
  "verb": "POST",
  "path": "/v1/account/invitations/{id}/join",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/account/invitations/mem_harbor/join\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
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
    "response": "{\n  \"id\": \"ws_harbor\",\n  \"name\": \"Harbor\",\n  \"image\": null,\n  \"plan\": \"growth\",\n  \"role\": \"member\",\n  \"current\": false\n}"
  }
}

export const DOCS_SAMPLE_ACCOUNT_DECLINE: DashboardDocsSample = {
  "name": "account.decline",
  "title": "Decline an invitation",
  "description": "Turns down an invitation of the signed-in person. It leaves the team list of the workspace and frees its seat, nobody is emailed, and the workspace can invite the address again. It answers a signed-in person only, with the invitations that are left.",
  "verb": "DELETE",
  "path": "/v1/account/invitations/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/account/invitations/mem_harbor\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"account\",\n  \"invitations\": []\n}"
  }
}
