import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_LABELS_CREATE: DashboardDocsSample = {
  "name": "labels.create",
  "title": "Create label",
  "description": "Makes a label for the threads of one inbox, such as Billing. An inbox takes 100 labels at most, and `inboxes.get` lists them.",
  "verb": "POST",
  "path": "/v1/inboxes/{id}/labels",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/inboxes/inb_01/labels\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Refund\",\n  \"color\": \"#DC2626\"\n}'",
    "sdk": "await opensend.labels.create('inb_01', {\n  name: 'Refund',\n  color: '#DC2626',\n})",
    "python": "opensend.labels.create(\"inb_01\", {\n    \"name\": \"Refund\",\n    \"color\": \"#DC2626\",\n})",
    "ruby": "opensend.labels.create(\"inb_01\", name: \"Refund\", color: \"#DC2626\")",
    "go": "result, err := client.Labels.Create(ctx, \"inb_01\", &opensend.LabelsCreateInput{\n\tName:  \"Refund\",\n\tColor: opensend.String(\"#DC2626\"),\n})",
    "php": "$opensend->labels->create('inb_01', ['name' => 'Refund', 'color' => '#DC2626'])",
    "java": "opensend.labels().create(\"inb_01\", Body.of(\n    \"name\", \"Refund\",\n    \"color\", \"#DC2626\"\n))",
    "dotnet": "await opensend.Labels.CreateAsync(\"inb_01\", new Body\n{\n    [\"name\"] = \"Refund\",\n    [\"color\"] = \"#DC2626\",\n})",
    "rust": "let result = opensend.labels().create(\"inb_01\", json!({\n    \"name\": \"Refund\",\n    \"color\": \"#DC2626\",\n}))?;",
    "cli": "opensend labels create inb_01 --name Refund --color '#DC2626'",
    "mcp": "{\n  \"name\": \"labels_create\",\n  \"arguments\": {\n    \"id\": \"inb_01\",\n    \"name\": \"Refund\",\n    \"color\": \"#DC2626\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox_label\",\n  \"id\": \"lbl_02\",\n  \"name\": \"Refund\",\n  \"color\": \"#DC2626\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_LABELS_UPDATE: DashboardDocsSample = {
  "name": "labels.update",
  "title": "Update label",
  "description": "Changes the name or the colour of a label, on every thread that has it.",
  "verb": "PATCH",
  "path": "/v1/inboxes/{id}/labels/{label}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/inboxes/inb_01/labels/lbl_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"Invoices\"\n}'",
    "sdk": "await opensend.labels.update('inb_01', {\n  label: 'lbl_01',\n  name: 'Invoices',\n})",
    "python": "opensend.labels.update(\"inb_01\", {\n    \"label\": \"lbl_01\",\n    \"name\": \"Invoices\",\n})",
    "ruby": "opensend.labels.update(\"inb_01\", label: \"lbl_01\", name: \"Invoices\")",
    "go": "result, err := client.Labels.Update(ctx, \"inb_01\", &opensend.LabelsUpdateInput{\n\tLabel: \"lbl_01\",\n\tName:  opensend.String(\"Invoices\"),\n})",
    "php": "$opensend->labels->update('inb_01', ['label' => 'lbl_01', 'name' => 'Invoices'])",
    "java": "opensend.labels().update(\"inb_01\", Body.of(\n    \"label\", \"lbl_01\",\n    \"name\", \"Invoices\"\n))",
    "dotnet": "await opensend.Labels.UpdateAsync(\"inb_01\", new Body\n{\n    [\"label\"] = \"lbl_01\",\n    [\"name\"] = \"Invoices\",\n})",
    "rust": "let result = opensend.labels().update(\"inb_01\", json!({\n    \"label\": \"lbl_01\",\n    \"name\": \"Invoices\",\n}))?;",
    "cli": "opensend labels update inb_01 lbl_01 --name Invoices",
    "mcp": "{\n  \"name\": \"labels_update\",\n  \"arguments\": {\n    \"id\": \"inb_01\",\n    \"label\": \"lbl_01\",\n    \"name\": \"Invoices\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox_label\",\n  \"id\": \"lbl_01\",\n  \"name\": \"Invoices\",\n  \"color\": \"#2563EB\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_LABELS_REMOVE: DashboardDocsSample = {
  "name": "labels.remove",
  "title": "Delete label",
  "description": "Deletes a label and takes it off every thread. The threads stay.",
  "verb": "DELETE",
  "path": "/v1/inboxes/{id}/labels/{label}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/inboxes/inb_01/labels/lbl_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.labels.remove('inb_01', {\n  label: 'lbl_01',\n})",
    "python": "opensend.labels.remove(\"inb_01\", {\n    \"label\": \"lbl_01\",\n})",
    "ruby": "opensend.labels.remove(\"inb_01\", label: \"lbl_01\")",
    "go": "result, err := client.Labels.Remove(ctx, \"inb_01\", &opensend.LabelsRemoveInput{\n\tLabel: \"lbl_01\",\n})",
    "php": "$opensend->labels->remove('inb_01', ['label' => 'lbl_01'])",
    "java": "opensend.labels().remove(\"inb_01\", Body.of(\"label\", \"lbl_01\"))",
    "dotnet": "await opensend.Labels.RemoveAsync(\"inb_01\", new Body { [\"label\"] = \"lbl_01\" })",
    "rust": "let result = opensend.labels().remove(\"inb_01\", json!({\"label\": \"lbl_01\"}))?;",
    "cli": "opensend labels remove inb_01 lbl_01 --yes",
    "mcp": "{\n  \"name\": \"labels_remove\",\n  \"arguments\": {\n    \"id\": \"inb_01\",\n    \"label\": \"lbl_01\"\n  }\n}",
    "response": "{\n  \"object\": \"inbox_label\",\n  \"id\": \"lbl_01\",\n  \"deleted\": true\n}"
  }
}
