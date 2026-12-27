import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_AUDIENCES_CREATE: DashboardDocsSample = {
  "name": "audiences.create",
  "title": "Create audience",
  "description": "Creates an empty audience that contacts can join and broadcasts can be sent to.",
  "verb": "POST",
  "path": "/v1/audiences",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/audiences\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Beta testers\"\n}'",
    "sdk": "await opensend.audiences.create({\n  name: 'Beta testers',\n})",
    "python": "opensend.audiences.create({\n    \"name\": \"Beta testers\",\n})",
    "ruby": "opensend.audiences.create(name: \"Beta testers\")",
    "go": "result, err := client.Audiences.Create(ctx, &opensend.AudiencesCreateInput{\n\tName: \"Beta testers\",\n})",
    "php": "$opensend->audiences->create(['name' => 'Beta testers'])",
    "java": "opensend.audiences().create(Body.of(\"name\", \"Beta testers\"))",
    "dotnet": "await opensend.Audiences.CreateAsync(new Body { [\"name\"] = \"Beta testers\" })",
    "rust": "let result = opensend.audiences().create(json!({\"name\": \"Beta testers\"}))?;",
    "cli": "opensend audiences create --name 'Beta testers'",
    "mcp": "{\n  \"name\": \"audiences_create\",\n  \"arguments\": {\n    \"name\": \"Beta testers\"\n  }\n}",
    "response": "{\n  \"object\": \"audience\",\n  \"id\": \"aud_04\",\n  \"name\": \"Beta testers\",\n  \"contacts\": 0,\n  \"subscribed\": 0,\n  \"unsubscribed\": 0,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_LIST: DashboardDocsSample = {
  "name": "audiences.list",
  "title": "List audiences",
  "description": "The audiences of the workspace with how many contacts each holds.",
  "verb": "GET",
  "path": "/v1/audiences",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/audiences\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.audiences.list()",
    "python": "opensend.audiences.list()",
    "ruby": "opensend.audiences.list",
    "go": "result, err := client.Audiences.List(ctx, nil)",
    "php": "$opensend->audiences->list()",
    "java": "opensend.audiences().list()",
    "dotnet": "await opensend.Audiences.ListAsync()",
    "rust": "let result = opensend.audiences().list(None)?;",
    "cli": "opensend audiences list",
    "mcp": "{\n  \"name\": \"audiences_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"audience\",\n      \"id\": \"aud_03\",\n      \"name\": \"Beta testers\",\n      \"contacts\": 248,\n      \"subscribed\": 244,\n      \"unsubscribed\": 4,\n      \"createdAt\": \"2026-11-22T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"audience\",\n      \"id\": \"aud_02\",\n      \"name\": \"Product updates\",\n      \"contacts\": 3912,\n      \"subscribed\": 3845,\n      \"unsubscribed\": 67,\n      \"createdAt\": \"2026-11-04T09:30:00.000Z\"\n    },\n    {\n      \"object\": \"audience\",\n      \"id\": \"aud_01\",\n      \"name\": \"Newsletter\",\n      \"contacts\": 12482,\n      \"subscribed\": 12105,\n      \"unsubscribed\": 377,\n      \"createdAt\": \"2026-08-18T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 3,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_GET: DashboardDocsSample = {
  "name": "audiences.get",
  "title": "Retrieve audience",
  "description": "One audience with how many contacts it holds.",
  "verb": "GET",
  "path": "/v1/audiences/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/audiences/aud_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.audiences.get('aud_01')",
    "python": "opensend.audiences.get(\"aud_01\")",
    "ruby": "opensend.audiences.get(\"aud_01\")",
    "go": "result, err := client.Audiences.Get(ctx, \"aud_01\")",
    "php": "$opensend->audiences->get('aud_01')",
    "java": "opensend.audiences().get(\"aud_01\")",
    "dotnet": "await opensend.Audiences.GetAsync(\"aud_01\")",
    "rust": "let result = opensend.audiences().get(\"aud_01\")?;",
    "cli": "opensend audiences get aud_01",
    "mcp": "{\n  \"name\": \"audiences_get\",\n  \"arguments\": {\n    \"id\": \"aud_01\"\n  }\n}",
    "response": "{\n  \"object\": \"audience\",\n  \"id\": \"aud_01\",\n  \"name\": \"Newsletter\",\n  \"contacts\": 12482,\n  \"subscribed\": 12105,\n  \"unsubscribed\": 377,\n  \"createdAt\": \"2026-08-18T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_UPDATE: DashboardDocsSample = {
  "name": "audiences.update",
  "title": "Rename audience",
  "description": "Gives an audience another name. Its contacts and its broadcasts stay as they are.",
  "verb": "PATCH",
  "path": "/v1/audiences/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/audiences/aud_03\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Early access\"\n}'",
    "sdk": "await opensend.audiences.update('aud_03', {\n  name: 'Early access',\n})",
    "python": "opensend.audiences.update(\"aud_03\", {\n    \"name\": \"Early access\",\n})",
    "ruby": "opensend.audiences.update(\"aud_03\", name: \"Early access\")",
    "go": "result, err := client.Audiences.Update(ctx, \"aud_03\", &opensend.AudiencesUpdateInput{\n\tName: \"Early access\",\n})",
    "php": "$opensend->audiences->update('aud_03', ['name' => 'Early access'])",
    "java": "opensend.audiences().update(\"aud_03\", Body.of(\"name\", \"Early access\"))",
    "dotnet": "await opensend.Audiences.UpdateAsync(\"aud_03\", new Body\n{\n    [\"name\"] = \"Early access\",\n})",
    "rust": "let result = opensend.audiences().update(\"aud_03\", json!({\n    \"name\": \"Early access\",\n}))?;",
    "cli": "opensend audiences update aud_03 --name 'Early access'",
    "mcp": "{\n  \"name\": \"audiences_update\",\n  \"arguments\": {\n    \"id\": \"aud_03\",\n    \"name\": \"Early access\"\n  }\n}",
    "response": "{\n  \"object\": \"audience\",\n  \"id\": \"aud_03\",\n  \"name\": \"Early access\",\n  \"contacts\": 248,\n  \"subscribed\": 244,\n  \"unsubscribed\": 4,\n  \"createdAt\": \"2026-11-22T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_REMOVE: DashboardDocsSample = {
  "name": "audiences.remove",
  "title": "Delete audience",
  "description": "Deletes an audience. Its contacts stay in the workspace and in their other audiences.",
  "verb": "DELETE",
  "path": "/v1/audiences/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/audiences/aud_03\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.audiences.remove('aud_03')",
    "python": "opensend.audiences.remove(\"aud_03\")",
    "ruby": "opensend.audiences.remove(\"aud_03\")",
    "go": "result, err := client.Audiences.Remove(ctx, \"aud_03\")",
    "php": "$opensend->audiences->remove('aud_03')",
    "java": "opensend.audiences().remove(\"aud_03\")",
    "dotnet": "await opensend.Audiences.RemoveAsync(\"aud_03\")",
    "rust": "let result = opensend.audiences().remove(\"aud_03\")?;",
    "cli": "opensend audiences remove aud_03 --yes",
    "mcp": "{\n  \"name\": \"audiences_remove\",\n  \"arguments\": {\n    \"id\": \"aud_03\"\n  }\n}",
    "response": "{\n  \"object\": \"audience\",\n  \"id\": \"aud_03\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_JOIN: DashboardDocsSample = {
  "name": "audiences.join",
  "title": "Add contact to audience",
  "description": "Puts a contact of the workspace into an audience. A contact can be in 50 audiences at most, and one that is already in it stays as it is.",
  "verb": "POST",
  "path": "/v1/audiences/{id}/contacts/{contact}",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/audiences/aud_02/contacts/ada%40example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.audiences.join('aud_02', {\n  contact: 'ada@example.com',\n})",
    "python": "opensend.audiences.join(\"aud_02\", {\n    \"contact\": \"ada@example.com\",\n})",
    "ruby": "opensend.audiences.join(\"aud_02\", contact: \"ada@example.com\")",
    "go": "result, err := client.Audiences.Join(ctx, \"aud_02\", &opensend.AudiencesJoinInput{\n\tContact: \"ada@example.com\",\n})",
    "php": "$opensend->audiences->join('aud_02', ['contact' => 'ada@example.com'])",
    "java": "opensend.audiences().join(\"aud_02\", Body.of(\"contact\", \"ada@example.com\"))",
    "dotnet": "await opensend.Audiences.JoinAsync(\"aud_02\", new Body\n{\n    [\"contact\"] = \"ada@example.com\",\n})",
    "rust": "let result = opensend.audiences().join(\"aud_02\", json!({\n    \"contact\": \"ada@example.com\",\n}))?;",
    "cli": "opensend audiences join aud_02 ada@example.com",
    "mcp": "{\n  \"name\": \"audiences_join\",\n  \"arguments\": {\n    \"id\": \"aud_02\",\n    \"contact\": \"ada@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_486cf92a1e02a43d335e2ff1\",\n  \"email\": \"ada@example.com\",\n  \"firstName\": \"Ada\",\n  \"lastName\": \"Lovelace\",\n  \"status\": \"subscribed\",\n  \"unsubscribedAt\": null,\n  \"unsubscribeReason\": null,\n  \"properties\": {},\n  \"audienceIds\": [\n    \"aud_01\",\n    \"aud_02\"\n  ],\n  \"topics\": {},\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}

export const DOCS_SAMPLE_AUDIENCES_LEAVE: DashboardDocsSample = {
  "name": "audiences.leave",
  "title": "Remove contact from audience",
  "description": "Takes a contact out of one audience. The contact stays in the workspace and in their other audiences.",
  "verb": "DELETE",
  "path": "/v1/audiences/{id}/contacts/{contact}",
  "effect": "write",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/audiences/aud_01/contacts/ada%40example.com\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.audiences.leave('aud_01', {\n  contact: 'ada@example.com',\n})",
    "python": "opensend.audiences.leave(\"aud_01\", {\n    \"contact\": \"ada@example.com\",\n})",
    "ruby": "opensend.audiences.leave(\"aud_01\", contact: \"ada@example.com\")",
    "go": "result, err := client.Audiences.Leave(ctx, \"aud_01\", &opensend.AudiencesLeaveInput{\n\tContact: \"ada@example.com\",\n})",
    "php": "$opensend->audiences->leave('aud_01', ['contact' => 'ada@example.com'])",
    "java": "opensend.audiences().leave(\"aud_01\", Body.of(\"contact\", \"ada@example.com\"))",
    "dotnet": "await opensend.Audiences.LeaveAsync(\"aud_01\", new Body\n{\n    [\"contact\"] = \"ada@example.com\",\n})",
    "rust": "let result = opensend.audiences().leave(\"aud_01\", json!({\n    \"contact\": \"ada@example.com\",\n}))?;",
    "cli": "opensend audiences leave aud_01 ada@example.com",
    "mcp": "{\n  \"name\": \"audiences_leave\",\n  \"arguments\": {\n    \"id\": \"aud_01\",\n    \"contact\": \"ada@example.com\"\n  }\n}",
    "response": "{\n  \"object\": \"contact\",\n  \"id\": \"con_486cf92a1e02a43d335e2ff1\",\n  \"email\": \"ada@example.com\",\n  \"firstName\": \"Ada\",\n  \"lastName\": \"Lovelace\",\n  \"status\": \"subscribed\",\n  \"unsubscribedAt\": null,\n  \"unsubscribeReason\": null,\n  \"properties\": {},\n  \"audienceIds\": [],\n  \"topics\": {},\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}
