import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_ASK_SEND: DashboardDocsSample = {
  "name": "ask.send",
  "title": "Ask the assistant",
  "description": "Answers a question about the workspace by looking it up with the methods of this API. The question can carry files, such as a list of contacts, an email or a screenshot. A change is never carried out by asking: the answer holds the change it proposes, and sending that back as run carries it out.",
  "verb": "POST",
  "path": "/v1/ask",
  "effect": "send",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/ask\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"messages\": [\n    {\n      \"role\": \"user\",\n      \"text\": \"Which domains are not verified yet?\"\n    }\n  ]\n}'",
    "sdk": "await opensend.ask.send({\n  messages: [\n    {\n      role: 'user',\n      text: 'Which domains are not verified yet?',\n    },\n  ],\n})",
    "python": "opensend.ask.send({\n    \"messages\": [\n        {\n            \"role\": \"user\",\n            \"text\": \"Which domains are not verified yet?\",\n        },\n    ],\n})",
    "ruby": "opensend.ask.send(\n  messages: [\n    {\n      role: \"user\",\n      text: \"Which domains are not verified yet?\",\n    },\n  ],\n)",
    "go": "result, err := client.Ask.Send(ctx, &opensend.AskSendInput{\n\tMessages: []opensend.AskSendInputMessages{\n\t\t{\n\t\t\tRole: \"user\",\n\t\t\tText: \"Which domains are not verified yet?\",\n\t\t},\n\t},\n})",
    "php": "$opensend->ask->send([\n    'messages' => [\n        [\n            'role' => 'user',\n            'text' => 'Which domains are not verified yet?',\n        ],\n    ],\n])",
    "java": "opensend.ask().send(Body.of(\n    \"messages\", List.of(\n        Body.of(\n            \"role\", \"user\",\n            \"text\", \"Which domains are not verified yet?\"\n        )\n    )\n))",
    "dotnet": "await opensend.Ask.SendAsync(new Body\n{\n    [\"messages\"] = new[]\n    {\n        new Body\n        {\n            [\"role\"] = \"user\",\n            [\"text\"] = \"Which domains are not verified yet?\",\n        },\n    },\n})",
    "rust": "let result = opensend.ask().send(json!({\n    \"messages\": [\n        {\n            \"role\": \"user\",\n            \"text\": \"Which domains are not verified yet?\",\n        },\n    ],\n}))?;",
    "cli": null,
    "mcp": null,
    "response": "{\n  \"object\": \"ask_answer\",\n  \"text\": \"Two domains are not verified yet: news.example.com is pending and example.org failed its last check.\",\n  \"steps\": [\n    {\n      \"call\": \"domains.list\",\n      \"title\": \"List domains\",\n      \"ok\": true\n    }\n  ],\n  \"proposal\": null,\n  \"result\": null\n}"
  }
}

export const DOCS_SAMPLE_ASK_CHATS: DashboardDocsSample = {
  "name": "ask.chats",
  "title": "List chats",
  "description": "The chats the signed-in person kept with the assistant in the workspace the request acts in, the latest first. It answers a signed-in person only.",
  "verb": "GET",
  "path": "/v1/ask/chats",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/ask/chats\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"chat\",\n      \"id\": \"chat_01\",\n      \"title\": \"Which domains are not verified yet?\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ASK_CHAT: DashboardDocsSample = {
  "name": "ask.chat",
  "title": "Retrieve chat",
  "description": "One kept chat with everything that was said in it. It answers a signed-in person only.",
  "verb": "GET",
  "path": "/v1/ask/chats/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/ask/chats/chat_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"chat\",\n  \"id\": \"chat_01\",\n  \"title\": \"Which domains are not verified yet?\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"entries\": [\n    {\n      \"id\": \"prompt-1\",\n      \"role\": \"user\",\n      \"text\": \"Which domains are not verified yet?\"\n    },\n    {\n      \"id\": \"answer-1\",\n      \"role\": \"assistant\",\n      \"text\": \"Two domains are not verified yet: news.example.com is pending and example.org failed its last check.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_ASK_SAVE: DashboardDocsSample = {
  "name": "ask.save",
  "title": "Keep chat",
  "description": "Keeps a chat for the signed-in person: a new one, or with an id the whole of an earlier one again. The fifty latest are kept. It answers a signed-in person only.",
  "verb": "POST",
  "path": "/v1/ask/chats",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/ask/chats\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"entries\": [\n    {\n      \"id\": \"prompt-1\",\n      \"role\": \"user\",\n      \"text\": \"Which domains are not verified yet?\"\n    }\n  ]\n}'",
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
    "response": "{\n  \"object\": \"chat\",\n  \"id\": \"chat_02\",\n  \"title\": \"Which domains are not verified yet?\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_ASK_FORGET: DashboardDocsSample = {
  "name": "ask.forget",
  "title": "Forget chat",
  "description": "Deletes one kept chat for good. It answers a signed-in person only.",
  "verb": "DELETE",
  "path": "/v1/ask/chats/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/ask/chats/chat_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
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
    "response": "{\n  \"object\": \"chat\",\n  \"id\": \"chat_01\",\n  \"deleted\": true\n}"
  }
}
