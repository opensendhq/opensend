import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_NOTES_CREATE: DashboardDocsSample = {
  "name": "notes.create",
  "title": "Add note",
  "description": "Writes a note on a thread for your team. The people you write with never see it, and it is never sent.",
  "verb": "POST",
  "path": "/v1/threads/{id}/notes",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/threads/thr_01/notes\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"text\": \"Finance is looking into it.\"\n}'",
    "sdk": "await opensend.notes.create('thr_01', {\n  text: 'Finance is looking into it.',\n})",
    "python": "opensend.notes.create(\"thr_01\", {\n    \"text\": \"Finance is looking into it.\",\n})",
    "ruby": "opensend.notes.create(\"thr_01\", text: \"Finance is looking into it.\")",
    "go": "result, err := client.Notes.Create(ctx, \"thr_01\", &opensend.NotesCreateInput{\n\tText: \"Finance is looking into it.\",\n})",
    "php": "$opensend->notes->create('thr_01', ['text' => 'Finance is looking into it.'])",
    "java": "opensend.notes().create(\"thr_01\", Body.of(\n    \"text\", \"Finance is looking into it.\"\n))",
    "dotnet": "await opensend.Notes.CreateAsync(\"thr_01\", new Body\n{\n    [\"text\"] = \"Finance is looking into it.\",\n})",
    "rust": "let result = opensend.notes().create(\"thr_01\", json!({\n    \"text\": \"Finance is looking into it.\",\n}))?;",
    "cli": "opensend notes create thr_01 --text 'Finance is looking into it.'",
    "mcp": "{\n  \"name\": \"notes_create\",\n  \"arguments\": {\n    \"id\": \"thr_01\",\n    \"text\": \"Finance is looking into it.\"\n  }\n}",
    "response": "{\n  \"object\": \"note\",\n  \"id\": \"note_02\",\n  \"threadId\": \"thr_01\",\n  \"text\": \"Finance is looking into it.\",\n  \"author\": \"Backend\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_NOTES_REMOVE: DashboardDocsSample = {
  "name": "notes.remove",
  "title": "Delete note",
  "description": "Deletes a note from a thread.",
  "verb": "DELETE",
  "path": "/v1/threads/{id}/notes/{note}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/threads/thr_01/notes/note_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.notes.remove('thr_01', {\n  note: 'note_01',\n})",
    "python": "opensend.notes.remove(\"thr_01\", {\n    \"note\": \"note_01\",\n})",
    "ruby": "opensend.notes.remove(\"thr_01\", note: \"note_01\")",
    "go": "result, err := client.Notes.Remove(ctx, \"thr_01\", &opensend.NotesRemoveInput{\n\tNote: \"note_01\",\n})",
    "php": "$opensend->notes->remove('thr_01', ['note' => 'note_01'])",
    "java": "opensend.notes().remove(\"thr_01\", Body.of(\"note\", \"note_01\"))",
    "dotnet": "await opensend.Notes.RemoveAsync(\"thr_01\", new Body { [\"note\"] = \"note_01\" })",
    "rust": "let result = opensend.notes().remove(\"thr_01\", json!({\"note\": \"note_01\"}))?;",
    "cli": "opensend notes remove thr_01 note_01 --yes",
    "mcp": "{\n  \"name\": \"notes_remove\",\n  \"arguments\": {\n    \"id\": \"thr_01\",\n    \"note\": \"note_01\"\n  }\n}",
    "response": "{\n  \"object\": \"note\",\n  \"id\": \"note_01\",\n  \"deleted\": true\n}"
  }
}
