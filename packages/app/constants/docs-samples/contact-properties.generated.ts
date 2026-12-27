import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_CONTACT_PROPERTIES_CREATE: DashboardDocsSample = {
  "name": "contactProperties.create",
  "title": "Create contact property",
  "description": "Names a value every contact can hold, with its type and what to use when a contact has none. From then on a value of another type is refused, and broadcasts and automations fill `{{key}}` with the value or the fallback. A workspace takes 100 properties at most.",
  "verb": "POST",
  "path": "/v1/contact-properties",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/contact-properties\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"key\": \"company\",\n  \"type\": \"string\",\n  \"fallback\": \"your company\"\n}'",
    "sdk": "await opensend.contactProperties.create({\n  key: 'company',\n  type: 'string',\n  fallback: 'your company',\n})",
    "python": "opensend.contact_properties.create({\n    \"key\": \"company\",\n    \"type\": \"string\",\n    \"fallback\": \"your company\",\n})",
    "ruby": "opensend.contact_properties.create(\n  key: \"company\",\n  type: \"string\",\n  fallback: \"your company\",\n)",
    "go": "result, err := client.ContactProperties.Create(ctx, &opensend.ContactPropertiesCreateInput{\n\tKey:      \"company\",\n\tType:     opensend.String(\"string\"),\n\tFallback: opensend.NewNullable[any](\"your company\"),\n})",
    "php": "$opensend->contactProperties->create([\n    'key' => 'company',\n    'type' => 'string',\n    'fallback' => 'your company',\n])",
    "java": "opensend.contactProperties().create(Body.of(\n    \"key\", \"company\",\n    \"type\", \"string\",\n    \"fallback\", \"your company\"\n))",
    "dotnet": "await opensend.ContactProperties.CreateAsync(new Body\n{\n    [\"key\"] = \"company\",\n    [\"type\"] = \"string\",\n    [\"fallback\"] = \"your company\",\n})",
    "rust": "let result = opensend.contact_properties().create(json!({\n    \"key\": \"company\",\n    \"type\": \"string\",\n    \"fallback\": \"your company\",\n}))?;",
    "cli": "opensend contact-properties create \\\n  --key company \\\n  --type string \\\n  --fallback '\"your company\"'",
    "mcp": "{\n  \"name\": \"contact_properties_create\",\n  \"arguments\": {\n    \"key\": \"company\",\n    \"type\": \"string\",\n    \"fallback\": \"your company\"\n  }\n}",
    "response": "{\n  \"object\": \"contact_property\",\n  \"id\": \"prop_company\",\n  \"key\": \"company\",\n  \"type\": \"string\",\n  \"fallback\": \"your company\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACT_PROPERTIES_LIST: DashboardDocsSample = {
  "name": "contactProperties.list",
  "title": "List contact properties",
  "description": "The properties of the workspace, newest first, with their types and fallbacks.",
  "verb": "GET",
  "path": "/v1/contact-properties",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/contact-properties\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contactProperties.list()",
    "python": "opensend.contact_properties.list()",
    "ruby": "opensend.contact_properties.list",
    "go": "result, err := client.ContactProperties.List(ctx, nil)",
    "php": "$opensend->contactProperties->list()",
    "java": "opensend.contactProperties().list()",
    "dotnet": "await opensend.ContactProperties.ListAsync()",
    "rust": "let result = opensend.contact_properties().list(None)?;",
    "cli": "opensend contact-properties list",
    "mcp": "{\n  \"name\": \"contact_properties_list\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"contact_property\",\n      \"id\": \"prop_plan\",\n      \"key\": \"plan\",\n      \"type\": \"string\",\n      \"fallback\": \"free\",\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_CONTACT_PROPERTIES_GET: DashboardDocsSample = {
  "name": "contactProperties.get",
  "title": "Retrieve contact property",
  "description": "One property with its type and its fallback.",
  "verb": "GET",
  "path": "/v1/contact-properties/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/contact-properties/prop_plan\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contactProperties.get('prop_plan')",
    "python": "opensend.contact_properties.get(\"prop_plan\")",
    "ruby": "opensend.contact_properties.get(\"prop_plan\")",
    "go": "result, err := client.ContactProperties.Get(ctx, \"prop_plan\")",
    "php": "$opensend->contactProperties->get('prop_plan')",
    "java": "opensend.contactProperties().get(\"prop_plan\")",
    "dotnet": "await opensend.ContactProperties.GetAsync(\"prop_plan\")",
    "rust": "let result = opensend.contact_properties().get(\"prop_plan\")?;",
    "cli": "opensend contact-properties get prop_plan",
    "mcp": "{\n  \"name\": \"contact_properties_get\",\n  \"arguments\": {\n    \"id\": \"prop_plan\"\n  }\n}",
    "response": "{\n  \"object\": \"contact_property\",\n  \"id\": \"prop_plan\",\n  \"key\": \"plan\",\n  \"type\": \"string\",\n  \"fallback\": \"free\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACT_PROPERTIES_UPDATE: DashboardDocsSample = {
  "name": "contactProperties.update",
  "title": "Update contact property",
  "description": "Changes the fallback of a property. Its key and its type stay as they are.",
  "verb": "PATCH",
  "path": "/v1/contact-properties/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/contact-properties/prop_plan\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"fallback\": \"trial\"\n}'",
    "sdk": "await opensend.contactProperties.update('prop_plan', {\n  fallback: 'trial',\n})",
    "python": "opensend.contact_properties.update(\"prop_plan\", {\n    \"fallback\": \"trial\",\n})",
    "ruby": "opensend.contact_properties.update(\"prop_plan\", fallback: \"trial\")",
    "go": "result, err := client.ContactProperties.Update(ctx, \"prop_plan\", &opensend.ContactPropertiesUpdateInput{\n\tFallback: \"trial\",\n})",
    "php": "$opensend->contactProperties->update('prop_plan', ['fallback' => 'trial'])",
    "java": "opensend.contactProperties().update(\"prop_plan\", Body.of(\"fallback\", \"trial\"))",
    "dotnet": "await opensend.ContactProperties.UpdateAsync(\"prop_plan\", new Body\n{\n    [\"fallback\"] = \"trial\",\n})",
    "rust": "let result = opensend.contact_properties().update(\"prop_plan\", json!({\n    \"fallback\": \"trial\",\n}))?;",
    "cli": "opensend contact-properties update prop_plan --fallback '\"trial\"'",
    "mcp": "{\n  \"name\": \"contact_properties_update\",\n  \"arguments\": {\n    \"id\": \"prop_plan\",\n    \"fallback\": \"trial\"\n  }\n}",
    "response": "{\n  \"object\": \"contact_property\",\n  \"id\": \"prop_plan\",\n  \"key\": \"plan\",\n  \"type\": \"string\",\n  \"fallback\": \"trial\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_CONTACT_PROPERTIES_REMOVE: DashboardDocsSample = {
  "name": "contactProperties.remove",
  "title": "Delete contact property",
  "description": "Deletes a property. The values contacts hold under its key stay on them, with no type and no fallback.",
  "verb": "DELETE",
  "path": "/v1/contact-properties/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/contact-properties/prop_plan\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.contactProperties.remove('prop_plan')",
    "python": "opensend.contact_properties.remove(\"prop_plan\")",
    "ruby": "opensend.contact_properties.remove(\"prop_plan\")",
    "go": "result, err := client.ContactProperties.Remove(ctx, \"prop_plan\")",
    "php": "$opensend->contactProperties->remove('prop_plan')",
    "java": "opensend.contactProperties().remove(\"prop_plan\")",
    "dotnet": "await opensend.ContactProperties.RemoveAsync(\"prop_plan\")",
    "rust": "let result = opensend.contact_properties().remove(\"prop_plan\")?;",
    "cli": "opensend contact-properties remove prop_plan --yes",
    "mcp": "{\n  \"name\": \"contact_properties_remove\",\n  \"arguments\": {\n    \"id\": \"prop_plan\"\n  }\n}",
    "response": "{\n  \"object\": \"contact_property\",\n  \"id\": \"prop_plan\",\n  \"deleted\": true\n}"
  }
}
