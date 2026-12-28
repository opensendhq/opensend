import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_IMPORTS_INSPECT: DashboardDocsSample = {
  "name": "imports.inspect",
  "title": "Look into another account",
  "description": "Counts what a key can read in a Resend account: domains, contacts, templates, webhooks and the rest, and says which of them an import brings over. It reads and changes nothing, there or here, and the key is not kept.",
  "verb": "POST",
  "path": "/v1/imports/inspect",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/imports/inspect\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"apiKey\": \"re_full_access_sample_key\"\n}'",
    "sdk": "await opensend.imports.inspect({\n  apiKey: 're_full_access_sample_key',\n})",
    "python": "opensend.imports.inspect({\n    \"apiKey\": \"re_full_access_sample_key\",\n})",
    "ruby": "opensend.imports.inspect_(apiKey: \"re_full_access_sample_key\")",
    "go": "result, err := client.Imports.Inspect(ctx, &opensend.ImportsInspectInput{\n\tAPIKey: \"re_full_access_sample_key\",\n})",
    "php": "$opensend->imports->inspect(['apiKey' => 're_full_access_sample_key'])",
    "java": "opensend.imports().inspect(Body.of(\"apiKey\", \"re_full_access_sample_key\"))",
    "dotnet": "await opensend.Imports.InspectAsync(new Body\n{\n    [\"apiKey\"] = \"re_full_access_sample_key\",\n})",
    "rust": "let result = opensend.imports().inspect(json!({\n    \"apiKey\": \"re_full_access_sample_key\",\n}))?;",
    "cli": "opensend imports inspect --api-key re_full_access_sample_key",
    "mcp": "{\n  \"name\": \"imports_inspect\",\n  \"arguments\": {\n    \"apiKey\": \"re_full_access_sample_key\"\n  }\n}",
    "response": "{\n  \"object\": \"import_inventory\",\n  \"source\": \"resend\",\n  \"resources\": [\n    {\n      \"resource\": \"domains\",\n      \"count\": 3,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"They arrive waiting for their DNS records, which are different here.\"\n    },\n    {\n      \"resource\": \"suppressions\",\n      \"count\": 3,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"\"\n    },\n    {\n      \"resource\": \"audiences\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Each segment becomes an audience with the same name.\"\n    },\n    {\n      \"resource\": \"contacts\",\n      \"count\": 5,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Each person comes over once, with their address, their names and whether they are subscribed, and joins the audience of every segment they are in.\"\n    },\n    {\n      \"resource\": \"templates\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"They keep their alias, and the published ones arrive published.\"\n    },\n    {\n      \"resource\": \"broadcasts\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Only the drafts. Broadcasts that were sent or are queued stay at Resend.\"\n    },\n    {\n      \"resource\": \"webhooks\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Each endpoint keeps the signing secret it has, so the code that checks it does not change.\"\n    },\n    {\n      \"resource\": \"api_keys\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Only their names. A key cannot be read from Resend, so enroll the ones your programs hold.\"\n    },\n    {\n      \"resource\": \"topics\",\n      \"count\": 1,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"The topics, then what each contact chose. That part takes one request for each contact, about four a second.\"\n    },\n    {\n      \"resource\": \"contact_properties\",\n      \"count\": 1,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"The properties with their types and fallbacks, then what each contact holds. That part takes one request for each contact, about four a second.\"\n    },\n    {\n      \"resource\": \"automations\",\n      \"count\": 4,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"They arrive as drafts with the same steps, whatever their status at Resend, so nothing runs until you publish each one. One with a step that cannot work the same way here is left out and named.\"\n    },\n    {\n      \"resource\": \"events\",\n      \"count\": 5,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Each event comes over with the types of its data, so automations and the event picker know it. The events that were sent stay at Resend, which cannot list them.\"\n    },\n    {\n      \"resource\": \"inboxes\",\n      \"count\": 2,\n      \"more\": false,\n      \"importable\": true,\n      \"note\": \"Each arrives with its address, its names, its labels and its agent, as it was set. Its threads, drafts and mail stay at Resend.\"\n    }\n  ]\n}"
  }
}

export const DOCS_SAMPLE_IMPORTS_CREATE: DashboardDocsSample = {
  "name": "imports.create",
  "title": "Start import",
  "description": "Brings a Resend account over: its domains, inboxes with their labels and agents, suppression list, segments as audiences, contacts with their properties and topics, templates, draft broadcasts, webhooks, event definitions and automations, and the names of its API keys, listed in the report for you to enroll. It runs in the background, one import at a time in a workspace, and leaves out the contacts the plan has no room for. It can be run again without making anything twice: a contact already here joins the audiences of its segments, is unsubscribed when Resend has it unsubscribed, and takes the property values and topic choices it has there, but a topic somebody left here stays left. Nothing arrives in a state that sends: an automation comes as a draft to check and publish, and one that cannot work the same way here is named and left out. The key is kept sealed only while the import runs, and an import still running a day after it started stops as `failed`.",
  "verb": "POST",
  "path": "/v1/imports",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/imports\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"apiKey\": \"re_full_access_sample_key\",\n  \"resources\": [\n    \"templates\"\n  ]\n}'",
    "sdk": "await opensend.imports.create({\n  apiKey: 're_full_access_sample_key',\n  resources: ['templates'],\n})",
    "python": "opensend.imports.create({\n    \"apiKey\": \"re_full_access_sample_key\",\n    \"resources\": [\"templates\"],\n})",
    "ruby": "opensend.imports.create(\n  apiKey: \"re_full_access_sample_key\",\n  resources: [\"templates\"],\n)",
    "go": "result, err := client.Imports.Create(ctx, &opensend.ImportsCreateInput{\n\tAPIKey:    \"re_full_access_sample_key\",\n\tResources: []string{\"templates\"},\n})",
    "php": "$opensend->imports->create([\n    'apiKey' => 're_full_access_sample_key',\n    'resources' => ['templates'],\n])",
    "java": "opensend.imports().create(Body.of(\n    \"apiKey\", \"re_full_access_sample_key\",\n    \"resources\", List.of(\"templates\")\n))",
    "dotnet": "await opensend.Imports.CreateAsync(new Body\n{\n    [\"apiKey\"] = \"re_full_access_sample_key\",\n    [\"resources\"] = new[] { \"templates\" },\n})",
    "rust": "let result = opensend.imports().create(json!({\n    \"apiKey\": \"re_full_access_sample_key\",\n    \"resources\": [\"templates\"],\n}))?;",
    "cli": "opensend imports create \\\n  --api-key re_full_access_sample_key \\\n  --resources templates",
    "mcp": "{\n  \"name\": \"imports_create\",\n  \"arguments\": {\n    \"apiKey\": \"re_full_access_sample_key\",\n    \"resources\": [\n      \"templates\"\n    ]\n  }\n}",
    "response": "{\n  \"object\": \"import\",\n  \"id\": \"imp_01\",\n  \"source\": \"resend\",\n  \"status\": \"queued\",\n  \"resources\": [\n    \"templates\"\n  ],\n  \"step\": null,\n  \"report\": [\n    {\n      \"resource\": \"templates\",\n      \"found\": 0,\n      \"created\": 0,\n      \"reused\": 0,\n      \"skipped\": 0,\n      \"notes\": []\n    }\n  ],\n  \"error\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"finishedAt\": null\n}"
  }
}

export const DOCS_SAMPLE_IMPORTS_GET: DashboardDocsSample = {
  "name": "imports.get",
  "title": "Retrieve import",
  "description": "One import with where it stands and its report so far.",
  "verb": "GET",
  "path": "/v1/imports/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/imports/imp_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.imports.get('imp_01')",
    "python": "opensend.imports.get(\"imp_01\")",
    "ruby": "opensend.imports.get(\"imp_01\")",
    "go": "result, err := client.Imports.Get(ctx, \"imp_01\")",
    "php": "$opensend->imports->get('imp_01')",
    "java": "opensend.imports().get(\"imp_01\")",
    "dotnet": "await opensend.Imports.GetAsync(\"imp_01\")",
    "rust": "let result = opensend.imports().get(\"imp_01\")?;",
    "cli": "opensend imports get imp_01",
    "mcp": "{\n  \"name\": \"imports_get\",\n  \"arguments\": {\n    \"id\": \"imp_01\"\n  }\n}",
    "response": "{\n  \"object\": \"import\",\n  \"id\": \"imp_01\",\n  \"source\": \"resend\",\n  \"status\": \"completed\",\n  \"resources\": [\n    \"templates\"\n  ],\n  \"step\": null,\n  \"report\": [\n    {\n      \"resource\": \"templates\",\n      \"found\": 2,\n      \"created\": 2,\n      \"reused\": 0,\n      \"skipped\": 0,\n      \"notes\": [\n        {\n          \"name\": \"Password reset\",\n          \"reason\": \"{{{user.link}}} has no equivalent here and was left as written.\",\n          \"domainId\": null\n        },\n        {\n          \"name\": \"Password reset\",\n          \"reason\": \"The alias password-reset was taken, so it got password-reset-resend. Sends that name the old alias reach the other template.\",\n          \"domainId\": null\n        }\n      ]\n    }\n  ],\n  \"error\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"finishedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_IMPORTS_LIST: DashboardDocsSample = {
  "name": "imports.list",
  "title": "List imports",
  "description": "The imports of the workspace, newest first, each with its report.",
  "verb": "GET",
  "path": "/v1/imports",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/imports?limit=10\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.imports.list({\n  limit: 10,\n})",
    "python": "opensend.imports.list({\n    \"limit\": 10,\n})",
    "ruby": "opensend.imports.list(limit: 10)",
    "go": "result, err := client.Imports.List(ctx, &opensend.ImportsListInput{\n\tLimit: opensend.Int(10),\n})",
    "php": "$opensend->imports->list(['limit' => 10])",
    "java": "opensend.imports().list(Body.of(\"limit\", 10))",
    "dotnet": "await opensend.Imports.ListAsync(new Body { [\"limit\"] = 10 })",
    "rust": "let result = opensend.imports().list(json!({\"limit\": 10}))?;",
    "cli": "opensend imports list --limit 10",
    "mcp": "{\n  \"name\": \"imports_list\",\n  \"arguments\": {\n    \"limit\": 10\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"import\",\n      \"id\": \"imp_01\",\n      \"source\": \"resend\",\n      \"status\": \"completed\",\n      \"resources\": [\n        \"templates\"\n      ],\n      \"step\": null,\n      \"report\": [\n        {\n          \"resource\": \"templates\",\n          \"found\": 2,\n          \"created\": 2,\n          \"reused\": 0,\n          \"skipped\": 0,\n          \"notes\": [\n            {\n              \"name\": \"Password reset\",\n              \"reason\": \"{{{user.link}}} has no equivalent here and was left as written.\",\n              \"domainId\": null\n            },\n            {\n              \"name\": \"Password reset\",\n              \"reason\": \"The alias password-reset was taken, so it got password-reset-resend. Sends that name the old alias reach the other template.\",\n              \"domainId\": null\n            }\n          ]\n        }\n      ],\n      \"error\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"finishedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_IMPORTS_CANCEL: DashboardDocsSample = {
  "name": "imports.cancel",
  "title": "Cancel import",
  "description": "Stops an import that is queued or running and wipes its key. What it already brought over stays.",
  "verb": "POST",
  "path": "/v1/imports/{id}/cancel",
  "effect": "destroy",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/imports/imp_01/cancel\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.imports.cancel('imp_01')",
    "python": "opensend.imports.cancel(\"imp_01\")",
    "ruby": "opensend.imports.cancel(\"imp_01\")",
    "go": "result, err := client.Imports.Cancel(ctx, \"imp_01\")",
    "php": "$opensend->imports->cancel('imp_01')",
    "java": "opensend.imports().cancel(\"imp_01\")",
    "dotnet": "await opensend.Imports.CancelAsync(\"imp_01\")",
    "rust": "let result = opensend.imports().cancel(\"imp_01\")?;",
    "cli": "opensend imports cancel imp_01 --yes",
    "mcp": "{\n  \"name\": \"imports_cancel\",\n  \"arguments\": {\n    \"id\": \"imp_01\"\n  }\n}",
    "response": "{\n  \"object\": \"import\",\n  \"id\": \"imp_01\",\n  \"source\": \"resend\",\n  \"status\": \"canceled\",\n  \"resources\": [\n    \"templates\"\n  ],\n  \"step\": null,\n  \"report\": [\n    {\n      \"resource\": \"templates\",\n      \"found\": 0,\n      \"created\": 0,\n      \"reused\": 0,\n      \"skipped\": 0,\n      \"notes\": []\n    }\n  ],\n  \"error\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"finishedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}
