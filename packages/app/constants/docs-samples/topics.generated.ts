import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_TOPICS_CREATE: DashboardDocsSample = {
  "name": "topics.create",
  "title": "Create topic",
  "description": "Makes a kind of mail readers can say yes or no to, such as product news. A broadcast, an email or the email of an automation that is sent on a topic only reaches the people who get that topic. A workspace takes 100 topics at most.",
  "verb": "POST",
  "path": "/v1/topics",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/topics\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Product news\",\n  \"description\": \"What we shipped, once a month.\"\n}'",
    "sdk": "await opensend.topics.create({\n  name: 'Product news',\n  description: 'What we shipped, once a month.',\n})",
    "python": "opensend.topics.create({\n    \"name\": \"Product news\",\n    \"description\": \"What we shipped, once a month.\",\n})",
    "ruby": "opensend.topics.create(\n  name: \"Product news\",\n  description: \"What we shipped, once a month.\",\n)",
    "go": "result, err := client.Topics.Create(ctx, &opensend.TopicsCreateInput{\n\tName:        \"Product news\",\n\tDescription: opensend.String(\"What we shipped, once a month.\"),\n})",
    "php": "$opensend->topics->create([\n    'name' => 'Product news',\n    'description' => 'What we shipped, once a month.',\n])",
    "java": "opensend.topics().create(Body.of(\n    \"name\", \"Product news\",\n    \"description\", \"What we shipped, once a month.\"\n))",
    "dotnet": "await opensend.Topics.CreateAsync(new Body\n{\n    [\"name\"] = \"Product news\",\n    [\"description\"] = \"What we shipped, once a month.\",\n})",
    "rust": "let result = opensend.topics().create(json!({\n    \"name\": \"Product news\",\n    \"description\": \"What we shipped, once a month.\",\n}))?;",
    "cli": "opensend topics create \\\n  --name 'Product news' \\\n  --description 'What we shipped, once a month.'",
    "mcp": "{\n  \"name\": \"topics_create\",\n  \"arguments\": {\n    \"name\": \"Product news\",\n    \"description\": \"What we shipped, once a month.\"\n  }\n}",
    "response": "{\n  \"object\": \"topic\",\n  \"id\": \"top_02\",\n  \"name\": \"Product news\",\n  \"description\": \"What we shipped, once a month.\",\n  \"defaultSubscription\": \"opt_in\",\n  \"visibility\": \"public\",\n  \"subscription\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TOPICS_LIST: DashboardDocsSample = {
  "name": "topics.list",
  "title": "List topics",
  "description": "The topics of the workspace, newest first. Name a contact to see what that contact gets.",
  "verb": "GET",
  "path": "/v1/topics",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/topics\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.topics.list()",
    "python": "opensend.topics.list()",
    "ruby": "opensend.topics.list",
    "go": "result, err := client.Topics.List(ctx, nil)",
    "php": "$opensend->topics->list()",
    "java": "opensend.topics().list()",
    "dotnet": "await opensend.Topics.ListAsync()",
    "rust": "let result = opensend.topics().list(None)?;",
    "cli": "opensend topics list",
    "mcp": "{\n  \"name\": \"topics_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"topic\",\n      \"id\": \"top_01\",\n      \"name\": \"Release notes\",\n      \"description\": \"What changed, as it ships.\",\n      \"defaultSubscription\": \"opt_in\",\n      \"visibility\": \"public\",\n      \"subscription\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_TOPICS_GET: DashboardDocsSample = {
  "name": "topics.get",
  "title": "Retrieve topic",
  "description": "One topic with what holds for a contact who never chose.",
  "verb": "GET",
  "path": "/v1/topics/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/topics/top_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.topics.get('top_01')",
    "python": "opensend.topics.get(\"top_01\")",
    "ruby": "opensend.topics.get(\"top_01\")",
    "go": "result, err := client.Topics.Get(ctx, \"top_01\")",
    "php": "$opensend->topics->get('top_01')",
    "java": "opensend.topics().get(\"top_01\")",
    "dotnet": "await opensend.Topics.GetAsync(\"top_01\")",
    "rust": "let result = opensend.topics().get(\"top_01\")?;",
    "cli": "opensend topics get top_01",
    "mcp": "{\n  \"name\": \"topics_get\",\n  \"arguments\": {\n    \"id\": \"top_01\"\n  }\n}",
    "response": "{\n  \"object\": \"topic\",\n  \"id\": \"top_01\",\n  \"name\": \"Release notes\",\n  \"description\": \"What changed, as it ships.\",\n  \"defaultSubscription\": \"opt_in\",\n  \"visibility\": \"public\",\n  \"subscription\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_TOPICS_UPDATE: DashboardDocsSample = {
  "name": "topics.update",
  "title": "Update topic",
  "description": "Changes the name, the description or who sees a topic. What holds for a contact who never chose cannot be changed.",
  "verb": "PATCH",
  "path": "/v1/topics/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/topics/top_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Changelog\"\n}'",
    "sdk": "await opensend.topics.update('top_01', {\n  name: 'Changelog',\n})",
    "python": "opensend.topics.update(\"top_01\", {\n    \"name\": \"Changelog\",\n})",
    "ruby": "opensend.topics.update(\"top_01\", name: \"Changelog\")",
    "go": "result, err := client.Topics.Update(ctx, \"top_01\", &opensend.TopicsUpdateInput{\n\tName: opensend.String(\"Changelog\"),\n})",
    "php": "$opensend->topics->update('top_01', ['name' => 'Changelog'])",
    "java": "opensend.topics().update(\"top_01\", Body.of(\"name\", \"Changelog\"))",
    "dotnet": "await opensend.Topics.UpdateAsync(\"top_01\", new Body { [\"name\"] = \"Changelog\" })",
    "rust": "let result = opensend.topics().update(\"top_01\", json!({\"name\": \"Changelog\"}))?;",
    "cli": "opensend topics update top_01 --name Changelog",
    "mcp": "{\n  \"name\": \"topics_update\",\n  \"arguments\": {\n    \"id\": \"top_01\",\n    \"name\": \"Changelog\"\n  }\n}",
    "response": "{\n  \"object\": \"topic\",\n  \"id\": \"top_01\",\n  \"name\": \"Changelog\",\n  \"description\": \"What changed, as it ships.\",\n  \"defaultSubscription\": \"opt_in\",\n  \"visibility\": \"public\",\n  \"subscription\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}

export const DOCS_SAMPLE_TOPICS_REMOVE: DashboardDocsSample = {
  "name": "topics.remove",
  "title": "Delete topic",
  "description": "Deletes a topic. It is refused while something still sends on it: a broadcast that has not been sent, an email that waits for its time, or a step of an automation, in the copy you edit or the published one.",
  "verb": "DELETE",
  "path": "/v1/topics/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/topics/top_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.topics.remove('top_01')",
    "python": "opensend.topics.remove(\"top_01\")",
    "ruby": "opensend.topics.remove(\"top_01\")",
    "go": "result, err := client.Topics.Remove(ctx, \"top_01\")",
    "php": "$opensend->topics->remove('top_01')",
    "java": "opensend.topics().remove(\"top_01\")",
    "dotnet": "await opensend.Topics.RemoveAsync(\"top_01\")",
    "rust": "let result = opensend.topics().remove(\"top_01\")?;",
    "cli": "opensend topics remove top_01 --yes",
    "mcp": "{\n  \"name\": \"topics_remove\",\n  \"arguments\": {\n    \"id\": \"top_01\"\n  }\n}",
    "response": "{\n  \"object\": \"topic\",\n  \"id\": \"top_01\",\n  \"deleted\": true\n}"
  }
}
