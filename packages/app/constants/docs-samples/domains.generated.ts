import type { DashboardDocsSample } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_SAMPLE_DOMAINS_CREATE: DashboardDocsSample = {
  "name": "domains.create",
  "title": "Add domain",
  "description": "Adds a domain to the workspace and returns the DNS records it needs to send.",
  "verb": "POST",
  "path": "/v1/domains",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/domains\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"name\": \"updates.example.com\",\n  \"region\": \"us-east-1\"\n}'",
    "sdk": "await opensend.domains.create({\n  name: 'updates.example.com',\n  region: 'us-east-1',\n})",
    "python": "opensend.domains.create({\n    \"name\": \"updates.example.com\",\n    \"region\": \"us-east-1\",\n})",
    "ruby": "opensend.domains.create(name: \"updates.example.com\", region: \"us-east-1\")",
    "go": "result, err := client.Domains.Create(ctx, &opensend.DomainsCreateInput{\n\tName:   \"updates.example.com\",\n\tRegion: opensend.String(\"us-east-1\"),\n})",
    "php": "$opensend->domains->create([\n    'name' => 'updates.example.com',\n    'region' => 'us-east-1',\n])",
    "java": "opensend.domains().create(Body.of(\n    \"name\", \"updates.example.com\",\n    \"region\", \"us-east-1\"\n))",
    "dotnet": "await opensend.Domains.CreateAsync(new Body\n{\n    [\"name\"] = \"updates.example.com\",\n    [\"region\"] = \"us-east-1\",\n})",
    "rust": "let result = opensend.domains().create(json!({\n    \"name\": \"updates.example.com\",\n    \"region\": \"us-east-1\",\n}))?;",
    "cli": "opensend domains create --name updates.example.com --region us-east-1",
    "mcp": "{\n  \"name\": \"domains_create\",\n  \"arguments\": {\n    \"name\": \"updates.example.com\",\n    \"region\": \"us-east-1\"\n  }\n}",
    "response": "{\n  \"object\": \"domain\",\n  \"id\": \"dom_04\",\n  \"name\": \"updates.example.com\",\n  \"status\": \"pending\",\n  \"region\": \"us-east-1\",\n  \"openTracking\": true,\n  \"clickTracking\": false,\n  \"records\": [\n    {\n      \"id\": \"mx-0\",\n      \"type\": \"MX\",\n      \"host\": \"send\",\n      \"value\": \"feedback.platform.test\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"txt-1\",\n      \"type\": \"TXT\",\n      \"host\": \"@\",\n      \"value\": \"v=spf1 include:platform.test ~all\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"mx-3\",\n      \"type\": \"MX\",\n      \"host\": \"@\",\n      \"value\": \"inbound.platform.test\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    }\n  ],\n  \"events\": [\n    {\n      \"id\": \"evt_1795771800000\",\n      \"title\": \"Domain added\",\n      \"at\": \"2026-11-27T09:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"\"\n    }\n  ],\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_VERIFY: DashboardDocsSample = {
  "name": "domains.verify",
  "title": "Verify domain",
  "description": "Looks up every DNS record of the domain and marks each one verified or still pending.",
  "verb": "POST",
  "path": "/v1/domains/{id}/verify",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/domains/dom_02/verify\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.domains.verify('dom_02')",
    "python": "opensend.domains.verify(\"dom_02\")",
    "ruby": "opensend.domains.verify(\"dom_02\")",
    "go": "result, err := client.Domains.Verify(ctx, \"dom_02\")",
    "php": "$opensend->domains->verify('dom_02')",
    "java": "opensend.domains().verify(\"dom_02\")",
    "dotnet": "await opensend.Domains.VerifyAsync(\"dom_02\")",
    "rust": "let result = opensend.domains().verify(\"dom_02\")?;",
    "cli": "opensend domains verify dom_02",
    "mcp": "{\n  \"name\": \"domains_verify\",\n  \"arguments\": {\n    \"id\": \"dom_02\"\n  }\n}",
    "response": "{\n  \"object\": \"domain\",\n  \"id\": \"dom_02\",\n  \"name\": \"news.example.com\",\n  \"status\": \"pending\",\n  \"region\": \"eu-west-1\",\n  \"openTracking\": true,\n  \"clickTracking\": false,\n  \"records\": [\n    {\n      \"id\": \"mx-0\",\n      \"type\": \"MX\",\n      \"host\": \"send\",\n      \"value\": \"feedback.platform.test\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"txt-1\",\n      \"type\": \"TXT\",\n      \"host\": \"@\",\n      \"value\": \"v=spf1 include:platform.test ~all\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"mx-3\",\n      \"type\": \"MX\",\n      \"host\": \"@\",\n      \"value\": \"inbound.platform.test\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    }\n  ],\n  \"events\": [\n    {\n      \"id\": \"added\",\n      \"title\": \"Domain added\",\n      \"at\": \"2026-11-21T09:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"\"\n    },\n    {\n      \"id\": \"pending\",\n      \"title\": \"Some records are missing\",\n      \"at\": \"2026-11-27T08:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"DMARC is still propagating.\"\n    }\n  ],\n  \"createdAt\": \"2026-11-21T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_CONNECTIONS: DashboardDocsSample = {
  "name": "domains.connections",
  "title": "List DNS connections",
  "description": "The DNS providers the workspace has connected through the sending platform, each with the domains whose records it writes. A connection lets `domains.publish` put the records of a domain into its zone, so nobody copies them by hand.",
  "verb": "GET",
  "path": "/v1/domains/connections",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/domains/connections\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.connections()",
    "python": "opensend.domains.connections()",
    "ruby": "opensend.domains.connections",
    "go": "result, err := client.Domains.Connections(ctx)",
    "php": "$opensend->domains->connections()",
    "java": "opensend.domains().connections()",
    "dotnet": "await opensend.Domains.ConnectionsAsync()",
    "rust": "let result = opensend.domains().connections()?;",
    "cli": "opensend domains connections",
    "mcp": "{\n  \"name\": \"domains_connections\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"dns_connection\",\n      \"id\": \"dnsl_01\",\n      \"provider\": \"cloudflare\",\n      \"account\": \"ada@example.com\",\n      \"accounts\": [\n        \"Example Inc\"\n      ],\n      \"status\": \"active\",\n      \"domains\": [],\n      \"records\": 0,\n      \"error\": null,\n      \"createdAt\": \"2026-11-26T09:30:00.000Z\"\n    }\n  ],\n  \"connected\": true,\n  \"connectable\": true\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_CONNECT: DashboardDocsSample = {
  "name": "domains.connect",
  "title": "Connect a DNS provider",
  "description": "Starts a connection to a DNS provider and answers the page where a person signs in to it and allows the sending platform to write records. The provider then sends the person back to the dashboard, which finishes the connection for the workspace they are signed in to, so a link forwarded to somebody else connects nothing. Where the sending platform cannot do that, it answers `dns_connect_unavailable`, and `connectable` in `domains.connections` says so.",
  "verb": "POST",
  "path": "/v1/domains/connections",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/domains/connections\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.domains.connect()",
    "python": "opensend.domains.connect()",
    "ruby": "opensend.domains.connect",
    "go": "result, err := client.Domains.Connect(ctx)",
    "php": "$opensend->domains->connect()",
    "java": "opensend.domains().connect()",
    "dotnet": "await opensend.Domains.ConnectAsync()",
    "rust": "let result = opensend.domains().connect()?;",
    "cli": "opensend domains connect",
    "mcp": "{\n  \"name\": \"domains_connect\",\n  \"arguments\": {}\n}",
    "response": "{\n  \"object\": \"dns_connection_start\",\n  \"url\": \"https://dash.cloudflare.com/oauth2/auth?response_type=code&client_id=platform&state=state_7\"\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_DISCONNECT: DashboardDocsSample = {
  "name": "domains.disconnect",
  "title": "Remove a DNS connection",
  "description": "Removes a DNS connection. The records it wrote are taken out of the zones and the records they replaced are put back, so a domain that relied on them stops verifying until its records are published again.",
  "verb": "DELETE",
  "path": "/v1/domains/connections/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/domains/connections/dnsl_01\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.disconnect('dnsl_01')",
    "python": "opensend.domains.disconnect(\"dnsl_01\")",
    "ruby": "opensend.domains.disconnect(\"dnsl_01\")",
    "go": "result, err := client.Domains.Disconnect(ctx, \"dnsl_01\")",
    "php": "$opensend->domains->disconnect('dnsl_01')",
    "java": "opensend.domains().disconnect(\"dnsl_01\")",
    "dotnet": "await opensend.Domains.DisconnectAsync(\"dnsl_01\")",
    "rust": "let result = opensend.domains().disconnect(\"dnsl_01\")?;",
    "cli": "opensend domains disconnect dnsl_01 --yes",
    "mcp": "{\n  \"name\": \"domains_disconnect\",\n  \"arguments\": {\n    \"id\": \"dnsl_01\"\n  }\n}",
    "response": "{\n  \"object\": \"dns_connection\",\n  \"id\": \"dnsl_01\",\n  \"deleted\": true,\n  \"removed\": 0,\n  \"restored\": 0,\n  \"left\": []\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_GET: DashboardDocsSample = {
  "name": "domains.get",
  "title": "Retrieve domain",
  "description": "One domain with its DNS records and the history of its checks.",
  "verb": "GET",
  "path": "/v1/domains/{id}",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/domains/dom_02\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.get('dom_02')",
    "python": "opensend.domains.get(\"dom_02\")",
    "ruby": "opensend.domains.get(\"dom_02\")",
    "go": "result, err := client.Domains.Get(ctx, \"dom_02\")",
    "php": "$opensend->domains->get('dom_02')",
    "java": "opensend.domains().get(\"dom_02\")",
    "dotnet": "await opensend.Domains.GetAsync(\"dom_02\")",
    "rust": "let result = opensend.domains().get(\"dom_02\")?;",
    "cli": "opensend domains get dom_02",
    "mcp": "{\n  \"name\": \"domains_get\",\n  \"arguments\": {\n    \"id\": \"dom_02\"\n  }\n}",
    "response": "{\n  \"object\": \"domain\",\n  \"id\": \"dom_02\",\n  \"name\": \"news.example.com\",\n  \"status\": \"pending\",\n  \"region\": \"eu-west-1\",\n  \"openTracking\": true,\n  \"clickTracking\": false,\n  \"records\": [\n    {\n      \"id\": \"mx\",\n      \"type\": \"MX\",\n      \"host\": \"send\",\n      \"value\": \"feedback.mail.example.net\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"spf\",\n      \"type\": \"TXT\",\n      \"host\": \"send\",\n      \"value\": \"v=spf1 include:mail.example.net ~all\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"dkim\",\n      \"type\": \"TXT\",\n      \"host\": \"key1._domainkey\",\n      \"value\": \"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"dmarc\",\n      \"type\": \"TXT\",\n      \"host\": \"_dmarc\",\n      \"value\": \"v=DMARC1; p=none;\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"receiving\",\n      \"type\": \"MX\",\n      \"host\": \"@\",\n      \"value\": \"inbound.mail.example.net\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    }\n  ],\n  \"events\": [\n    {\n      \"id\": \"added\",\n      \"title\": \"Domain added\",\n      \"at\": \"2026-11-21T09:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"\"\n    },\n    {\n      \"id\": \"pending\",\n      \"title\": \"Some records are missing\",\n      \"at\": \"2026-11-27T08:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"DMARC is still propagating.\"\n    }\n  ],\n  \"createdAt\": \"2026-11-21T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_LIST: DashboardDocsSample = {
  "name": "domains.list",
  "title": "List domains",
  "description": "The domains of the workspace, newest first, with their status and region.",
  "verb": "GET",
  "path": "/v1/domains",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/domains?status=pending\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.list({\n  status: 'pending',\n})",
    "python": "opensend.domains.list({\n    \"status\": \"pending\",\n})",
    "ruby": "opensend.domains.list(status: \"pending\")",
    "go": "result, err := client.Domains.List(ctx, &opensend.DomainsListInput{\n\tStatus: opensend.String(\"pending\"),\n})",
    "php": "$opensend->domains->list(['status' => 'pending'])",
    "java": "opensend.domains().list(Body.of(\"status\", \"pending\"))",
    "dotnet": "await opensend.Domains.ListAsync(new Body { [\"status\"] = \"pending\" })",
    "rust": "let result = opensend.domains().list(json!({\"status\": \"pending\"}))?;",
    "cli": "opensend domains list --status pending",
    "mcp": "{\n  \"name\": \"domains_list\",\n  \"arguments\": {\n    \"status\": \"pending\"\n  }\n}",
    "response": "{\n  \"object\": \"list\",\n  \"data\": [\n    {\n      \"object\": \"domain\",\n      \"id\": \"dom_02\",\n      \"name\": \"news.example.com\",\n      \"status\": \"pending\",\n      \"region\": \"eu-west-1\",\n      \"openTracking\": true,\n      \"clickTracking\": false,\n      \"records\": [\n        {\n          \"id\": \"mx\",\n          \"type\": \"MX\",\n          \"host\": \"send\",\n          \"value\": \"feedback.mail.example.net\",\n          \"priority\": 10,\n          \"ttl\": \"Auto\",\n          \"status\": \"verified\"\n        },\n        {\n          \"id\": \"spf\",\n          \"type\": \"TXT\",\n          \"host\": \"send\",\n          \"value\": \"v=spf1 include:mail.example.net ~all\",\n          \"priority\": null,\n          \"ttl\": \"Auto\",\n          \"status\": \"verified\"\n        },\n        {\n          \"id\": \"dkim\",\n          \"type\": \"TXT\",\n          \"host\": \"key1._domainkey\",\n          \"value\": \"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1\",\n          \"priority\": null,\n          \"ttl\": \"Auto\",\n          \"status\": \"verified\"\n        },\n        {\n          \"id\": \"dmarc\",\n          \"type\": \"TXT\",\n          \"host\": \"_dmarc\",\n          \"value\": \"v=DMARC1; p=none;\",\n          \"priority\": null,\n          \"ttl\": \"Auto\",\n          \"status\": \"pending\"\n        },\n        {\n          \"id\": \"receiving\",\n          \"type\": \"MX\",\n          \"host\": \"@\",\n          \"value\": \"inbound.mail.example.net\",\n          \"priority\": 10,\n          \"ttl\": \"Auto\",\n          \"status\": \"verified\"\n        }\n      ],\n      \"events\": [\n        {\n          \"id\": \"added\",\n          \"title\": \"Domain added\",\n          \"at\": \"2026-11-21T09:30:00.000Z\",\n          \"status\": \"pending\",\n          \"detail\": \"\"\n        },\n        {\n          \"id\": \"pending\",\n          \"title\": \"Some records are missing\",\n          \"at\": \"2026-11-27T08:30:00.000Z\",\n          \"status\": \"pending\",\n          \"detail\": \"DMARC is still propagating.\"\n        }\n      ],\n      \"createdAt\": \"2026-11-21T09:30:00.000Z\"\n    }\n  ],\n  \"total\": 1,\n  \"hasMore\": false\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_UPDATE: DashboardDocsSample = {
  "name": "domains.update",
  "title": "Update domain",
  "description": "Switches open tracking and click tracking on or off for a domain.",
  "verb": "PATCH",
  "path": "/v1/domains/{id}",
  "effect": "write",
  "example": {
    "curl": "curl -X PATCH \"$OPENSEND_API_URL/v1/domains/dom_02\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"clickTracking\": true\n}'",
    "sdk": "await opensend.domains.update('dom_02', {\n  clickTracking: true,\n})",
    "python": "opensend.domains.update(\"dom_02\", {\n    \"clickTracking\": True,\n})",
    "ruby": "opensend.domains.update(\"dom_02\", clickTracking: true)",
    "go": "result, err := client.Domains.Update(ctx, \"dom_02\", &opensend.DomainsUpdateInput{\n\tClickTracking: opensend.Bool(true),\n})",
    "php": "$opensend->domains->update('dom_02', ['clickTracking' => true])",
    "java": "opensend.domains().update(\"dom_02\", Body.of(\"clickTracking\", true))",
    "dotnet": "await opensend.Domains.UpdateAsync(\"dom_02\", new Body\n{\n    [\"clickTracking\"] = true,\n})",
    "rust": "let result = opensend.domains().update(\"dom_02\", json!({\n    \"clickTracking\": true,\n}))?;",
    "cli": "opensend domains update dom_02 --click-tracking",
    "mcp": "{\n  \"name\": \"domains_update\",\n  \"arguments\": {\n    \"id\": \"dom_02\",\n    \"clickTracking\": true\n  }\n}",
    "response": "{\n  \"object\": \"domain\",\n  \"id\": \"dom_02\",\n  \"name\": \"news.example.com\",\n  \"status\": \"pending\",\n  \"region\": \"eu-west-1\",\n  \"openTracking\": true,\n  \"clickTracking\": true,\n  \"records\": [\n    {\n      \"id\": \"mx\",\n      \"type\": \"MX\",\n      \"host\": \"send\",\n      \"value\": \"feedback.mail.example.net\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"spf\",\n      \"type\": \"TXT\",\n      \"host\": \"send\",\n      \"value\": \"v=spf1 include:mail.example.net ~all\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"dkim\",\n      \"type\": \"TXT\",\n      \"host\": \"key1._domainkey\",\n      \"value\": \"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8f2c41d09b7e45a1\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    },\n    {\n      \"id\": \"dmarc\",\n      \"type\": \"TXT\",\n      \"host\": \"_dmarc\",\n      \"value\": \"v=DMARC1; p=none;\",\n      \"priority\": null,\n      \"ttl\": \"Auto\",\n      \"status\": \"pending\"\n    },\n    {\n      \"id\": \"receiving\",\n      \"type\": \"MX\",\n      \"host\": \"@\",\n      \"value\": \"inbound.mail.example.net\",\n      \"priority\": 10,\n      \"ttl\": \"Auto\",\n      \"status\": \"verified\"\n    }\n  ],\n  \"events\": [\n    {\n      \"id\": \"added\",\n      \"title\": \"Domain added\",\n      \"at\": \"2026-11-21T09:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"\"\n    },\n    {\n      \"id\": \"pending\",\n      \"title\": \"Some records are missing\",\n      \"at\": \"2026-11-27T08:30:00.000Z\",\n      \"status\": \"pending\",\n      \"detail\": \"DMARC is still propagating.\"\n    }\n  ],\n  \"createdAt\": \"2026-11-21T09:30:00.000Z\"\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_REMOVE: DashboardDocsSample = {
  "name": "domains.remove",
  "title": "Delete domain",
  "description": "Removes a domain from the workspace. Mail can no longer be sent from it, and an API key limited to it can send nothing, even after the same name is added again.",
  "verb": "DELETE",
  "path": "/v1/domains/{id}",
  "effect": "destroy",
  "example": {
    "curl": "curl -X DELETE \"$OPENSEND_API_URL/v1/domains/dom_02\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.remove('dom_02')",
    "python": "opensend.domains.remove(\"dom_02\")",
    "ruby": "opensend.domains.remove(\"dom_02\")",
    "go": "result, err := client.Domains.Remove(ctx, \"dom_02\")",
    "php": "$opensend->domains->remove('dom_02')",
    "java": "opensend.domains().remove(\"dom_02\")",
    "dotnet": "await opensend.Domains.RemoveAsync(\"dom_02\")",
    "rust": "let result = opensend.domains().remove(\"dom_02\")?;",
    "cli": "opensend domains remove dom_02 --yes",
    "mcp": "{\n  \"name\": \"domains_remove\",\n  \"arguments\": {\n    \"id\": \"dom_02\"\n  }\n}",
    "response": "{\n  \"object\": \"domain\",\n  \"id\": \"dom_02\",\n  \"deleted\": true\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_DNS: DashboardDocsSample = {
  "name": "domains.dns",
  "title": "Retrieve the DNS of a domain",
  "description": "Whether a DNS connection can write the zone of a domain, which one, and what the last publish left. When `zone` is `resolved`, `domains.publish` can put its records in place. On a server of your own that sends through Cloudflare Email or OpenEmail no connection is needed, and `state` is `ready` once receiving is set up.",
  "verb": "GET",
  "path": "/v1/domains/{id}/dns",
  "effect": "read",
  "example": {
    "curl": "curl \"$OPENSEND_API_URL/v1/domains/dom_02/dns\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\"",
    "sdk": "await opensend.domains.dns('dom_02')",
    "python": "opensend.domains.dns(\"dom_02\")",
    "ruby": "opensend.domains.dns(\"dom_02\")",
    "go": "result, err := client.Domains.DNS(ctx, \"dom_02\")",
    "php": "$opensend->domains->dns('dom_02')",
    "java": "opensend.domains().dns(\"dom_02\")",
    "dotnet": "await opensend.Domains.DnsAsync(\"dom_02\")",
    "rust": "let result = opensend.domains().dns(\"dom_02\")?;",
    "cli": "opensend domains dns dom_02",
    "mcp": "{\n  \"name\": \"domains_dns\",\n  \"arguments\": {\n    \"id\": \"dom_02\"\n  }\n}",
    "response": "{\n  \"object\": \"domain_dns\",\n  \"domainId\": \"dom_02\",\n  \"connected\": true,\n  \"zone\": \"resolved\",\n  \"zoneName\": \"example.com\",\n  \"connectionId\": \"dnsl_01\",\n  \"account\": \"Example Inc\",\n  \"candidates\": [\n    {\n      \"connectionId\": \"dnsl_01\",\n      \"account\": \"Example Inc\",\n      \"zoneName\": \"example.com\"\n    }\n  ],\n  \"state\": \"unmanaged\",\n  \"publishedAt\": null,\n  \"error\": null,\n  \"setupUrl\": null\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_PUBLISH: DashboardDocsSample = {
  "name": "domains.publish",
  "title": "Publish the records of a domain",
  "description": "Writes the DNS records of a domain into its zone through a DNS connection, then checks the domain again. A record that stands where one of ours goes is never replaced unless `replace` is `true`: without it the answer lists it and nothing is written. On a server of your own that sends through Cloudflare Email or OpenEmail this turns receiving on and never replaces anything. Cloudflare writes its records itself, and the MX record OpenEmail adds is yours to publish.",
  "verb": "POST",
  "path": "/v1/domains/{id}/publish",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/domains/dom_02/publish\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{}'",
    "sdk": "await opensend.domains.publish('dom_02')",
    "python": "opensend.domains.publish(\"dom_02\")",
    "ruby": "opensend.domains.publish(\"dom_02\")",
    "go": "result, err := client.Domains.Publish(ctx, \"dom_02\", nil)",
    "php": "$opensend->domains->publish('dom_02')",
    "java": "opensend.domains().publish(\"dom_02\")",
    "dotnet": "await opensend.Domains.PublishAsync(\"dom_02\")",
    "rust": "let result = opensend.domains().publish(\"dom_02\", None)?;",
    "cli": "opensend domains publish dom_02",
    "mcp": "{\n  \"name\": \"domains_publish\",\n  \"arguments\": {\n    \"id\": \"dom_02\"\n  }\n}",
    "response": "{\n  \"object\": \"domain_publish\",\n  \"domainId\": \"dom_02\",\n  \"outcome\": \"published\",\n  \"zoneName\": \"example.com\",\n  \"connectionId\": \"dnsl_01\",\n  \"written\": [\n    {\n      \"name\": \"send.news.example.com\",\n      \"type\": \"MX\",\n      \"purpose\": \"bounces\",\n      \"merged\": false\n    },\n    {\n      \"name\": \"news.example.com\",\n      \"type\": \"TXT\",\n      \"purpose\": \"spf\",\n      \"merged\": true\n    },\n    {\n      \"name\": \"news.example.com\",\n      \"type\": \"MX\",\n      \"purpose\": \"receiving\",\n      \"merged\": false\n    }\n  ],\n  \"kept\": 0,\n  \"conflicts\": [],\n  \"failures\": [],\n  \"left\": [],\n  \"domain\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_02\",\n    \"name\": \"news.example.com\",\n    \"status\": \"verified\",\n    \"region\": \"eu-west-1\",\n    \"openTracking\": true,\n    \"clickTracking\": false,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"verified\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"verified\"\n      },\n      {\n        \"id\": \"mx-3\",\n        \"type\": \"MX\",\n        \"host\": \"@\",\n        \"value\": \"inbound.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"verified\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"added\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-21T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      },\n      {\n        \"id\": \"pending\",\n        \"title\": \"Some records are missing\",\n        \"at\": \"2026-11-27T08:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"DMARC is still propagating.\"\n      },\n      {\n        \"id\": \"evt_1795771800000_dns\",\n        \"title\": \"Records published\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"3 records written through the DNS connection that holds example.com.\"\n      },\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Every record verified\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"verified\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-21T09:30:00.000Z\"\n  }\n}"
  }
}

export const DOCS_SAMPLE_DOMAINS_CLAIM: DashboardDocsSample = {
  "name": "domains.claim",
  "title": "Finish a DNS connection",
  "description": "Finishes a DNS connection that a person allowed at the DNS provider: the dashboard sends the code the provider returned, and the connection joins the workspace the person is signed in to. Only a signed-in person can, so the code is useless to anyone else, and a code is taken once, within 15 minutes.",
  "verb": "POST",
  "path": "/v1/domains/connections/claim",
  "effect": "write",
  "example": {
    "curl": "curl -X POST \"$OPENSEND_API_URL/v1/domains/connections/claim\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\n  \"code\": \"dnsc_example\"\n}'",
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
    "response": "{\n  \"object\": \"dns_connection\",\n  \"id\": \"dnsl_7\",\n  \"provider\": \"cloudflare\",\n  \"account\": \"ada@example.com\",\n  \"accounts\": [\n    \"Example Inc\"\n  ],\n  \"status\": \"active\",\n  \"domains\": [],\n  \"records\": 0,\n  \"error\": null,\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n}"
  }
}
