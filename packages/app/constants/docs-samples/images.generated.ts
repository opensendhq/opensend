import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_IMAGES_ADD: DashboardDocsSample = {
  "name": "images.add",
  "title": "Add image or font",
  "description": "Copies the image or the font file at an address and answers with where the copy is served. Emails then link the copy in place of that address. The same address twice answers with the copy that is there, and a file that failed is tried again. A copy counts toward the storage of the plan. A file that cannot be copied, because the storage is full or for any other reason, comes back `failed` with a `reason`, and emails leave it out until it is copied.",
  "verb": "POST",
  "path": "/v1/images",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/images\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"url\": \"https://cdn.example.com/logo.png\"\n}'",
    "sdk": "await opensend.images.add({\n  url: 'https://cdn.example.com/logo.png',\n})",
    "python": "opensend.images.add({\n    \"url\": \"https://cdn.example.com/logo.png\",\n})",
    "ruby": "opensend.images.add(url: \"https://cdn.example.com/logo.png\")",
    "go": "result, err := client.Images.Add(ctx, &opensend.ImagesAddInput{\n\tURL: \"https://cdn.example.com/logo.png\",\n})",
    "php": "$opensend->images->add(['url' => 'https://cdn.example.com/logo.png'])",
    "java": "opensend.images().add(Body.of(\"url\", \"https://cdn.example.com/logo.png\"))",
    "dotnet": "await opensend.Images.AddAsync(new Body\n{\n    [\"url\"] = \"https://cdn.example.com/logo.png\",\n})",
    "rust": "let result = opensend.images().add(json!({\n    \"url\": \"https://cdn.example.com/logo.png\",\n}))?;",
    "cli": "opensend images add --url https://cdn.example.com/logo.png",
    "mcp": "{\n  \"name\": \"images_add\",\n  \"arguments\": {\n    \"url\": \"https://cdn.example.com/logo.png\"\n  }\n}",
    "response": "{\n  \"object\": \"image\",\n  \"id\": \"img_366370f5fd51b418111aa30a\",\n  \"kind\": \"image\",\n  \"url\": \"https://api.opensend.sh/v1/files/img_366370f5fd51b418111aa30a.png\",\n  \"source\": \"https://cdn.example.com/logo.png\",\n  \"origin\": \"address\",\n  \"status\": \"ready\",\n  \"type\": \"image/png\",\n  \"size\": 70,\n  \"reason\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}

export const DOCS_SAMPLE_IMAGES_UPLOAD: DashboardDocsSample = {
  "name": "images.upload",
  "title": "Upload image or font",
  "description": "Stores an image or a font file and answers with the address it is served at, which is the address to write in an email: the `src` of an image, or the `url` of a font in a design. It takes a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font, of 5 MB at most, sent as Base64, and reads the kind from the file itself. The same file twice answers with the one that is there. It counts toward the storage of the plan, and is refused with `storage_full` when the file does not fit.",
  "verb": "POST",
  "path": "/v1/images/upload",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/images/upload\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"logo.png\",\n  \"content\": \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\"\n}'",
    "sdk": "await opensend.images.upload({\n  name: 'logo.png',\n  content: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',\n})",
    "python": "opensend.images.upload({\n    \"name\": \"logo.png\",\n    \"content\": \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\",\n})",
    "ruby": "opensend.images.upload(\n  name: \"logo.png\",\n  content: \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\",\n)",
    "go": "result, err := client.Images.Upload(ctx, &opensend.ImagesUploadInput{\n\tName:    \"logo.png\",\n\tContent: \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\",\n})",
    "php": "$opensend->images->upload([\n    'name' => 'logo.png',\n    'content' => 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',\n])",
    "java": "opensend.images().upload(Body.of(\n    \"name\", \"logo.png\",\n    \"content\", \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\"\n))",
    "dotnet": "await opensend.Images.UploadAsync(new Body\n{\n    [\"name\"] = \"logo.png\",\n    [\"content\"] = \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\",\n})",
    "rust": "let result = opensend.images().upload(json!({\n    \"name\": \"logo.png\",\n    \"content\": \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\",\n}))?;",
    "cli": "opensend images upload \\\n  --name logo.png \\\n  --content iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "mcp": "{\n  \"name\": \"images_upload\",\n  \"arguments\": {\n    \"name\": \"logo.png\",\n    \"content\": \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==\"\n  }\n}",
    "response": "{\n  \"object\": \"image\",\n  \"id\": \"img_261f571bfbf7fc13ed2a7294\",\n  \"kind\": \"image\",\n  \"url\": \"https://api.opensend.sh/v1/files/img_261f571bfbf7fc13ed2a7294.png\",\n  \"source\": \"logo.png\",\n  \"origin\": \"upload\",\n  \"status\": \"ready\",\n  \"type\": \"image/png\",\n  \"size\": 70,\n  \"reason\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_IMAGES_LIST: DashboardDocsSample = {
  "name": "images.list",
  "title": "List images and fonts",
  "description": "The images and fonts of the workspace, copied from an address or uploaded, newest first, by kind, status and search.",
  "verb": "GET",
  "path": "/v1/images",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/images?status=ready\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.images.list({\n  status: 'ready',\n})",
    "python": "opensend.images.list({\n    \"status\": \"ready\",\n})",
    "ruby": "opensend.images.list(status: \"ready\")",
    "go": "result, err := client.Images.List(ctx, &opensend.ImagesListInput{\n\tStatus: opensend.String(\"ready\"),\n})",
    "php": "$opensend->images->list(['status' => 'ready'])",
    "java": "opensend.images().list(Body.of(\"status\", \"ready\"))",
    "dotnet": "await opensend.Images.ListAsync(new Body { [\"status\"] = \"ready\" })",
    "rust": "let result = opensend.images().list(json!({\"status\": \"ready\"}))?;",
    "cli": "opensend images list --status ready",
    "mcp": "{\n  \"name\": \"images_list\",\n  \"arguments\": {\n    \"status\": \"ready\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"image\",\n      \"id\": \"img_366370f5fd51b418111aa30a\",\n      \"kind\": \"image\",\n      \"url\": \"https://api.opensend.sh/v1/files/img_366370f5fd51b418111aa30a.png\",\n      \"source\": \"https://cdn.example.com/logo.png\",\n      \"origin\": \"address\",\n      \"status\": \"ready\",\n      \"type\": \"image/png\",\n      \"size\": 70,\n      \"reason\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_IMAGES_GET: DashboardDocsSample = {
  "name": "images.get",
  "title": "Retrieve image or font",
  "description": "One image or font: where it came from, whether it is ready and where it is served.",
  "verb": "GET",
  "path": "/v1/images/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/images/img_366370f5fd51b418111aa30a\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.images.get('img_366370f5fd51b418111aa30a')",
    "python": "opensend.images.get(\"img_366370f5fd51b418111aa30a\")",
    "ruby": "opensend.images.get(\"img_366370f5fd51b418111aa30a\")",
    "go": "result, err := client.Images.Get(ctx, \"img_366370f5fd51b418111aa30a\")",
    "php": "$opensend->images->get('img_366370f5fd51b418111aa30a')",
    "java": "opensend.images().get(\"img_366370f5fd51b418111aa30a\")",
    "dotnet": "await opensend.Images.GetAsync(\"img_366370f5fd51b418111aa30a\")",
    "rust": "let result = opensend.images().get(\"img_366370f5fd51b418111aa30a\")?;",
    "cli": "opensend images get img_366370f5fd51b418111aa30a",
    "mcp": "{\n  \"name\": \"images_get\",\n  \"arguments\": {\n    \"id\": \"img_366370f5fd51b418111aa30a\"\n  }\n}",
    "response": "{\n  \"object\": \"image\",\n  \"id\": \"img_366370f5fd51b418111aa30a\",\n  \"kind\": \"image\",\n  \"url\": \"https://api.opensend.sh/v1/files/img_366370f5fd51b418111aa30a.png\",\n  \"source\": \"https://cdn.example.com/logo.png\",\n  \"origin\": \"address\",\n  \"status\": \"ready\",\n  \"type\": \"image/png\",\n  \"size\": 70,\n  \"reason\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n}"
  }
}

export const DOCS_SAMPLE_IMAGES_REMOVE: DashboardDocsSample = {
  "name": "images.remove",
  "title": "Delete image or font",
  "description": "Deletes the stored file, frees the storage it took and forgets it. Emails that were already sent stop showing it, because they link that file. A copied file that a template, a broadcast or an automation still uses is copied again the next time that one is saved. An uploaded file has no address to copy it from: it comes back, at the same address, when the same file is uploaded again.",
  "verb": "DELETE",
  "path": "/v1/images/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/images/img_366370f5fd51b418111aa30a\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.images.remove('img_366370f5fd51b418111aa30a')",
    "python": "opensend.images.remove(\"img_366370f5fd51b418111aa30a\")",
    "ruby": "opensend.images.remove(\"img_366370f5fd51b418111aa30a\")",
    "go": "result, err := client.Images.Remove(ctx, \"img_366370f5fd51b418111aa30a\")",
    "php": "$opensend->images->remove('img_366370f5fd51b418111aa30a')",
    "java": "opensend.images().remove(\"img_366370f5fd51b418111aa30a\")",
    "dotnet": "await opensend.Images.RemoveAsync(\"img_366370f5fd51b418111aa30a\")",
    "rust": "let result = opensend.images().remove(\"img_366370f5fd51b418111aa30a\")?;",
    "cli": "opensend images remove img_366370f5fd51b418111aa30a --yes",
    "mcp": "{\n  \"name\": \"images_remove\",\n  \"arguments\": {\n    \"id\": \"img_366370f5fd51b418111aa30a\"\n  }\n}",
    "response": "{\n  \"object\": \"image\",\n  \"id\": \"img_366370f5fd51b418111aa30a\",\n  \"deleted\": true\n}"
  }
}
