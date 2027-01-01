import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_SERVER_GET: DashboardDocsSample = {
  "name": "server.get",
  "title": "Retrieve server settings",
  "description": "The settings of a server a team hosts itself: whether anybody may sign up, and what each workspace on it may use.",
  "verb": "GET",
  "path": "/v1/server",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/server\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.server.get()",
    "python": "opensend.server.get()",
    "ruby": "opensend.server.get",
    "go": "result, err := client.Server.Get(ctx)",
    "php": "$opensend->server->get()",
    "java": "opensend.server().get()",
    "dotnet": "await opensend.Server.GetAsync()",
    "rust": "let result = opensend.server().get()?;",
    "cli": "opensend server get",
    "mcp": "{\n  \"name\": \"server_get\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"server\",\n  \"selfHosted\": true,\n  \"owner\": false,\n  \"signUps\": \"open\",\n  \"limits\": [\n    {\n      \"id\": \"transactional\",\n      \"limit\": 25000\n    },\n    {\n      \"id\": \"marketing\",\n      \"limit\": null\n    },\n    {\n      \"id\": \"contacts\",\n      \"limit\": 10000\n    },\n    {\n      \"id\": \"domains\",\n      \"limit\": null\n    },\n    {\n      \"id\": \"members\",\n      \"limit\": null\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_SERVER_INSPECT: DashboardDocsSample = {
  "name": "server.inspect",
  "title": "Inspect how the server sends",
  "description": "How a server a team hosts itself sends email: with the engine on the server, or through Nextmail, OpenEmail, Cloudflare Email or Amazon SES. It says whether a key is saved and never the key. Only the owner of the server, signed in, is told how many domains it holds, and on our cloud it says the email goes through Nextmail.",
  "verb": "GET",
  "path": "/v1/server/sending",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/server/sending\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.server.inspect()",
    "python": "opensend.server.inspect()",
    "ruby": "opensend.server.inspect_",
    "go": "result, err := client.Server.Inspect(ctx)",
    "php": "$opensend->server->inspect()",
    "java": "opensend.server().inspect()",
    "dotnet": "await opensend.Server.InspectAsync()",
    "rust": "let result = opensend.server().inspect()?;",
    "cli": "opensend server inspect",
    "mcp": "{\n  \"name\": \"server_inspect\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"server_sending\",\n  \"way\": null,\n  \"running\": null,\n  \"key\": false,\n  \"openEmailKey\": false,\n  \"cloudflareToken\": false,\n  \"amazonSesKey\": false,\n  \"amazonSesRegion\": null,\n  \"tracking\": true,\n  \"engine\": false,\n  \"domains\": null,\n  \"smtp\": null\n}"
  }
}

export const DOCS_SAMPLE_SERVER_UPDATE: DashboardDocsSample = {
  "name": "server.update",
  "title": "Update server settings",
  "description": "Opens or closes sign-ups, changes what each workspace may use, or chooses how the server sends. Only the owner of the server can, signed in: a key belongs to one workspace, and these settings govern all of them.",
  "verb": "PATCH",
  "path": "/v1/server",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/server\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"signUps\": \"closed\",\n  \"limits\": {\n    \"transactional\": 50000,\n    \"members\": 25\n  }\n}'",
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
    "response": "{\n  \"object\": \"server\",\n  \"selfHosted\": true,\n  \"owner\": true,\n  \"signUps\": \"closed\",\n  \"limits\": [\n    {\n      \"id\": \"transactional\",\n      \"limit\": 50000\n    },\n    {\n      \"id\": \"marketing\",\n      \"limit\": null\n    },\n    {\n      \"id\": \"contacts\",\n      \"limit\": 10000\n    },\n    {\n      \"id\": \"domains\",\n      \"limit\": null\n    },\n    {\n      \"id\": \"members\",\n      \"limit\": 25\n    }\n  ]\n}"
  }
}
