import type { DashboardDocsIndex } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_INDEX: DashboardDocsIndex = {
  "resources": [
    {
      "id": "emails",
      "namespace": "emails",
      "title": "Emails",
      "summary": "Send one email or a batch, schedule it for later, and read what happened to it.",
      "methods": [
        {
          "name": "emails.send",
          "call": "send",
          "title": "Send email",
          "verb": "POST",
          "path": "/v1/emails",
          "scope": "emails:send",
          "effect": "send",
          "tool": "emails_send",
          "command": "opensend emails send",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "emails.batch",
          "call": "batch",
          "title": "Send emails in a batch",
          "verb": "POST",
          "path": "/v1/emails/batch",
          "scope": "emails:send",
          "effect": "send",
          "tool": "emails_batch",
          "command": "opensend emails batch",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "emails.update",
          "call": "update",
          "title": "Reschedule email",
          "verb": "PATCH",
          "path": "/v1/emails/{id}",
          "scope": "emails:send",
          "effect": "write",
          "tool": "emails_update",
          "command": "opensend emails update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "emails.cancel",
          "call": "cancel",
          "title": "Cancel email",
          "verb": "POST",
          "path": "/v1/emails/{id}/cancel",
          "scope": "emails:send",
          "effect": "destroy",
          "tool": "emails_cancel",
          "command": "opensend emails cancel",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "emails.get",
          "call": "get",
          "title": "Retrieve email",
          "verb": "GET",
          "path": "/v1/emails/{id}",
          "scope": "emails:read",
          "effect": "read",
          "tool": "emails_get",
          "command": "opensend emails get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "emails.list",
          "call": "list",
          "title": "List emails",
          "verb": "GET",
          "path": "/v1/emails",
          "scope": "emails:read",
          "effect": "read",
          "tool": "emails_list",
          "command": "opensend emails list",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "inbound",
      "namespace": "inbound",
      "title": "Received emails",
      "summary": "Mail that arrived on your domains, with its text, its HTML and a list of its files.",
      "methods": [
        {
          "name": "inbound.list",
          "call": "list",
          "title": "List received emails",
          "verb": "GET",
          "path": "/v1/inbound",
          "scope": "emails:read",
          "effect": "read",
          "tool": "inbound_list",
          "command": "opensend inbound list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "inbound.get",
          "call": "get",
          "title": "Retrieve received email",
          "verb": "GET",
          "path": "/v1/inbound/{id}",
          "scope": "emails:read",
          "effect": "read",
          "tool": "inbound_get",
          "command": "opensend inbound get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "inbound.attachments",
          "call": "attachments",
          "title": "List attachments",
          "verb": "GET",
          "path": "/v1/inbound/{id}/attachments",
          "scope": "emails:read",
          "effect": "read",
          "tool": "inbound_attachments",
          "command": "opensend inbound attachments",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "inbound.attachment",
          "call": "attachment",
          "title": "Retrieve attachment",
          "verb": "GET",
          "path": "/v1/inbound/{id}/attachments/{attachment}",
          "scope": "emails:read",
          "effect": "read",
          "tool": "inbound_attachment",
          "command": "opensend inbound attachment",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "inbound.update",
          "call": "update",
          "title": "Delete attachments",
          "verb": "PATCH",
          "path": "/v1/inbound/{id}",
          "scope": "emails:write",
          "effect": "destroy",
          "tool": "inbound_update",
          "command": "opensend inbound update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "inbound.remove",
          "call": "remove",
          "title": "Delete received email",
          "verb": "DELETE",
          "path": "/v1/inbound/{id}",
          "scope": "emails:write",
          "effect": "destroy",
          "tool": "inbound_remove",
          "command": "opensend inbound remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "domains",
      "namespace": "domains",
      "title": "Domains",
      "summary": "The domains you send from and receive on, their DNS records and their tracking settings.",
      "methods": [
        {
          "name": "domains.create",
          "call": "create",
          "title": "Add domain",
          "verb": "POST",
          "path": "/v1/domains",
          "scope": "domains:write",
          "effect": "write",
          "tool": "domains_create",
          "command": "opensend domains create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.verify",
          "call": "verify",
          "title": "Verify domain",
          "verb": "POST",
          "path": "/v1/domains/{id}/verify",
          "scope": "domains:write",
          "effect": "write",
          "tool": "domains_verify",
          "command": "opensend domains verify",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.connections",
          "call": "connections",
          "title": "List DNS connections",
          "verb": "GET",
          "path": "/v1/domains/connections",
          "scope": "domains:read",
          "effect": "read",
          "tool": "domains_connections",
          "command": "opensend domains connections",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.connect",
          "call": "connect",
          "title": "Connect a DNS provider",
          "verb": "POST",
          "path": "/v1/domains/connections",
          "scope": "domains:write",
          "effect": "write",
          "tool": "domains_connect",
          "command": "opensend domains connect",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.disconnect",
          "call": "disconnect",
          "title": "Remove a DNS connection",
          "verb": "DELETE",
          "path": "/v1/domains/connections/{id}",
          "scope": "domains:write",
          "effect": "destroy",
          "tool": "domains_disconnect",
          "command": "opensend domains disconnect",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.get",
          "call": "get",
          "title": "Retrieve domain",
          "verb": "GET",
          "path": "/v1/domains/{id}",
          "scope": "domains:read",
          "effect": "read",
          "tool": "domains_get",
          "command": "opensend domains get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.list",
          "call": "list",
          "title": "List domains",
          "verb": "GET",
          "path": "/v1/domains",
          "scope": "domains:read",
          "effect": "read",
          "tool": "domains_list",
          "command": "opensend domains list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.update",
          "call": "update",
          "title": "Update domain",
          "verb": "PATCH",
          "path": "/v1/domains/{id}",
          "scope": "domains:write",
          "effect": "write",
          "tool": "domains_update",
          "command": "opensend domains update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.remove",
          "call": "remove",
          "title": "Delete domain",
          "verb": "DELETE",
          "path": "/v1/domains/{id}",
          "scope": "domains:write",
          "effect": "destroy",
          "tool": "domains_remove",
          "command": "opensend domains remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.dns",
          "call": "dns",
          "title": "Retrieve the DNS of a domain",
          "verb": "GET",
          "path": "/v1/domains/{id}/dns",
          "scope": "domains:read",
          "effect": "read",
          "tool": "domains_dns",
          "command": "opensend domains dns",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.publish",
          "call": "publish",
          "title": "Publish the records of a domain",
          "verb": "POST",
          "path": "/v1/domains/{id}/publish",
          "scope": "domains:write",
          "effect": "write",
          "tool": "domains_publish",
          "command": "opensend domains publish",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "domains.claim",
          "call": "claim",
          "title": "Finish a DNS connection",
          "verb": "POST",
          "path": "/v1/domains/connections/claim",
          "scope": "domains:write",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    },
    {
      "id": "templates",
      "namespace": "templates",
      "title": "Templates",
      "summary": "Emails you keep and reuse. A template has variables, and it is sent in the version you published.",
      "methods": [
        {
          "name": "templates.create",
          "call": "create",
          "title": "Create template",
          "verb": "POST",
          "path": "/v1/templates",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_create",
          "command": "opensend templates create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.get",
          "call": "get",
          "title": "Get template",
          "verb": "GET",
          "path": "/v1/templates/{id}",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_get",
          "command": "opensend templates get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.list",
          "call": "list",
          "title": "List templates",
          "verb": "GET",
          "path": "/v1/templates",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_list",
          "command": "opensend templates list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.update",
          "call": "update",
          "title": "Update template",
          "verb": "PATCH",
          "path": "/v1/templates/{id}",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_update",
          "command": "opensend templates update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.edit",
          "call": "edit",
          "title": "Edit template design",
          "verb": "POST",
          "path": "/v1/templates/{id}/edit",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_edit",
          "command": "opensend templates edit",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.publish",
          "call": "publish",
          "title": "Publish template",
          "verb": "POST",
          "path": "/v1/templates/{id}/publish",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_publish",
          "command": "opensend templates publish",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.test",
          "call": "test",
          "title": "Send test of template",
          "verb": "POST",
          "path": "/v1/templates/{id}/test",
          "scope": "emails:send",
          "effect": "send",
          "tool": "templates_test",
          "command": "opensend templates test",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.render",
          "call": "render",
          "title": "Render template design",
          "verb": "POST",
          "path": "/v1/templates/render",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_render",
          "command": "opensend templates render",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.duplicate",
          "call": "duplicate",
          "title": "Duplicate template",
          "verb": "POST",
          "path": "/v1/templates/{id}/duplicate",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_duplicate",
          "command": "opensend templates duplicate",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.versions",
          "call": "versions",
          "title": "List template versions",
          "verb": "GET",
          "path": "/v1/templates/{id}/versions",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_versions",
          "command": "opensend templates versions",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.version",
          "call": "version",
          "title": "Get template version",
          "verb": "GET",
          "path": "/v1/templates/{id}/versions/{version}",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_version",
          "command": "opensend templates version",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.restore",
          "call": "restore",
          "title": "Restore template version",
          "verb": "POST",
          "path": "/v1/templates/{id}/versions/{version}/restore",
          "scope": "templates:write",
          "effect": "write",
          "tool": "templates_restore",
          "command": "opensend templates restore",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.remove",
          "call": "remove",
          "title": "Delete template",
          "verb": "DELETE",
          "path": "/v1/templates/{id}",
          "scope": "templates:write",
          "effect": "destroy",
          "tool": "templates_remove",
          "command": "opensend templates remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.starters",
          "call": "starters",
          "title": "List template starters",
          "verb": "GET",
          "path": "/v1/template-starters",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_starters",
          "command": "opensend templates starters",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "templates.starter",
          "call": "starter",
          "title": "Get template starter",
          "verb": "GET",
          "path": "/v1/template-starters/{id}",
          "scope": "templates:read",
          "effect": "read",
          "tool": "templates_starter",
          "command": "opensend templates starter",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "images",
      "namespace": "images",
      "title": "Images",
      "summary": "The images of your emails, served from here. One is copied from its address, so it keeps loading when it moves or goes away on its own site, or uploaded as a file.",
      "methods": [
        {
          "name": "images.add",
          "call": "add",
          "title": "Add image or font",
          "verb": "POST",
          "path": "/v1/images",
          "scope": "images:write",
          "effect": "write",
          "tool": "images_add",
          "command": "opensend images add",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "images.upload",
          "call": "upload",
          "title": "Upload image or font",
          "verb": "POST",
          "path": "/v1/images/upload",
          "scope": "images:write",
          "effect": "write",
          "tool": "images_upload",
          "command": "opensend images upload",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "images.list",
          "call": "list",
          "title": "List images and fonts",
          "verb": "GET",
          "path": "/v1/images",
          "scope": "images:read",
          "effect": "read",
          "tool": "images_list",
          "command": "opensend images list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "images.get",
          "call": "get",
          "title": "Retrieve image or font",
          "verb": "GET",
          "path": "/v1/images/{id}",
          "scope": "images:read",
          "effect": "read",
          "tool": "images_get",
          "command": "opensend images get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "images.remove",
          "call": "remove",
          "title": "Delete image or font",
          "verb": "DELETE",
          "path": "/v1/images/{id}",
          "scope": "images:write",
          "effect": "destroy",
          "tool": "images_remove",
          "command": "opensend images remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "broadcasts",
      "namespace": "broadcasts",
      "title": "Broadcasts",
      "summary": "One email for a whole audience, sent now or at a time you choose.",
      "methods": [
        {
          "name": "broadcasts.create",
          "call": "create",
          "title": "Create broadcast",
          "verb": "POST",
          "path": "/v1/broadcasts",
          "scope": "broadcasts:write",
          "effect": "write",
          "tool": "broadcasts_create",
          "command": "opensend broadcasts create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.update",
          "call": "update",
          "title": "Update broadcast",
          "verb": "PATCH",
          "path": "/v1/broadcasts/{id}",
          "scope": "broadcasts:write",
          "effect": "write",
          "tool": "broadcasts_update",
          "command": "opensend broadcasts update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.edit",
          "call": "edit",
          "title": "Edit broadcast design",
          "verb": "POST",
          "path": "/v1/broadcasts/{id}/edit",
          "scope": "broadcasts:write",
          "effect": "write",
          "tool": "broadcasts_edit",
          "command": "opensend broadcasts edit",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.send",
          "call": "send",
          "title": "Send broadcast",
          "verb": "POST",
          "path": "/v1/broadcasts/{id}/send",
          "scope": "broadcasts:write",
          "effect": "send",
          "tool": "broadcasts_send",
          "command": "opensend broadcasts send",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.test",
          "call": "test",
          "title": "Send test of broadcast",
          "verb": "POST",
          "path": "/v1/broadcasts/{id}/test",
          "scope": "emails:send",
          "effect": "send",
          "tool": "broadcasts_test",
          "command": "opensend broadcasts test",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.duplicate",
          "call": "duplicate",
          "title": "Duplicate broadcast",
          "verb": "POST",
          "path": "/v1/broadcasts/{id}/duplicate",
          "scope": "broadcasts:write",
          "effect": "write",
          "tool": "broadcasts_duplicate",
          "command": "opensend broadcasts duplicate",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.get",
          "call": "get",
          "title": "Retrieve broadcast",
          "verb": "GET",
          "path": "/v1/broadcasts/{id}",
          "scope": "broadcasts:read",
          "effect": "read",
          "tool": "broadcasts_get",
          "command": "opensend broadcasts get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.list",
          "call": "list",
          "title": "List broadcasts",
          "verb": "GET",
          "path": "/v1/broadcasts",
          "scope": "broadcasts:read",
          "effect": "read",
          "tool": "broadcasts_list",
          "command": "opensend broadcasts list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "broadcasts.remove",
          "call": "remove",
          "title": "Delete broadcast",
          "verb": "DELETE",
          "path": "/v1/broadcasts/{id}",
          "scope": "broadcasts:write",
          "effect": "destroy",
          "tool": "broadcasts_remove",
          "command": "opensend broadcasts remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "audiences",
      "namespace": "audiences",
      "title": "Audiences",
      "summary": "The lists your broadcasts go to.",
      "methods": [
        {
          "name": "audiences.create",
          "call": "create",
          "title": "Create audience",
          "verb": "POST",
          "path": "/v1/audiences",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "audiences_create",
          "command": "opensend audiences create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.list",
          "call": "list",
          "title": "List audiences",
          "verb": "GET",
          "path": "/v1/audiences",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "audiences_list",
          "command": "opensend audiences list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.get",
          "call": "get",
          "title": "Retrieve audience",
          "verb": "GET",
          "path": "/v1/audiences/{id}",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "audiences_get",
          "command": "opensend audiences get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.update",
          "call": "update",
          "title": "Rename audience",
          "verb": "PATCH",
          "path": "/v1/audiences/{id}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "audiences_update",
          "command": "opensend audiences update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.remove",
          "call": "remove",
          "title": "Delete audience",
          "verb": "DELETE",
          "path": "/v1/audiences/{id}",
          "scope": "audiences:write",
          "effect": "destroy",
          "tool": "audiences_remove",
          "command": "opensend audiences remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.join",
          "call": "join",
          "title": "Add contact to audience",
          "verb": "POST",
          "path": "/v1/audiences/{id}/contacts/{contact}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "audiences_join",
          "command": "opensend audiences join",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "audiences.leave",
          "call": "leave",
          "title": "Remove contact from audience",
          "verb": "DELETE",
          "path": "/v1/audiences/{id}/contacts/{contact}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "audiences_leave",
          "command": "opensend audiences leave",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "contacts",
      "namespace": "contacts",
      "title": "Contacts",
      "summary": "The people of the workspace, each once, with their properties, their audiences and whether they still want your mail.",
      "methods": [
        {
          "name": "contacts.create",
          "call": "create",
          "title": "Add contact",
          "verb": "POST",
          "path": "/v1/contacts",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "contacts_create",
          "command": "opensend contacts create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contacts.list",
          "call": "list",
          "title": "List contacts",
          "verb": "GET",
          "path": "/v1/contacts",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "contacts_list",
          "command": "opensend contacts list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contacts.get",
          "call": "get",
          "title": "Retrieve contact",
          "verb": "GET",
          "path": "/v1/contacts/{id}",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "contacts_get",
          "command": "opensend contacts get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contacts.update",
          "call": "update",
          "title": "Update contact",
          "verb": "PATCH",
          "path": "/v1/contacts/{id}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "contacts_update",
          "command": "opensend contacts update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contacts.remove",
          "call": "remove",
          "title": "Delete contact",
          "verb": "DELETE",
          "path": "/v1/contacts/{id}",
          "scope": "audiences:write",
          "effect": "destroy",
          "tool": "contacts_remove",
          "command": "opensend contacts remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "contact-properties",
      "namespace": "contactProperties",
      "title": "Contact properties",
      "summary": "The values a contact can hold, such as a plan: each with a type, and a fallback for contacts who have none.",
      "methods": [
        {
          "name": "contactProperties.create",
          "call": "create",
          "title": "Create contact property",
          "verb": "POST",
          "path": "/v1/contact-properties",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "contact_properties_create",
          "command": "opensend contact-properties create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contactProperties.list",
          "call": "list",
          "title": "List contact properties",
          "verb": "GET",
          "path": "/v1/contact-properties",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "contact_properties_list",
          "command": "opensend contact-properties list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contactProperties.get",
          "call": "get",
          "title": "Retrieve contact property",
          "verb": "GET",
          "path": "/v1/contact-properties/{id}",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "contact_properties_get",
          "command": "opensend contact-properties get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contactProperties.update",
          "call": "update",
          "title": "Update contact property",
          "verb": "PATCH",
          "path": "/v1/contact-properties/{id}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "contact_properties_update",
          "command": "opensend contact-properties update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "contactProperties.remove",
          "call": "remove",
          "title": "Delete contact property",
          "verb": "DELETE",
          "path": "/v1/contact-properties/{id}",
          "scope": "audiences:write",
          "effect": "destroy",
          "tool": "contact_properties_remove",
          "command": "opensend contact-properties remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "topics",
      "namespace": "topics",
      "title": "Topics",
      "summary": "The kinds of mail a reader can say yes or no to. A broadcast, an email or the email of an automation that is sent on a topic only reaches those who get it.",
      "methods": [
        {
          "name": "topics.create",
          "call": "create",
          "title": "Create topic",
          "verb": "POST",
          "path": "/v1/topics",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "topics_create",
          "command": "opensend topics create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "topics.list",
          "call": "list",
          "title": "List topics",
          "verb": "GET",
          "path": "/v1/topics",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "topics_list",
          "command": "opensend topics list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "topics.get",
          "call": "get",
          "title": "Retrieve topic",
          "verb": "GET",
          "path": "/v1/topics/{id}",
          "scope": "audiences:read",
          "effect": "read",
          "tool": "topics_get",
          "command": "opensend topics get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "topics.update",
          "call": "update",
          "title": "Update topic",
          "verb": "PATCH",
          "path": "/v1/topics/{id}",
          "scope": "audiences:write",
          "effect": "write",
          "tool": "topics_update",
          "command": "opensend topics update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "topics.remove",
          "call": "remove",
          "title": "Delete topic",
          "verb": "DELETE",
          "path": "/v1/topics/{id}",
          "scope": "audiences:write",
          "effect": "destroy",
          "tool": "topics_remove",
          "command": "opensend topics remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "suppressions",
      "namespace": "suppressions",
      "title": "Suppressions",
      "summary": "The addresses nothing is sent to, because they bounced, complained or you put them there.",
      "methods": [
        {
          "name": "suppressions.create",
          "call": "create",
          "title": "Suppress an address",
          "verb": "POST",
          "path": "/v1/suppressions",
          "scope": "suppressions:write",
          "effect": "write",
          "tool": "suppressions_create",
          "command": "opensend suppressions create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "suppressions.list",
          "call": "list",
          "title": "List suppressed addresses",
          "verb": "GET",
          "path": "/v1/suppressions",
          "scope": "suppressions:read",
          "effect": "read",
          "tool": "suppressions_list",
          "command": "opensend suppressions list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "suppressions.remove",
          "call": "remove",
          "title": "Remove a suppressed address",
          "verb": "DELETE",
          "path": "/v1/suppressions/{id}",
          "scope": "suppressions:write",
          "effect": "destroy",
          "tool": "suppressions_remove",
          "command": "opensend suppressions remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "automations",
      "namespace": "automations",
      "title": "Automations",
      "summary": "Flows that start from a trigger and walk each person through emails, waits and conditions. You edit a copy, and publishing makes it the one that runs.",
      "methods": [
        {
          "name": "automations.create",
          "call": "create",
          "title": "Create automation",
          "verb": "POST",
          "path": "/v1/automations",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_create",
          "command": "opensend automations create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.update",
          "call": "update",
          "title": "Update automation",
          "verb": "PATCH",
          "path": "/v1/automations/{id}",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_update",
          "command": "opensend automations update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.publish",
          "call": "publish",
          "title": "Publish automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/publish",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_publish",
          "command": "opensend automations publish",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.pause",
          "call": "pause",
          "title": "Pause automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/pause",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_pause",
          "command": "opensend automations pause",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.resume",
          "call": "resume",
          "title": "Resume automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/resume",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_resume",
          "command": "opensend automations resume",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.test",
          "call": "test",
          "title": "Test automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/test",
          "scope": "automations:write",
          "effect": "send",
          "tool": "automations_test",
          "command": "opensend automations test",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.enroll",
          "call": "enroll",
          "title": "Enrol in automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/enroll",
          "scope": "automations:write",
          "effect": "send",
          "tool": "automations_enroll",
          "command": "opensend automations enroll",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.duplicate",
          "call": "duplicate",
          "title": "Duplicate automation",
          "verb": "POST",
          "path": "/v1/automations/{id}/duplicate",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_duplicate",
          "command": "opensend automations duplicate",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.get",
          "call": "get",
          "title": "Retrieve automation",
          "verb": "GET",
          "path": "/v1/automations/{id}",
          "scope": "automations:read",
          "effect": "read",
          "tool": "automations_get",
          "command": "opensend automations get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.list",
          "call": "list",
          "title": "List automations",
          "verb": "GET",
          "path": "/v1/automations",
          "scope": "automations:read",
          "effect": "read",
          "tool": "automations_list",
          "command": "opensend automations list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.remove",
          "call": "remove",
          "title": "Delete automation",
          "verb": "DELETE",
          "path": "/v1/automations/{id}",
          "scope": "automations:write",
          "effect": "destroy",
          "tool": "automations_remove",
          "command": "opensend automations remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.versions",
          "call": "versions",
          "title": "List automation versions",
          "verb": "GET",
          "path": "/v1/automations/{id}/versions",
          "scope": "automations:read",
          "effect": "read",
          "tool": "automations_versions",
          "command": "opensend automations versions",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.version",
          "call": "version",
          "title": "Get automation version",
          "verb": "GET",
          "path": "/v1/automations/{id}/versions/{version}",
          "scope": "automations:read",
          "effect": "read",
          "tool": "automations_version",
          "command": "opensend automations version",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.restore",
          "call": "restore",
          "title": "Restore automation version",
          "verb": "POST",
          "path": "/v1/automations/{id}/versions/{version}/restore",
          "scope": "automations:write",
          "effect": "write",
          "tool": "automations_restore",
          "command": "opensend automations restore",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "automations.backfill",
          "call": "backfill",
          "title": "Enter the people who already qualify",
          "verb": "POST",
          "path": "/v1/automations/{id}/backfill",
          "scope": "automations:write",
          "effect": "send",
          "tool": "automations_backfill",
          "command": "opensend automations backfill",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "runs",
      "namespace": "runs",
      "title": "Runs",
      "summary": "One run for each time a person goes through an automation: where they are, and what every step did.",
      "methods": [
        {
          "name": "runs.list",
          "call": "list",
          "title": "List runs",
          "verb": "GET",
          "path": "/v1/automations/{automationId}/runs",
          "scope": "automations:read",
          "effect": "read",
          "tool": "runs_list",
          "command": "opensend runs list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "runs.get",
          "call": "get",
          "title": "Retrieve run",
          "verb": "GET",
          "path": "/v1/automations/{automationId}/runs/{id}",
          "scope": "automations:read",
          "effect": "read",
          "tool": "runs_get",
          "command": "opensend runs get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "runs.cancel",
          "call": "cancel",
          "title": "Cancel run",
          "verb": "POST",
          "path": "/v1/automations/{automationId}/runs/{id}/cancel",
          "scope": "automations:write",
          "effect": "destroy",
          "tool": "runs_cancel",
          "command": "opensend runs cancel",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "runs.retry",
          "call": "retry",
          "title": "Retry run",
          "verb": "POST",
          "path": "/v1/automations/{automationId}/runs/{id}/retry",
          "scope": "automations:write",
          "effect": "send",
          "tool": "runs_retry",
          "command": "opensend runs retry",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "events",
      "namespace": "events",
      "title": "Events",
      "summary": "What your app tells the workspace about a person. An event starts automations, lets waiting runs go on, and can end them.",
      "methods": [
        {
          "name": "events.send",
          "call": "send",
          "title": "Send event",
          "verb": "POST",
          "path": "/v1/events/send",
          "scope": "events:write",
          "effect": "send",
          "tool": "events_send",
          "command": "opensend events send",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "events.create",
          "call": "create",
          "title": "Define event",
          "verb": "POST",
          "path": "/v1/events",
          "scope": "events:write",
          "effect": "write",
          "tool": "events_create",
          "command": "opensend events create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "events.list",
          "call": "list",
          "title": "List events",
          "verb": "GET",
          "path": "/v1/events",
          "scope": "events:read",
          "effect": "read",
          "tool": "events_list",
          "command": "opensend events list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "events.get",
          "call": "get",
          "title": "Retrieve event",
          "verb": "GET",
          "path": "/v1/events/{id}",
          "scope": "events:read",
          "effect": "read",
          "tool": "events_get",
          "command": "opensend events get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "events.update",
          "call": "update",
          "title": "Update event",
          "verb": "PATCH",
          "path": "/v1/events/{id}",
          "scope": "events:write",
          "effect": "write",
          "tool": "events_update",
          "command": "opensend events update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "events.remove",
          "call": "remove",
          "title": "Delete event",
          "verb": "DELETE",
          "path": "/v1/events/{id}",
          "scope": "events:write",
          "effect": "destroy",
          "tool": "events_remove",
          "command": "opensend events remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "webhooks",
      "namespace": "webhooks",
      "title": "Webhooks",
      "summary": "Addresses of yours that are told, with a signed request, when something happens to an email.",
      "methods": [
        {
          "name": "webhooks.create",
          "call": "create",
          "title": "Add webhook",
          "verb": "POST",
          "path": "/v1/webhooks",
          "scope": "webhooks:write",
          "effect": "write",
          "tool": "webhooks_create",
          "command": "opensend webhooks create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.list",
          "call": "list",
          "title": "List webhooks",
          "verb": "GET",
          "path": "/v1/webhooks",
          "scope": "webhooks:read",
          "effect": "read",
          "tool": "webhooks_list",
          "command": "opensend webhooks list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.update",
          "call": "update",
          "title": "Update webhook",
          "verb": "PATCH",
          "path": "/v1/webhooks/{id}",
          "scope": "webhooks:write",
          "effect": "write",
          "tool": "webhooks_update",
          "command": "opensend webhooks update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.remove",
          "call": "remove",
          "title": "Delete webhook",
          "verb": "DELETE",
          "path": "/v1/webhooks/{id}",
          "scope": "webhooks:write",
          "effect": "destroy",
          "tool": "webhooks_remove",
          "command": "opensend webhooks remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.test",
          "call": "test",
          "title": "Send test event",
          "verb": "POST",
          "path": "/v1/webhooks/{id}/test",
          "scope": "webhooks:write",
          "effect": "write",
          "tool": "webhooks_test",
          "command": "opensend webhooks test",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.deliveries",
          "call": "deliveries",
          "title": "List webhook deliveries",
          "verb": "GET",
          "path": "/v1/webhooks/{id}/deliveries",
          "scope": "webhooks:read",
          "effect": "read",
          "tool": "webhooks_deliveries",
          "command": "opensend webhooks deliveries",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "webhooks.redeliver",
          "call": "redeliver",
          "title": "Redeliver webhook event",
          "verb": "POST",
          "path": "/v1/webhooks/{id}/deliveries/{deliveryId}/redeliver",
          "scope": "webhooks:write",
          "effect": "write",
          "tool": "webhooks_redeliver",
          "command": "opensend webhooks redeliver",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "metrics",
      "namespace": "metrics",
      "title": "Metrics",
      "summary": "What you sent, counted by day and by domain, with the rates.",
      "methods": [
        {
          "name": "metrics.get",
          "call": "get",
          "title": "Retrieve metrics",
          "verb": "GET",
          "path": "/v1/metrics",
          "scope": "metrics:read",
          "effect": "read",
          "tool": "metrics_get",
          "command": "opensend metrics get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "metrics.inspect",
          "call": "inspect",
          "title": "Retrieve platform statistics",
          "verb": "GET",
          "path": "/v1/metrics/statistics",
          "scope": "metrics:read",
          "effect": "read",
          "tool": "metrics_inspect",
          "command": "opensend metrics inspect",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "logs",
      "namespace": "logs",
      "title": "Logs",
      "summary": "The requests your API keys made, each with its answer.",
      "methods": [
        {
          "name": "logs.list",
          "call": "list",
          "title": "List logs",
          "verb": "GET",
          "path": "/v1/logs",
          "scope": "logs:read",
          "effect": "read",
          "tool": "logs_list",
          "command": "opensend logs list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "logs.get",
          "call": "get",
          "title": "Retrieve log",
          "verb": "GET",
          "path": "/v1/logs/{id}",
          "scope": "logs:read",
          "effect": "read",
          "tool": "logs_get",
          "command": "opensend logs get",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "api-keys",
      "namespace": "apiKeys",
      "title": "API keys",
      "summary": "The keys a program calls this API with.",
      "methods": [
        {
          "name": "apiKeys.create",
          "call": "create",
          "title": "Create API key",
          "verb": "POST",
          "path": "/v1/api-keys",
          "scope": "api_keys:write",
          "effect": "write",
          "tool": "api_keys_create",
          "command": "opensend api-keys create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "apiKeys.enroll",
          "call": "enroll",
          "title": "Enroll existing API key",
          "verb": "POST",
          "path": "/v1/api-keys/enroll",
          "scope": "api_keys:write",
          "effect": "write",
          "tool": "api_keys_enroll",
          "command": "opensend api-keys enroll",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "apiKeys.list",
          "call": "list",
          "title": "List API keys",
          "verb": "GET",
          "path": "/v1/api-keys",
          "scope": "api_keys:read",
          "effect": "read",
          "tool": "api_keys_list",
          "command": "opensend api-keys list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "apiKeys.remove",
          "call": "remove",
          "title": "Revoke API key",
          "verb": "DELETE",
          "path": "/v1/api-keys/{id}",
          "scope": "api_keys:write",
          "effect": "destroy",
          "tool": "api_keys_remove",
          "command": "opensend api-keys remove",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "imports",
      "namespace": "imports",
      "title": "Imports",
      "summary": "Bring an account over from Resend: its domains, contacts, templates, webhooks and more, with a report of what came and what did not.",
      "methods": [
        {
          "name": "imports.inspect",
          "call": "inspect",
          "title": "Look into another account",
          "verb": "POST",
          "path": "/v1/imports/inspect",
          "scope": "imports:write",
          "effect": "write",
          "tool": "imports_inspect",
          "command": "opensend imports inspect",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "imports.create",
          "call": "create",
          "title": "Start import",
          "verb": "POST",
          "path": "/v1/imports",
          "scope": "imports:write",
          "effect": "write",
          "tool": "imports_create",
          "command": "opensend imports create",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "imports.get",
          "call": "get",
          "title": "Retrieve import",
          "verb": "GET",
          "path": "/v1/imports/{id}",
          "scope": "imports:read",
          "effect": "read",
          "tool": "imports_get",
          "command": "opensend imports get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "imports.list",
          "call": "list",
          "title": "List imports",
          "verb": "GET",
          "path": "/v1/imports",
          "scope": "imports:read",
          "effect": "read",
          "tool": "imports_list",
          "command": "opensend imports list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "imports.cancel",
          "call": "cancel",
          "title": "Cancel import",
          "verb": "POST",
          "path": "/v1/imports/{id}/cancel",
          "scope": "imports:write",
          "effect": "destroy",
          "tool": "imports_cancel",
          "command": "opensend imports cancel",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "workspace",
      "namespace": "workspace",
      "title": "Workspace",
      "summary": "The workspace itself: its name, plan, usage, limits and unsubscribe page.",
      "methods": [
        {
          "name": "workspace.get",
          "call": "get",
          "title": "Retrieve workspace",
          "verb": "GET",
          "path": "/v1/workspace",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "workspace_get",
          "command": "opensend workspace get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "workspace.update",
          "call": "update",
          "title": "Update workspace",
          "verb": "PATCH",
          "path": "/v1/workspace",
          "scope": "workspace:write",
          "effect": "write",
          "tool": "workspace_update",
          "command": "opensend workspace update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "workspace.create",
          "call": "create",
          "title": "Create workspace",
          "verb": "POST",
          "path": "/v1/workspace",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "workspace.close",
          "call": "close",
          "title": "Close workspace",
          "verb": "DELETE",
          "path": "/v1/workspace",
          "scope": "workspace:write",
          "effect": "destroy",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "workspace.inspect",
          "call": "inspect",
          "title": "Retrieve workspace security",
          "verb": "GET",
          "path": "/v1/workspace/security",
          "scope": "workspace:read",
          "effect": "read",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "workspace.edit",
          "call": "edit",
          "title": "Update workspace security",
          "verb": "PATCH",
          "path": "/v1/workspace/security",
          "scope": "workspace:write",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    },
    {
      "id": "members",
      "namespace": "members",
      "title": "Members",
      "summary": "The people in the workspace and what each one may do.",
      "methods": [
        {
          "name": "members.invite",
          "call": "invite",
          "title": "Invite member",
          "verb": "POST",
          "path": "/v1/members",
          "scope": "workspace:write",
          "effect": "write",
          "tool": "members_invite",
          "command": "opensend members invite",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "members.list",
          "call": "list",
          "title": "List members",
          "verb": "GET",
          "path": "/v1/members",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "members_list",
          "command": "opensend members list",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "members.update",
          "call": "update",
          "title": "Update member",
          "verb": "PATCH",
          "path": "/v1/members/{id}",
          "scope": "workspace:write",
          "effect": "write",
          "tool": "members_update",
          "command": "opensend members update",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "members.remove",
          "call": "remove",
          "title": "Remove member",
          "verb": "DELETE",
          "path": "/v1/members/{id}",
          "scope": "workspace:write",
          "effect": "destroy",
          "tool": "members_remove",
          "command": "opensend members remove",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "members.inspect",
          "call": "inspect",
          "title": "Retrieve your notices",
          "verb": "GET",
          "path": "/v1/members/me/notices",
          "scope": "account:read",
          "effect": "read",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "members.edit",
          "call": "edit",
          "title": "Update your notices",
          "verb": "PATCH",
          "path": "/v1/members/me/notices",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    },
    {
      "id": "billing",
      "namespace": "billing",
      "title": "Billing",
      "summary": "The plans, a checkout for a new plan, the customer portal and the invoices.",
      "methods": [
        {
          "name": "billing.plans",
          "call": "plans",
          "title": "List plans",
          "verb": "GET",
          "path": "/v1/billing/plans",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "billing_plans",
          "command": "opensend billing plans",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "billing.checkout",
          "call": "checkout",
          "title": "Start checkout",
          "verb": "POST",
          "path": "/v1/billing/checkout",
          "scope": "workspace:write",
          "effect": "write",
          "tool": "billing_checkout",
          "command": "opensend billing checkout",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "billing.portal",
          "call": "portal",
          "title": "Open billing portal",
          "verb": "POST",
          "path": "/v1/billing/portal",
          "scope": "workspace:write",
          "effect": "write",
          "tool": "billing_portal",
          "command": "opensend billing portal",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "billing.invoices",
          "call": "invoices",
          "title": "List invoices",
          "verb": "GET",
          "path": "/v1/billing/invoices",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "billing_invoices",
          "command": "opensend billing invoices",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "server",
      "namespace": "server",
      "title": "Server",
      "summary": "The server itself, where a team hosts the product: whether anybody may sign up, and what each workspace on it may use.",
      "methods": [
        {
          "name": "server.get",
          "call": "get",
          "title": "Retrieve server settings",
          "verb": "GET",
          "path": "/v1/server",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "server_get",
          "command": "opensend server get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "server.inspect",
          "call": "inspect",
          "title": "Inspect how the server sends",
          "verb": "GET",
          "path": "/v1/server/sending",
          "scope": "workspace:read",
          "effect": "read",
          "tool": "server_inspect",
          "command": "opensend server inspect",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "server.update",
          "call": "update",
          "title": "Update server settings",
          "verb": "PATCH",
          "path": "/v1/server",
          "scope": "workspace:write",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    },
    {
      "id": "account",
      "namespace": "account",
      "title": "Account",
      "summary": "Who is calling: the key or the person behind a request, and what it may do.",
      "methods": [
        {
          "name": "account.get",
          "call": "get",
          "title": "Retrieve account",
          "verb": "GET",
          "path": "/v1/account",
          "scope": "account:read",
          "effect": "read",
          "tool": "account_get",
          "command": "opensend account get",
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "account.update",
          "call": "update",
          "title": "Update account",
          "verb": "PATCH",
          "path": "/v1/account",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.edit",
          "call": "edit",
          "title": "Change sign-in address",
          "verb": "POST",
          "path": "/v1/account/email",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.verify",
          "call": "verify",
          "title": "Confirm sign-in address",
          "verb": "POST",
          "path": "/v1/account/email/verify",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.remove",
          "call": "remove",
          "title": "Delete account",
          "verb": "DELETE",
          "path": "/v1/account",
          "scope": "account:read",
          "effect": "destroy",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.inspect",
          "call": "inspect",
          "title": "List your invitations",
          "verb": "GET",
          "path": "/v1/account/invitations",
          "scope": "account:read",
          "effect": "read",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.join",
          "call": "join",
          "title": "Join a workspace",
          "verb": "POST",
          "path": "/v1/account/invitations/{id}/join",
          "scope": "account:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "account.decline",
          "call": "decline",
          "title": "Decline an invitation",
          "verb": "DELETE",
          "path": "/v1/account/invitations/{id}",
          "scope": "account:read",
          "effect": "destroy",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    },
    {
      "id": "methods",
      "namespace": "methods",
      "title": "Methods",
      "summary": "This API described as data: every method with its schemas, for tools that build on it.",
      "methods": [
        {
          "name": "methods.list",
          "call": "list",
          "title": "List methods",
          "verb": "GET",
          "path": "/v1/methods",
          "scope": "methods:read",
          "effect": "read",
          "tool": "methods_list",
          "command": "opensend methods list",
          "sdk": true,
          "signedIn": false
        }
      ]
    },
    {
      "id": "ask",
      "namespace": "ask",
      "title": "Assistant",
      "summary": "Ask about the workspace in plain words. A change it wants to make comes back as a proposal to confirm.",
      "methods": [
        {
          "name": "ask.send",
          "call": "send",
          "title": "Ask the assistant",
          "verb": "POST",
          "path": "/v1/ask",
          "scope": "workspace:read",
          "effect": "send",
          "tool": null,
          "command": null,
          "sdk": true,
          "signedIn": false
        },
        {
          "name": "ask.chats",
          "call": "chats",
          "title": "List chats",
          "verb": "GET",
          "path": "/v1/ask/chats",
          "scope": "workspace:read",
          "effect": "read",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "ask.chat",
          "call": "chat",
          "title": "Retrieve chat",
          "verb": "GET",
          "path": "/v1/ask/chats/{id}",
          "scope": "workspace:read",
          "effect": "read",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "ask.save",
          "call": "save",
          "title": "Keep chat",
          "verb": "POST",
          "path": "/v1/ask/chats",
          "scope": "workspace:read",
          "effect": "write",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        },
        {
          "name": "ask.forget",
          "call": "forget",
          "title": "Forget chat",
          "verb": "DELETE",
          "path": "/v1/ask/chats/{id}",
          "scope": "workspace:read",
          "effect": "destroy",
          "tool": null,
          "command": null,
          "sdk": false,
          "signedIn": true
        }
      ]
    }
  ],
  "scopes": [
    {
      "id": "emails:send",
      "description": "Send an email or a batch, move or cancel a scheduled email, and send a test of a template or a broadcast.",
      "access": [
        "full",
        "sending"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "emails.send",
        "emails.batch",
        "emails.update",
        "emails.cancel",
        "broadcasts.test",
        "templates.test"
      ]
    },
    {
      "id": "emails:read",
      "description": "Read sent emails, and received emails with their files.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "emails.get",
        "emails.list",
        "inbound.list",
        "inbound.get",
        "inbound.attachments",
        "inbound.attachment"
      ]
    },
    {
      "id": "emails:write",
      "description": "Delete received emails and their files.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "inbound.update",
        "inbound.remove"
      ]
    },
    {
      "id": "broadcasts:read",
      "description": "Read broadcasts.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "broadcasts.get",
        "broadcasts.list"
      ]
    },
    {
      "id": "broadcasts:write",
      "description": "Write, send and delete broadcasts.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "broadcasts.create",
        "broadcasts.update",
        "broadcasts.edit",
        "broadcasts.send",
        "broadcasts.duplicate",
        "broadcasts.remove"
      ]
    },
    {
      "id": "audiences:read",
      "description": "Read audiences and their contacts.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "audiences.list",
        "audiences.get",
        "contacts.list",
        "contacts.get",
        "contactProperties.list",
        "contactProperties.get",
        "topics.list",
        "topics.get"
      ]
    },
    {
      "id": "audiences:write",
      "description": "Add and delete audiences, and add, change and delete their contacts.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "audiences.create",
        "audiences.update",
        "audiences.remove",
        "audiences.join",
        "audiences.leave",
        "contacts.create",
        "contacts.update",
        "contacts.remove",
        "contactProperties.create",
        "contactProperties.update",
        "contactProperties.remove",
        "topics.create",
        "topics.update",
        "topics.remove"
      ]
    },
    {
      "id": "templates:read",
      "description": "Read templates.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "templates.get",
        "templates.list",
        "templates.render",
        "templates.versions",
        "templates.version",
        "templates.starters",
        "templates.starter"
      ]
    },
    {
      "id": "templates:write",
      "description": "Write, publish and delete templates.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "templates.create",
        "templates.update",
        "templates.edit",
        "templates.publish",
        "templates.duplicate",
        "templates.restore",
        "templates.remove"
      ]
    },
    {
      "id": "automations:read",
      "description": "Read automations and their runs.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "automations.get",
        "automations.list",
        "automations.versions",
        "automations.version",
        "runs.list",
        "runs.get"
      ]
    },
    {
      "id": "automations:write",
      "description": "Write, publish, test, pause, resume and delete automations, enrol people and cancel runs.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "automations.create",
        "automations.update",
        "automations.publish",
        "automations.pause",
        "automations.resume",
        "automations.test",
        "automations.enroll",
        "automations.duplicate",
        "automations.remove",
        "automations.restore",
        "automations.backfill",
        "runs.cancel",
        "runs.retry"
      ]
    },
    {
      "id": "metrics:read",
      "description": "Read the metrics and the platform statistics.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "metrics.get",
        "metrics.inspect"
      ]
    },
    {
      "id": "domains:read",
      "description": "Read domains and their DNS records.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "domains.connections",
        "domains.get",
        "domains.list",
        "domains.dns"
      ]
    },
    {
      "id": "domains:write",
      "description": "Add, verify, change and delete domains, connect a DNS provider, remove a DNS connection and publish the records of a domain.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "domains.create",
        "domains.verify",
        "domains.connect",
        "domains.disconnect",
        "domains.update",
        "domains.remove",
        "domains.publish",
        "domains.claim"
      ]
    },
    {
      "id": "api_keys:read",
      "description": "List the API keys. A key itself is never shown again.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "apiKeys.list"
      ]
    },
    {
      "id": "api_keys:write",
      "description": "Make and revoke API keys.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "apiKeys.create",
        "apiKeys.enroll",
        "apiKeys.remove"
      ]
    },
    {
      "id": "webhooks:read",
      "description": "Read webhooks and their deliveries.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "webhooks.list",
        "webhooks.deliveries"
      ]
    },
    {
      "id": "webhooks:write",
      "description": "Add, change, test and delete webhooks.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "webhooks.create",
        "webhooks.update",
        "webhooks.remove",
        "webhooks.test",
        "webhooks.redeliver"
      ]
    },
    {
      "id": "logs:read",
      "description": "Read the request logs.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "logs.list",
        "logs.get"
      ]
    },
    {
      "id": "workspace:read",
      "description": "Read the workspace, its members, the plans and the invoices, and ask the assistant.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "billing.plans",
        "billing.invoices",
        "workspace.get",
        "members.list",
        "server.get",
        "server.inspect",
        "workspace.inspect",
        "ask.send",
        "ask.chats",
        "ask.chat",
        "ask.save",
        "ask.forget"
      ]
    },
    {
      "id": "workspace:write",
      "description": "Change the workspace, its members and its plan.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "billing.checkout",
        "billing.portal",
        "workspace.update",
        "members.invite",
        "members.update",
        "members.remove",
        "workspace.close",
        "workspace.edit",
        "server.update"
      ]
    },
    {
      "id": "methods:read",
      "description": "Read the method catalog.",
      "access": [
        "full",
        "sending"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "methods.list"
      ]
    },
    {
      "id": "account:read",
      "description": "Read who the caller is.",
      "access": [
        "full",
        "sending"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "account.get",
        "workspace.create",
        "account.update",
        "account.edit",
        "account.verify",
        "account.remove",
        "account.inspect",
        "account.join",
        "account.decline",
        "members.inspect",
        "members.edit"
      ]
    },
    {
      "id": "suppressions:read",
      "description": "Read the suppression list.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "suppressions.list"
      ]
    },
    {
      "id": "suppressions:write",
      "description": "Put an address on the suppression list, or take one off.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "suppressions.create",
        "suppressions.remove"
      ]
    },
    {
      "id": "events:read",
      "description": "Read the events and the latest times each was sent.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "events.list",
        "events.get"
      ]
    },
    {
      "id": "events:write",
      "description": "Send events, and define, change and delete them.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "events.send",
        "events.create",
        "events.update",
        "events.remove"
      ]
    },
    {
      "id": "imports:read",
      "description": "Read the imports and their reports.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "imports.get",
        "imports.list"
      ]
    },
    {
      "id": "imports:write",
      "description": "Look into another account, start an import from it and cancel one.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin"
      ],
      "methods": [
        "imports.inspect",
        "imports.create",
        "imports.cancel"
      ]
    },
    {
      "id": "images:read",
      "description": "Read the images that were copied or uploaded and where each is served.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member",
        "viewer"
      ],
      "methods": [
        "images.list",
        "images.get"
      ]
    },
    {
      "id": "images:write",
      "description": "Copy an image from its address, upload one, and delete one.",
      "access": [
        "full"
      ],
      "roles": [
        "owner",
        "admin",
        "member"
      ],
      "methods": [
        "images.add",
        "images.upload",
        "images.remove"
      ]
    }
  ],
  "kinds": [
    {
      "code": "unauthorized",
      "status": 401,
      "type": "authentication_error",
      "message": "No key was sent, or the key is wrong, expired or was revoked."
    },
    {
      "code": "forbidden",
      "status": 403,
      "type": "permission_error",
      "message": "The key or the person is known but may not do this."
    },
    {
      "code": "not_found",
      "status": 404,
      "type": "not_found_error",
      "message": "Nothing has that id in this workspace."
    },
    {
      "code": "validation_error",
      "status": 422,
      "type": "validation_error",
      "message": "The input is wrong. The message names the field."
    },
    {
      "code": "conflict",
      "status": 409,
      "type": "conflict_error",
      "message": "The request cannot be done as things stand, for example because a name is taken."
    },
    {
      "code": "limit_reached",
      "status": 403,
      "type": "permission_error",
      "message": "The plan of the workspace does not allow more of this."
    },
    {
      "code": "unavailable",
      "status": 503,
      "type": "api_error",
      "message": "A service the method needs is not connected, or it did not answer."
    },
    {
      "code": "internal_error",
      "status": 500,
      "type": "api_error",
      "message": "Something failed on the server. The request id in the answer finds it in the logs."
    },
    {
      "code": "rate_limited",
      "status": 429,
      "type": "rate_limit_error",
      "message": "Too much was asked in a short time. Try again later."
    }
  ],
  "errors": [
    {
      "code": "domain_invalid",
      "status": 422,
      "type": "validation_error",
      "message": "Give a domain name such as mail.example.com, without a protocol or a path."
    },
    {
      "code": "domain_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace already has that domain."
    },
    {
      "code": "domain_no_provider",
      "status": 409,
      "type": "conflict_error",
      "message": "No sending provider is connected yet, so this domain has no records to check."
    },
    {
      "code": "email_no_body",
      "status": 422,
      "type": "validation_error",
      "message": "Give the email a text body, an HTML body, or both."
    },
    {
      "code": "email_domain_missing",
      "status": 422,
      "type": "validation_error",
      "message": "The from address must be on a domain this workspace has added and verified."
    },
    {
      "code": "audience_missing",
      "status": 422,
      "type": "validation_error",
      "message": "There is no audience with that id in this workspace."
    },
    {
      "code": "broadcast_sent",
      "status": 409,
      "type": "conflict_error",
      "message": "This broadcast has already been sent."
    },
    {
      "code": "broadcast_past",
      "status": 422,
      "type": "validation_error",
      "message": "The time to send at must be in the future."
    },
    {
      "code": "alias_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace already has a template with that alias."
    },
    {
      "code": "webhook_url",
      "status": 422,
      "type": "validation_error",
      "message": "Give a public https address, such as https://example.com/hooks/mail."
    },
    {
      "code": "member_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "That person is already in this workspace."
    },
    {
      "code": "owner_stays",
      "status": 409,
      "type": "conflict_error",
      "message": "The owner of a workspace cannot be removed."
    },
    {
      "code": "workspace_name",
      "status": 409,
      "type": "conflict_error",
      "message": "Send the name of the workspace as confirm, exactly as it is written, to close it."
    },
    {
      "code": "workspace_paid",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace is on a paid plan. Cancel the plan on the billing page, then close it."
    },
    {
      "code": "workspace_limit",
      "status": 403,
      "type": "permission_error",
      "message": "You already have your free workspace, and one person has one. Another workspace is paid for before it exists: send planId, the plan to buy for it."
    },
    {
      "code": "owner_role",
      "status": 409,
      "type": "conflict_error",
      "message": "The owner keeps that role until ownership is handed over."
    },
    {
      "code": "domain_limit",
      "status": 403,
      "type": "permission_error",
      "message": "This workspace has every domain its plan allows. Remove one, or move to a larger plan."
    },
    {
      "code": "member_limit",
      "status": 403,
      "type": "permission_error",
      "message": "Every seat on this plan is taken. Remove someone, or move to a larger plan."
    },
    {
      "code": "automation_not_active",
      "status": 409,
      "type": "conflict_error",
      "message": "Only an active automation can be paused."
    },
    {
      "code": "automation_active",
      "status": 409,
      "type": "conflict_error",
      "message": "This automation is already active."
    },
    {
      "code": "body_invalid",
      "status": 422,
      "type": "validation_error",
      "message": "The body of the request is not valid JSON."
    },
    {
      "code": "range_invalid",
      "status": 422,
      "type": "validation_error",
      "message": "A custom range needs from and to as dates, such as 2026-11-01, with from on or before to."
    },
    {
      "code": "origin_refused",
      "status": 403,
      "type": "permission_error",
      "message": "A signed-in browser may only change things from the dashboard itself."
    },
    {
      "code": "sign_in_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Signing in is not set up on this server yet."
    },
    {
      "code": "server_owner_only",
      "status": 403,
      "type": "permission_error",
      "message": "Only the owner of this server, signed in, can change its settings."
    },
    {
      "code": "not_self_hosted",
      "status": 409,
      "type": "conflict_error",
      "message": "These settings exist only on a server a team hosts itself."
    },
    {
      "code": "platform_not_linked",
      "status": 503,
      "type": "api_error",
      "message": "This workspace is still being connected to the sending platform. Try again shortly."
    },
    {
      "code": "platform_link_refused",
      "status": 409,
      "type": "conflict_error",
      "message": "The sending platform refused to connect this workspace, and it is asked again no sooner than a minute later. Its answer:"
    },
    {
      "code": "platform_workspaces_full",
      "status": 409,
      "type": "conflict_error",
      "message": "The sending platform has no room for another workspace on the account it is reached through, so this workspace cannot be connected yet. It is asked again no sooner than a minute later. On a server of one's own, leaving PLATFORM_TENANCY empty sends through the key's own workspace instead."
    },
    {
      "code": "platform_unreachable",
      "status": 503,
      "type": "api_error",
      "message": "The sending platform did not answer. Nothing was sent, so it is safe to try again."
    },
    {
      "code": "send_refused",
      "status": 422,
      "type": "validation_error",
      "message": "The sending platform refused this message."
    },
    {
      "code": "domain_not_verified",
      "status": 422,
      "type": "validation_error",
      "message": "Verify the domain of the from address before sending from it."
    },
    {
      "code": "domain_refused",
      "status": 409,
      "type": "conflict_error",
      "message": "The sending platform refused this domain."
    },
    {
      "code": "contact_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "That address is already a contact here. Add that contact to an audience instead."
    },
    {
      "code": "contact_limit",
      "status": 403,
      "type": "permission_error",
      "message": "This workspace has every contact its plan allows. Remove some, or move to a larger plan."
    },
    {
      "code": "email_limit",
      "status": 403,
      "type": "permission_error",
      "message": "This is more email than the plan of this workspace has left this month. The count starts again on the first of the month, and a larger plan has more room now."
    },
    {
      "code": "broadcast_empty",
      "status": 409,
      "type": "conflict_error",
      "message": "Nobody is subscribed to the audience of this broadcast, so there is no one to send it to."
    },
    {
      "code": "unsubscribe_invalid",
      "status": 404,
      "type": "not_found_error",
      "message": "This unsubscribe link is not valid any more."
    },
    {
      "code": "billing_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Payments are not connected yet, so plans cannot be changed here."
    },
    {
      "code": "plan_unsold",
      "status": 422,
      "type": "validation_error",
      "message": "That plan cannot be bought here."
    },
    {
      "code": "billing_unreachable",
      "status": 503,
      "type": "api_error",
      "message": "The payment service did not answer. Nothing was charged, so it is safe to try again."
    },
    {
      "code": "ask_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Ask is not connected to a model yet, so nothing was looked up or changed."
    },
    {
      "code": "ask_unreachable",
      "status": 503,
      "type": "api_error",
      "message": "The assistant did not answer. Nothing was changed, so it is safe to ask again."
    },
    {
      "code": "ask_busy",
      "status": 429,
      "type": "rate_limit_error",
      "message": "This workspace has asked a lot in the last hour. Try again in a little while."
    },
    {
      "code": "ask_change_unknown",
      "status": 422,
      "type": "validation_error",
      "message": "That is not a change the assistant can carry out."
    },
    {
      "code": "ask_file_unreadable",
      "status": 422,
      "type": "validation_error",
      "message": "The assistant reads text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML and .eml), PDFs with text, Excel spreadsheets (.xlsx) and PNG, JPEG, WebP and GIF images, and nothing else."
    },
    {
      "code": "ask_file_large",
      "status": 422,
      "type": "validation_error",
      "message": "A text file can be 1 MB at most, an image 3 MB, and a PDF or a spreadsheet 3 MB."
    },
    {
      "code": "ask_files_large",
      "status": 422,
      "type": "validation_error",
      "message": "The files of one question can be 6 MB together at most."
    },
    {
      "code": "ask_image_unseen",
      "status": 409,
      "type": "conflict_error",
      "message": "The model the assistant uses does not take images, so the question was not sent."
    },
    {
      "code": "email_no_subject",
      "status": 422,
      "type": "validation_error",
      "message": "An email needs a subject, its own or the one of its template."
    },
    {
      "code": "email_no_sender",
      "status": 422,
      "type": "validation_error",
      "message": "An email needs a sender in `from`, its own or the one of its template."
    },
    {
      "code": "email_recipients_many",
      "status": 422,
      "type": "validation_error",
      "message": "An email goes to at most 50 addresses, counting to, cc and bcc together."
    },
    {
      "code": "email_not_scheduled",
      "status": 409,
      "type": "conflict_error",
      "message": "Only an email that is still scheduled can be cancelled or moved."
    },
    {
      "code": "email_schedule_past",
      "status": 422,
      "type": "validation_error",
      "message": "The time to send at has to be in the future."
    },
    {
      "code": "email_schedule_far",
      "status": 422,
      "type": "validation_error",
      "message": "An email can be scheduled at most 30 days ahead."
    },
    {
      "code": "template_missing",
      "status": 422,
      "type": "validation_error",
      "message": "There is no published template with that id or alias."
    },
    {
      "code": "template_variable_missing",
      "status": 422,
      "type": "validation_error",
      "message": "The template needs a value for each of its variables. Missing:"
    },
    {
      "code": "template_designed",
      "status": 422,
      "type": "validation_error",
      "message": "This template is built from blocks, so its html and its text are made from its design. Send design to change it, or design: null to turn it into an HTML template."
    },
    {
      "code": "template_written",
      "status": 422,
      "type": "validation_error",
      "message": "This template is written as HTML, so it has no blocks to change. Send templates.update with a design to turn it into a template built from blocks."
    },
    {
      "code": "broadcast_designed",
      "status": 422,
      "type": "validation_error",
      "message": "This broadcast is built from blocks, so its html and its text are made from its design. Send design to change it, or design: null to turn it into a broadcast written as HTML."
    },
    {
      "code": "broadcast_written",
      "status": 422,
      "type": "validation_error",
      "message": "This broadcast is written as HTML, so it has no blocks to change. Send broadcasts.update with a design to turn it into a broadcast built from blocks."
    },
    {
      "code": "attachments_too_large",
      "status": 422,
      "type": "validation_error",
      "message": "The attachments of one email can be 10 MB together at most."
    },
    {
      "code": "idempotency_busy",
      "status": 409,
      "type": "conflict_error",
      "message": "A request with this idempotency key is still being handled. Try again in a moment."
    },
    {
      "code": "idempotency_mismatch",
      "status": 409,
      "type": "conflict_error",
      "message": "This idempotency key was already used with a different request."
    },
    {
      "code": "email_change_refused",
      "status": 409,
      "type": "conflict_error",
      "message": "The sending platform would not change this email."
    },
    {
      "code": "suppression_refused",
      "status": 422,
      "type": "validation_error",
      "message": "The sending platform would not change the suppression list."
    },
    {
      "code": "suppression_missing",
      "status": 404,
      "type": "not_found_error",
      "message": "That address is not on the suppression list."
    },
    {
      "code": "statistics_refused",
      "status": 503,
      "type": "api_error",
      "message": "The sending platform would not give its statistics."
    },
    {
      "code": "key_domain",
      "status": 403,
      "type": "permission_error",
      "message": "This API key may only send from the domain it was made for."
    },
    {
      "code": "key_domain_access",
      "status": 422,
      "type": "validation_error",
      "message": "Only a key with sending access can be limited to one domain."
    },
    {
      "code": "key_unknown",
      "status": 422,
      "type": "validation_error",
      "message": "Resend does not know this key. Copy it again from where your program keeps it."
    },
    {
      "code": "key_enrolled",
      "status": 409,
      "type": "conflict_error",
      "message": "This key is already enrolled."
    },
    {
      "code": "key_wider",
      "status": 422,
      "type": "validation_error",
      "message": "This key can only send email at Resend, so it cannot have full access here."
    },
    {
      "code": "key_test_access",
      "status": 422,
      "type": "validation_error",
      "message": "A test key only sends, so it cannot have full access. Leave `access` as `sending`."
    },
    {
      "code": "sandbox_mixed",
      "status": 422,
      "type": "validation_error",
      "message": "A test address cannot share an email with a real address. Send them as two emails, or use a test key."
    },
    {
      "code": "sandbox_address",
      "status": 422,
      "type": "validation_error",
      "message": "There is no test address with that name. The test addresses are:"
    },
    {
      "code": "sandbox_limit",
      "status": 403,
      "type": "permission_error",
      "message": "This workspace has sent every test email it may send this month. Test emails start again on the first of the month."
    },
    {
      "code": "source_unreachable",
      "status": 503,
      "type": "api_error",
      "message": "Resend did not answer. Nothing was changed, so it is safe to try again."
    },
    {
      "code": "chat_personal",
      "status": 403,
      "type": "permission_error",
      "message": "Chats belong to a signed-in person. An API key has none."
    },
    {
      "code": "automation_incomplete",
      "status": 422,
      "type": "validation_error",
      "message": "The automation cannot be published yet."
    },
    {
      "code": "automation_unpublished",
      "status": 409,
      "type": "conflict_error",
      "message": "Publish the automation before you start it."
    },
    {
      "code": "automation_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Nobody can enter an automation that is not active."
    },
    {
      "code": "backfill_unsupported",
      "status": 409,
      "type": "conflict_error",
      "message": "Only an automation that starts when a contact is added, changes, subscribes, unsubscribes or joins an audience has people who already qualify."
    },
    {
      "code": "automation_large",
      "status": 422,
      "type": "validation_error",
      "message": "The flow is too large. Keep long emails in templates."
    },
    {
      "code": "run_ended",
      "status": 409,
      "type": "conflict_error",
      "message": "That run has already ended."
    },
    {
      "code": "run_not_failed",
      "status": 409,
      "type": "conflict_error",
      "message": "Only a run that failed at one of its steps can be tried again."
    },
    {
      "code": "run_exists",
      "status": 409,
      "type": "conflict_error",
      "message": "This person is in the automation already, or may not enter it again."
    },
    {
      "code": "event_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace already has an event with that name."
    },
    {
      "code": "event_data",
      "status": 422,
      "type": "validation_error",
      "message": "The data does not fit the schema of the event."
    },
    {
      "code": "contact_missing",
      "status": 422,
      "type": "validation_error",
      "message": "There is no contact with that id in this workspace."
    },
    {
      "code": "person_missing",
      "status": 422,
      "type": "validation_error",
      "message": "Give the address of the person, or the id of a contact."
    },
    {
      "code": "import_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Imports are off: AUTH_SECRET is not set, so the key of the other account could not be kept sealed."
    },
    {
      "code": "import_running",
      "status": 409,
      "type": "conflict_error",
      "message": "An import is already running in this workspace. Wait for it, or cancel it."
    },
    {
      "code": "import_ended",
      "status": 409,
      "type": "conflict_error",
      "message": "This import has already ended."
    },
    {
      "code": "import_key_restricted",
      "status": 422,
      "type": "validation_error",
      "message": "This key can only send email at Resend, so it cannot read the account. Make a key with full access there and use that one."
    },
    {
      "code": "property_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace already has a contact property with that key."
    },
    {
      "code": "property_limit",
      "status": 403,
      "type": "permission_error",
      "message": "A workspace takes 100 contact properties at most. Delete one first."
    },
    {
      "code": "topic_missing",
      "status": 422,
      "type": "validation_error",
      "message": "There is no topic with that id."
    },
    {
      "code": "topic_limit",
      "status": 403,
      "type": "permission_error",
      "message": "A workspace takes 100 topics at most. Delete one first."
    },
    {
      "code": "topic_in_use",
      "status": 409,
      "type": "conflict_error",
      "message": "A broadcast that has not been sent yet, an email that waits for its time, or an automation uses this topic. Take the topic off the broadcast or the automation, or delete it, and cancel the email or wait until it is sent."
    },
    {
      "code": "topic_opted_out",
      "status": 409,
      "type": "conflict_error",
      "message": "Nobody this email was for gets the topic it was sent on, so it was not sent. It is kept as failed."
    },
    {
      "code": "images_off",
      "status": 409,
      "type": "conflict_error",
      "message": "Storage for images is not connected yet, so the image was not kept."
    },
    {
      "code": "image_url",
      "status": 422,
      "type": "validation_error",
      "message": "The url has to be the public https address of an image, such as https://example.com/logo.png."
    },
    {
      "code": "image_large",
      "status": 422,
      "type": "validation_error",
      "message": "The content is larger than 5 MB, which is the most an image can be."
    },
    {
      "code": "image_kind",
      "status": 422,
      "type": "validation_error",
      "message": "The content has to be a PNG, JPEG, GIF or WebP image, or a WOFF2, WOFF, TrueType or OpenType font. Its kind is read from the file itself, not from its name."
    },
    {
      "code": "image_svg",
      "status": 422,
      "type": "validation_error",
      "message": "The content is an SVG image, which is not taken. Send a PNG, JPEG, GIF or WebP image."
    },
    {
      "code": "storage_full",
      "status": 403,
      "type": "permission_error",
      "message": "The storage of this workspace is full, so the file was not kept. Delete images or received files, or move to a larger plan."
    },
    {
      "code": "support_off",
      "status": 409,
      "type": "conflict_error",
      "message": "The contact form is not connected on this server yet, so the message was not sent."
    },
    {
      "code": "support_refused",
      "status": 403,
      "type": "permission_error",
      "message": "The message did not pass the check that keeps programs out of the contact form, so it was not sent."
    },
    {
      "code": "support_busy",
      "status": 429,
      "type": "rate_limit_error",
      "message": "Too many messages came from here in the last hour. Try again in a little while."
    },
    {
      "code": "support_undelivered",
      "status": 503,
      "type": "api_error",
      "message": "The mail service did not take the message. Nothing was sent, so it is safe to try again."
    },
    {
      "code": "account_confirm",
      "status": 409,
      "type": "conflict_error",
      "message": "Send the address you sign in with as confirm, exactly as it is written, to delete the account."
    },
    {
      "code": "account_shared",
      "status": 409,
      "type": "conflict_error",
      "message": "You own a workspace other people work in. Remove them from it, or close it, before you delete the account."
    },
    {
      "code": "account_paid",
      "status": 409,
      "type": "conflict_error",
      "message": "You own a workspace on a paid plan. Cancel the plan on its billing page before you delete the account."
    },
    {
      "code": "account_server",
      "status": 409,
      "type": "conflict_error",
      "message": "The owner of this server cannot delete their account. Make someone else its owner first."
    },
    {
      "code": "account_mail_off",
      "status": 503,
      "type": "api_error",
      "message": "No mail service is connected, so a new address cannot be proved yet."
    },
    {
      "code": "two_factor_code",
      "status": 403,
      "type": "permission_error",
      "message": "Send twoFactorCode: a code from your authenticator app or a backup code. Two-factor authentication is on for this account."
    },
    {
      "code": "email_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "Another account signs in with that address."
    },
    {
      "code": "email_same",
      "status": 409,
      "type": "conflict_error",
      "message": "That is already the address this account signs in with."
    },
    {
      "code": "email_code",
      "status": 422,
      "type": "validation_error",
      "message": "The code is wrong, or it ran out. Ask for a new one."
    },
    {
      "code": "email_codes",
      "status": 429,
      "type": "rate_limit_error",
      "message": "Too many codes were asked for or tried. Wait a while, then try again."
    },
    {
      "code": "email_undelivered",
      "status": 503,
      "type": "api_error",
      "message": "The mail service did not take the code. The address did not change. Try again in a moment."
    },
    {
      "code": "sign_in_stale",
      "status": 403,
      "type": "permission_error",
      "message": "Sign in again first. Without two-factor authentication, the sign-in address changes only within 15 minutes of signing in."
    },
    {
      "code": "invitation_gone",
      "status": 404,
      "type": "not_found_error",
      "message": "No invitation with that id waits for you. It was withdrawn, it ran out, or it was sent to another address."
    },
    {
      "code": "invitation_full",
      "status": 409,
      "type": "conflict_error",
      "message": "Every seat of that workspace is taken. Ask whoever invited you to make room, then join."
    },
    {
      "code": "access_too_short",
      "status": 403,
      "type": "permission_error",
      "message": "This access lasts one hour, and what a member may do lasts longer. Invite people and change their roles in the dashboard, or with an API key made there."
    },
    {
      "code": "dns_off",
      "status": 409,
      "type": "conflict_error",
      "message": "DNS connections are not available here, so nothing was changed. Publish the records at your DNS provider yourself."
    },
    {
      "code": "dns_no_zone",
      "status": 409,
      "type": "conflict_error",
      "message": "No DNS connection can write the zone of this domain, so nothing was written. Connect the DNS provider that holds it, or publish the records yourself."
    },
    {
      "code": "dns_zone_choice",
      "status": 422,
      "type": "validation_error",
      "message": "More than one DNS connection can write the zone of this domain. Name the one to use in `connectionId`."
    },
    {
      "code": "dns_refused",
      "status": 409,
      "type": "conflict_error",
      "message": "The DNS provider or the sending platform refused, so nothing was changed."
    },
    {
      "code": "dns_connect_unavailable",
      "status": 409,
      "type": "conflict_error",
      "message": "Connecting a DNS provider is not available on this server. Add the records at your DNS provider yourself."
    }
  ],
  "events": [
    {
      "type": "email.sent",
      "description": "The email left for the receiving mail server.",
      "payload": "{\n  \"id\": \"evt_09\",\n  \"type\": \"email.sent\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_11\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delivered",
      "description": "The receiving mail server took the email. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_10\",\n  \"type\": \"email.delivered\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_12\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"250 2.0.0 OK\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delayed",
      "description": "The receiving mail server asked to try again later. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_11\",\n  \"type\": \"email.delayed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_13\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"451 4.7.1 Try again later.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.bounced",
      "description": "The receiving mail server refused the email for good. `detail` is its reason.",
      "payload": "{\n  \"id\": \"evt_12\",\n  \"type\": \"email.bounced\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_14\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"550 5.1.1 The email account does not exist.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.opened",
      "description": "The recipient opened the email. Sent when open tracking is on for the domain.",
      "payload": "{\n  \"id\": \"evt_13\",\n  \"type\": \"email.opened\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_15\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.clicked",
      "description": "The recipient followed a link. `detail` is the link. Sent when click tracking is on for the domain.",
      "payload": "{\n  \"id\": \"evt_14\",\n  \"type\": \"email.clicked\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_16\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"https://example.com/receipts/november\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.complained",
      "description": "The recipient marked the email as spam.",
      "payload": "{\n  \"id\": \"evt_15\",\n  \"type\": \"email.complained\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_17\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.failed",
      "description": "The email could not be sent at all. `detail` says why.",
      "payload": "{\n  \"id\": \"evt_16\",\n  \"type\": \"email.failed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_18\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"The message was refused before it left.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.received",
      "description": "An email arrived on one of your domains. `data.id` is the id of the received email, and `data.attachments` lists its files by id, name, type and size, with the content id and the disposition of each when its HTML shows one in place.",
      "payload": "{\n  \"id\": \"evt_17\",\n  \"type\": \"email.received\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"id\": \"in_02\",\n    \"from\": \"grace@customer.example\",\n    \"to\": \"support@mail.example.com\",\n    \"subject\": \"A question about my invoice\",\n    \"attachments\": [\n      {\n        \"id\": \"att_02_0\",\n        \"filename\": \"invoice-october.pdf\",\n        \"mimeType\": \"application/pdf\",\n        \"size\": 41213,\n        \"contentId\": null,\n        \"disposition\": null\n      }\n    ]\n  }\n}"
    },
    {
      "type": "email.scheduled",
      "description": "An email was scheduled, or moved to a new time. `detail` is the time it is due.",
      "payload": "{\n  \"id\": \"evt_07\",\n  \"type\": \"email.scheduled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"2026-12-04T09:00:00.000Z\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.canceled",
      "description": "A scheduled email was canceled before it was sent.",
      "payload": "{\n  \"id\": \"evt_08\",\n  \"type\": \"email.canceled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"Cancelled before it was sent.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "automation.entered",
      "description": "A person entered an automation. `data.runId` is the id of their run.",
      "payload": "{\n  \"id\": \"evt_run_04_entered\",\n  \"type\": \"automation.entered\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"automationId\": \"auto_01\",\n    \"automation\": \"Tell the CRM\",\n    \"runId\": \"run_04\",\n    \"email\": \"ada@example.com\",\n    \"contactId\": \"con_486cf92a1e02a43d335e2ff1\",\n    \"source\": \"manual\",\n    \"status\": \"running\",\n    \"reason\": null\n  }\n}"
    },
    {
      "type": "automation.finished",
      "description": "A run ended. `data.status` says how, and `data.reason` why when it ended early.",
      "payload": "{\n  \"id\": \"evt_run_04_finished\",\n  \"type\": \"automation.finished\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"automationId\": \"auto_01\",\n    \"automation\": \"Tell the CRM\",\n    \"runId\": \"run_04\",\n    \"email\": \"ada@example.com\",\n    \"contactId\": \"con_486cf92a1e02a43d335e2ff1\",\n    \"source\": \"manual\",\n    \"status\": \"completed\",\n    \"reason\": null\n  }\n}"
    },
    {
      "type": "automation.step",
      "description": "A webhook step of an automation ran. Only the endpoint the step names is told, whether or not it asked for this event. `data.step` names the step and `data.data` is what started the run.",
      "payload": "{\n  \"id\": \"evt_run_04_tell_crm\",\n  \"type\": \"automation.step\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"automationId\": \"auto_01\",\n    \"automation\": \"Tell the CRM\",\n    \"runId\": \"run_04\",\n    \"stepId\": \"tell_crm\",\n    \"step\": \"Tell the CRM\",\n    \"email\": \"ada@example.com\",\n    \"contactId\": \"con_486cf92a1e02a43d335e2ff1\",\n    \"source\": \"manual\",\n    \"data\": {\n      \"plan\": \"pro\"\n    }\n  }\n}"
    },
    {
      "type": "contact.created",
      "description": "A contact was added to the workspace. `data` is the contact as `contacts.get` answers it.",
      "payload": "{\n  \"id\": \"evt_20\",\n  \"type\": \"contact.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {},\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "contact.updated",
      "description": "A contact changed: its names, its status, its properties or the audiences it is in. `data` is the contact as it is now.",
      "payload": "{\n  \"id\": \"evt_21\",\n  \"type\": \"contact.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"Johnson\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {},\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "contact.deleted",
      "description": "A contact was deleted. `data` is the contact as it last was.",
      "payload": "{\n  \"id\": \"evt_23\",\n  \"type\": \"contact.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"Johnson\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {\n      \"top_02\": \"opt_out\"\n    },\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.002Z\"\n  }\n}"
    },
    {
      "type": "contact.topics.updated",
      "description": "What a contact chose for one or more topics changed. `data.topics` holds only those topics, each with its new `subscription`.",
      "payload": "{\n  \"id\": \"evt_22\",\n  \"type\": \"contact.topics.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"topics\": [\n      {\n        \"id\": \"top_02\",\n        \"subscription\": \"opt_out\"\n      }\n    ]\n  }\n}"
    },
    {
      "type": "topic.created",
      "description": "A topic was made. `data` is the topic.",
      "payload": "{\n  \"id\": \"evt_18\",\n  \"type\": \"topic.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, once a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "topic.updated",
      "description": "A topic was renamed or changed. `data` is the topic as it is now.",
      "payload": "{\n  \"id\": \"evt_19\",\n  \"type\": \"topic.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, twice a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "topic.deleted",
      "description": "A topic was deleted. `data` is the topic as it last was.",
      "payload": "{\n  \"id\": \"evt_24\",\n  \"type\": \"topic.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, twice a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "domain.created",
      "description": "A domain was added. `data` is the domain as `domains.get` answers it, with the records to publish.",
      "payload": "{\n  \"id\": \"evt_25\",\n  \"type\": \"domain.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": false,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "domain.updated",
      "description": "The status, the records or the tracking of a domain changed. `data` is the domain as it is now.",
      "payload": "{\n  \"id\": \"evt_26\",\n  \"type\": \"domain.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": true,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "domain.deleted",
      "description": "A domain was removed. `data` is the domain as it last was.",
      "payload": "{\n  \"id\": \"evt_27\",\n  \"type\": \"domain.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": true,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "suppression.added",
      "description": "An address was put on the suppression list, by hand or after a bounce or a complaint. `data` is the entry as `suppressions.list` answers it.",
      "payload": "{\n  \"id\": \"evt_29\",\n  \"type\": \"suppression.added\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"suppression\",\n    \"id\": \"sup_18\",\n    \"email\": \"grace@example.com\",\n    \"reason\": \"manual\",\n    \"detail\": null,\n    \"removable\": true,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "suppression.removed",
      "description": "An address was taken off the suppression list. `data` is the entry as it was.",
      "payload": "{\n  \"id\": \"evt_30\",\n  \"type\": \"suppression.removed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"suppression\",\n    \"id\": \"sup_18\",\n    \"email\": \"grace@example.com\",\n    \"reason\": \"manual\",\n    \"detail\": null,\n    \"removable\": true,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    }
  ],
  "delivery": {
    "headers": {
      "content-type": "application/json",
      "user-agent": "OpenSend-Webhooks/1",
      "opensend-signature": "t=1795771800,v1=5bc6d3d5e8ae4a41c0cbcf38da9261b8e84b68a6278acda36a92286cad0bf9a6",
      "opensend-event": "email.delivered",
      "opensend-delivery": "evt_10:wh_01"
    },
    "body": "{\"id\":\"evt_10\",\"type\":\"email.delivered\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"data\":{\"emailId\":\"em_12\",\"from\":\"Acme <hello@mail.example.com>\",\"to\":[\"ada@example.com\"],\"subject\":\"Your receipt for November\",\"tags\":{\"category\":\"receipt\"},\"detail\":\"250 2.0.0 OK\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"templateId\":null,\"broadcastId\":null,\"mode\":\"live\"}}",
    "secret": "whsec_8ff347392e2ac0eacc623a9b6a99b44c"
  },
  "sdk": {
    "package": "@open-send/sdk",
    "version": "1.7.0",
    "node": "20.3.0",
    "keyEnv": "OPENSEND_API_KEY",
    "urlEnv": "OPENSEND_API_URL",
    "timeoutSeconds": 30,
    "toleranceSeconds": 300,
    "signatureHeader": "opensend-signature",
    "codes": [
      {
        "code": "missing_api_key",
        "message": "No key was given to the client, and none is in the environment."
      },
      {
        "code": "missing_parameter",
        "message": "A value the request needs, such as an id, was not given."
      },
      {
        "code": "network_error",
        "message": "The API could not be reached."
      },
      {
        "code": "timeout",
        "message": "The API did not answer in time."
      },
      {
        "code": "unexpected_response",
        "message": "The API answered with something that is not JSON."
      },
      {
        "code": "invalid_signature",
        "message": "The signature of a webhook is missing, too old or wrong."
      },
      {
        "code": "aborted",
        "message": "The call was given up through its signal before the API answered."
      },
      {
        "code": "invalid_option",
        "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a whole number of milliseconds, or a `maxRetries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`."
      },
      {
        "code": "browser_refused",
        "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
      }
    ]
  },
  "languages": {
    "python": {
      "package": "opensend-sdk",
      "module": "opensend",
      "version": "1.3.0",
      "floor": "3.11",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `each()` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "ruby": {
      "package": "opensend-sdk",
      "module": "OpenSend",
      "version": "1.2.0",
      "floor": "3.3",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "go": {
      "package": "github.com/opensendhq/opensend-go",
      "module": "opensend",
      "version": "1.3.0",
      "floor": "1.26",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The context of the call was canceled, or reached its deadline, before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not above 0, or a `WithMaxRetries` outside 0 to 10. `Each` says the same when it is given a list input with `Before`."
        },
        {
          "code": "browser_refused",
          "message": "The client was made in a web page, where anyone could read its key. It runs on a server only."
        }
      ]
    },
    "php": {
      "package": "opensend/sdk",
      "module": "OpenSend",
      "version": "1.2.0",
      "floor": "8.2",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `maxRetries` outside 0 to 10. `Client::each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "java": {
      "package": "sh.opensend:opensend",
      "module": "sh.opensend",
      "version": "1.2.0",
      "floor": "17",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The thread was interrupted before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a duration above 0, or a `maxRetries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "dotnet": {
      "package": "OpenSend",
      "module": "OpenSend",
      "version": "1.2.0",
      "floor": "8",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "aborted",
          "message": "The cancellation token was cancelled before the API answered or while the client waited to try again."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client is wrong: an address that is not https, a timeout that is not a time span above 0, or a `MaxRetries` outside 0 to 10. `OpenSendClient.EachAsync` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    },
    "rust": {
      "package": "opensend",
      "module": "opensend",
      "version": "1.2.0",
      "floor": "1.88",
      "keyEnv": "OPENSEND_API_KEY",
      "urlEnv": "OPENSEND_API_URL",
      "timeoutSeconds": 30,
      "toleranceSeconds": 300,
      "signatureHeader": "opensend-signature",
      "codes": [
        {
          "code": "missing_api_key",
          "message": "No key was given to the client, and none is in the environment."
        },
        {
          "code": "missing_parameter",
          "message": "A value the request needs, such as an id, was not given."
        },
        {
          "code": "network_error",
          "message": "The API could not be reached."
        },
        {
          "code": "timeout",
          "message": "The API did not answer in time."
        },
        {
          "code": "unexpected_response",
          "message": "The API answered with something that is not JSON."
        },
        {
          "code": "invalid_signature",
          "message": "The signature of a webhook is missing, too old or wrong."
        },
        {
          "code": "invalid_option",
          "message": "A setting of the client or a value of a call is wrong: an address that is not https, a timeout that is not above 0, a `max_retries` above 10, or an input that is not a JSON object. `each` says the same when it is given something that is not a list call of the client, or a list input with `before`."
        }
      ]
    }
  },
  "laravel": {
    "package": "opensend/laravel",
    "module": "OpenSend\\Laravel",
    "version": "1.3.0",
    "floor": "8.2",
    "frameworks": [
      "12",
      "13"
    ],
    "mailer": "opensend",
    "configTag": "opensend-config",
    "keyEnv": "OPENSEND_API_KEY",
    "urlEnv": "OPENSEND_API_URL",
    "secretEnv": "OPENSEND_WEBHOOK_SECRET",
    "webhookPath": "opensend/webhook",
    "timeoutSeconds": 30,
    "toleranceSeconds": 300,
    "signatureHeader": "opensend-signature"
  },
  "cli": {
    "bin": "opensend",
    "package": "@open-send/cli",
    "version": "1.5.0",
    "usage": "The OpenSend command line: every tool of the API as a command.\n\nUsage: opensend <command> [flags]\n\nSign in:\n  login                     Sign in from the browser, and save the key as a profile\n  logout                    Remove a profile\n  whoami                    Show the workspace the key belongs to\n  profile list|use          List the profiles, or choose the one to use\n\nThe API:\n  <group> <action>          Call one method, for example opensend emails send\n  commands                  List every command\n  api <verb> <path>         Send a request of your own\n  ask \"<question>\"          Ask the assistant, and confirm a change it proposes\n\nAgents and the shell:\n  mcp serve|tools|config    Serve the tools to an agent, list them, or print a setup\n  completion bash|zsh|fish  Print the completion script of a shell\n\nGroups:\n  account, api-keys, audiences, automations, billing, broadcasts,\n  contact-properties, contacts, domains, emails, events, images, imports,\n  inbound, logs, members, methods, metrics, runs, server, suppressions,\n  templates, topics, webhooks, workspace\n\nFlags:\n  --json                    Print JSON. It is the default when the output is not a terminal\n  --input <json>            The whole input as JSON, as @file, or - for standard input\n  --profile <name>          Use this profile instead of the active one\n  --yes, -y                 Do not ask before removing something\n  --dry-run                 Print the request instead of sending it\n  --all                     Read every page of a list\n  --max <number>            Stop --all after this many items\n  --no-input                Never ask a question\n  --help, -h                Show help, as JSON with --json\n  --version                 Print the version\n\nRun opensend <group> to see its actions.\nOPENSEND_API_KEY, with OPENSEND_API_URL, wins over the active profile.",
    "configHomeEnv": "XDG_CONFIG_HOME",
    "configFolder": ".config",
    "configName": "config.json",
    "defaultProfile": "default",
    "mcpServe": "opensend mcp serve",
    "kinds": [
      {
        "kind": "text",
        "hint": "<text>"
      },
      {
        "kind": "number",
        "hint": "<number>"
      },
      {
        "kind": "flag",
        "hint": ""
      },
      {
        "kind": "list",
        "hint": "<a,b>"
      },
      {
        "kind": "json",
        "hint": "<json>"
      }
    ],
    "flags": [
      {
        "flag": "--json",
        "meaning": "Print JSON. It is the default when the output is not a terminal"
      },
      {
        "flag": "--input <json>",
        "meaning": "The whole input as JSON, as @file, or - for standard input"
      },
      {
        "flag": "--profile <name>",
        "meaning": "Use this profile instead of the active one"
      },
      {
        "flag": "--yes, -y",
        "meaning": "Do not ask before removing something"
      },
      {
        "flag": "--dry-run",
        "meaning": "Print the request instead of sending it"
      },
      {
        "flag": "--all",
        "meaning": "Read every page of a list"
      },
      {
        "flag": "--max <number>",
        "meaning": "Stop --all after this many items"
      },
      {
        "flag": "--no-input",
        "meaning": "Never ask a question"
      },
      {
        "flag": "--help, -h",
        "meaning": "Show help, as JSON with --json"
      },
      {
        "flag": "--version",
        "meaning": "Print the version"
      }
    ],
    "exits": [
      {
        "code": 0,
        "error": null,
        "meaning": "It worked."
      },
      {
        "code": 1,
        "error": "failed",
        "meaning": "The API refused the request, or something else failed."
      },
      {
        "code": 2,
        "error": "usage",
        "meaning": "A command, a flag or a value is wrong. Nothing was sent."
      },
      {
        "code": 3,
        "error": "signed_out",
        "meaning": "No key was found, or the API answered 401 or 403: it did not take the key, or the key may not do this, which is also how a limit of the plan is refused. The JSON error says which."
      },
      {
        "code": 4,
        "error": "not_found",
        "meaning": "What the command names does not exist."
      },
      {
        "code": 5,
        "error": "rate_limited",
        "meaning": "Too many requests. Wait a moment, then try again."
      },
      {
        "code": 6,
        "error": "unreachable",
        "meaning": "The API could not be reached, or failed on its side."
      },
      {
        "code": 7,
        "error": "unconfirmed",
        "meaning": "A removal was not confirmed, so nothing was removed."
      },
      {
        "code": 130,
        "error": null,
        "meaning": "Stopped with Ctrl+C."
      }
    ],
    "clients": [
      {
        "id": "claude-code",
        "typed": "claude-code",
        "name": "Claude Code",
        "how": "Run this in a terminal:",
        "config": "claude mcp add --scope user opensend -- opensend mcp serve"
      },
      {
        "id": "claude-desktop",
        "typed": "claude-desktop",
        "name": "Claude Desktop",
        "how": "Add this to claude_desktop_config.json, which Settings, Developer, Edit Config opens:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "cursor",
        "typed": "grok-build",
        "name": "Grok Build",
        "how": "Add this to ~/.cursor/mcp.json, or to .cursor/mcp.json in a project. Grok Build, which Cursor became, reads those files:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "vscode",
        "typed": "vscode",
        "name": "VS Code",
        "how": "Add this to .mcp.json at the root of a project, or to ~/.copilot/mcp-config.json for every project:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"type\": \"stdio\",\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      },
      {
        "id": "codex",
        "typed": "codex",
        "name": "Codex",
        "how": "Add this to ~/.codex/config.toml:",
        "config": "[mcp_servers.opensend]\ncommand = \"opensend\"\nargs = [\"mcp\", \"serve\"]"
      },
      {
        "id": "gemini",
        "typed": "gemini",
        "name": "Gemini CLI",
        "how": "Add this to ~/.gemini/settings.json:",
        "config": "{\n  \"mcpServers\": {\n    \"opensend\": {\n      \"command\": \"opensend\",\n      \"args\": [\n        \"mcp\",\n        \"serve\"\n      ]\n    }\n  }\n}"
      }
    ]
  },
  "snippets": {
    "sdkSetup": "import { OpenSend } from '@open-send/sdk'\n\nexport const opensend = new OpenSend()",
    "sdkOptions": "import { OpenSend } from '@open-send/sdk'\n\nexport const opensend = new OpenSend(process.env.OPENSEND_API_KEY, {\n  baseUrl: 'http://localhost:2222',\n  timeoutMs: 10_000,\n})",
    "firstEmail": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst email = await opensend.emails.send({\n  from: 'Acme <hello@mail.example.com>',\n  to: 'ada@example.com',\n  subject: 'Your receipt for November',\n  html: '<p>Thanks for your order.</p>',\n})\n\nconsole.log(email.id, email.status)",
    "sdkCalls": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst list = await opensend.emails.list({ status: 'bounced', limit: 20 })\n\nconst email = await opensend.emails.get('em_02')\n\nconst moved = await opensend.emails.update('em_09', { scheduledAt: '2026-12-05T09:00:00Z' })\n\nconst stopper = new AbortController()\nconst sent = await opensend.emails.send(\n  {\n    from: 'Acme <hello@mail.example.com>',\n    to: 'ada@example.com',\n    subject: 'Your receipt for November',\n    text: 'Thanks for your order.',\n  },\n  { idempotencyKey: 'receipt-2026-11-ada', signal: stopper.signal },\n)\n\nconsole.log(list.total, email.status, moved.scheduledAt, sent.id)",
    "sdkErrors": "import { OpenSend, OpenSendError } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\ntry {\n  await opensend.domains.create({ name: 'mail.example.com' })\n} catch (error) {\n  if (!(error instanceof OpenSendError)) throw error\n  if (error.code === 'domain_taken') {\n    console.log(error.message, error.status, error.requestId)\n  }\n}",
    "sdkIdempotent": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst receipt = {\n  from: 'Acme <hello@mail.example.com>',\n  to: 'ada@example.com',\n  subject: 'Your receipt for November',\n  html: '<p>Thanks for your order.</p>',\n}\n\nconst first = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })\nconst again = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })\n\nconsole.log(first.id === again.id)",
    "webhookHandler": "import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/sdk'\n\nexport default {\n  async fetch(request: Request): Promise<Response> {\n    const payload = await request.text()\n    try {\n      const event = await verifyWebhook({\n        payload,\n        signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),\n        secret: process.env.WEBHOOK_SECRET ?? '',\n      })\n      if (event.type === 'email.bounced') {\n        console.log(event.data.emailId, event.data.detail)\n      }\n      return new Response('ok')\n    } catch (error) {\n      if (error instanceof OpenSendError) return new Response(error.message, { status: 400 })\n      throw error\n    }\n  },\n}",
    "eventFromPayment": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nexport async function paymentFailed(noticeId: string, email: string, payUrl: string) {\n  const receipt = await opensend.events.send(\n    { name: 'payment.failed', email, data: { pay_url: payUrl } },\n    { idempotencyKey: noticeId },\n  )\n  console.log(receipt.started)\n}",
    "branchByPlan": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nexport async function welcomeByPlan(from: string) {\n  const flow = await opensend.automations.create({\n    name: 'Welcome by plan',\n    trigger: { kind: 'event', event: 'plan.chosen' },\n    steps: [\n      {\n        id: 'plan',\n        kind: 'branch',\n        branches: [\n          {\n            name: 'Pro',\n            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'pro' }],\n            to: 'pro',\n          },\n          {\n            name: 'Team',\n            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'team' }],\n            to: 'team',\n          },\n        ],\n        no: 'free',\n      },\n      { id: 'pro', kind: 'send_email', from, subject: 'Welcome to Pro', text: 'Pro is on.', next: null },\n      { id: 'team', kind: 'send_email', from, subject: 'Welcome to Team', text: 'Your team has its space.', next: null },\n      { id: 'free', kind: 'send_email', from, subject: 'Welcome', text: 'You are on the free plan.', next: null },\n    ],\n  })\n  await opensend.automations.publish(flow.id)\n  console.log(flow.steps.length)\n  return flow.id\n}",
    "sendAttachments": "{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": \"ada@example.com\",\n  \"subject\": \"Your invoice\",\n  \"html\": \"<p><img src=\\\"cid:logo\\\" alt=\\\"Acme\\\"></p><p>The invoice is attached.</p>\",\n  \"text\": \"The invoice is attached.\",\n  \"attachments\": [\n    { \"filename\": \"invoice.pdf\", \"path\": \"https://example.com/invoices/2026-11.pdf\" },\n    { \"filename\": \"note.txt\", \"content\": \"VGhhbmsgeW91Lg==\" },\n    {\n      \"filename\": \"logo.png\",\n      \"content\": \"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=\",\n      \"contentId\": \"logo\"\n    }\n  ]\n}",
    "sendTemplate": "{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": \"ada@example.com\",\n  \"template\": {\n    \"id\": \"monthly-receipt\",\n    \"variables\": { \"MONTH\": \"November\", \"PRICE\": \"$24.00\" }\n  }\n}",
    "sendReceipt": "import { OpenSend } from '@open-send/sdk'\n\ninterface Order {\n  id: string\n  email: string\n  month: string\n  total: string\n}\n\nconst opensend = new OpenSend()\n\nexport async function sendReceipt(order: Order) {\n  const email = await opensend.emails.send(\n    {\n      from: 'Acme <billing@mail.example.com>',\n      to: order.email,\n      template: {\n        id: 'monthly-receipt',\n        variables: {\n          MONTH: order.month,\n          PRICE: order.total,\n        },\n      },\n    },\n    { idempotencyKey: `receipt-${order.id}` },\n  )\n  console.log(email.id, email.status)\n}",
    "trialEnding": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nexport async function trialEnding(audienceId: string) {\n  const flow = await opensend.automations.create({\n    name: 'Trial ending',\n    trigger: {\n      kind: 'date',\n      audienceId,\n      property: 'trial_ends_at',\n      offsetDays: -3,\n      time: '09:00',\n    },\n    steps: [\n      {\n        id: 'notice',\n        kind: 'send_email',\n        from: 'Acme <hello@mail.example.com>',\n        subject: 'Your trial ends in three days',\n        text: 'Choose a plan to keep your workspace.',\n      },\n    ],\n    settings: { respectUnsubscribes: false },\n  })\n  await opensend.automations.publish(flow.id)\n  return flow.id\n}",
    "templateDesign": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst template = await opensend.templates.create({\n  name: 'Order shipped',\n  subject: 'Your order {{ORDER}} is on its way',\n  design: {\n    preview: 'Order {{ORDER}} has shipped',\n    style: { backgroundColor: '#f4f4f5', maxWidth: '600px', fontFamily: 'Arial, sans-serif' },\n    body: [\n      {\n        kind: 'Container',\n        style: { backgroundColor: '#ffffff', padding: '24px' },\n        children: [\n          { kind: 'Heading', as: 'h2', text: 'Thanks, {{NAME}}' },\n          { kind: 'Text', text: 'Your order {{ORDER}} left our warehouse today.' },\n          {\n            kind: 'Button',\n            href: '{{TRACKING_URL}}',\n            text: 'Follow your order',\n            style: { backgroundColor: '#111111', color: '#ffffff', padding: '12px 20px' },\n          },\n        ],\n      },\n    ],\n  },\n})\n\nconsole.log(template.variables, template.text)",
    "templateStarter": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst starters = await opensend.templates.starters({ category: 'commerce' })\n\nconst template = await opensend.templates.create({\n  name: 'Shipping notice',\n  starter: 'order-shipped',\n  style: 'modern',\n})\n\nconsole.log(starters.total, template.subject, template.defaults)",
    "broadcastStarter": "import { OpenSend } from '@open-send/sdk'\n\nconst opensend = new OpenSend()\n\nconst audience = await opensend.audiences.create({ name: 'Product news' })\n\nconst broadcast = await opensend.broadcasts.create({\n  name: 'August changelog',\n  audienceId: audience.id,\n  starter: 'product-announcement',\n  style: 'dark',\n})\n\nconsole.log(broadcast.subject, broadcast.status)",
    "cliCommands": "opensend emails list --status bounced --limit 20\nopensend domains update dom_02 --click-tracking\nopensend domains update dom_02 --click-tracking=false\nopensend webhooks create --url https://example.com/hooks/mail --events email.delivered,email.bounced\nopensend emails send --tags '{\"category\":\"receipt\"}' --input '{\"from\":\"Acme <hello@mail.example.com>\",\"to\":\"ada@example.com\",\"subject\":\"Hi\",\"text\":\"Hello\"}'\nopensend emails list --limit 1 --all --max 2\nopensend emails send --help",
    "cliRelease": "name: Release mail\n\non:\n  release:\n    types: [published]\n\njobs:\n  mail:\n    runs-on: ubuntu-latest\n    steps:\n      - run: >\n          npx --yes @open-send/cli emails send\n          --from 'Acme <releases@mail.example.com>'\n          --to team@example.com\n          --subject \"$TAG is out\"\n          --text \"What changed: $LINK\"\n          --idempotency-key \"release-$TAG\"\n          --no-input\n        env:\n          OPENSEND_API_KEY: ${{ secrets.OPENSEND_API_KEY }}\n          TAG: ${{ github.event.release.tag_name }}\n          LINK: ${{ github.event.release.html_url }}",
    "mcpCall": "curl -X POST \"https://mcp.opensend.sh\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"domains_list\",\"arguments\":{\"status\":\"pending\"}}}'",
    "mcpCheck": "curl -X POST \"https://mcp.opensend.sh\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"domains_create\",\"arguments\":{\"name\":\"updates.example.com\"},\"_meta\":{\"opensend/check\":true}}}'",
    "pythonSetup": "from opensend import OpenSend\n\nopensend = OpenSend()",
    "pythonOptions": "import os\n\nfrom opensend import OpenSend\n\nopensend = OpenSend(\n    os.environ[\"OPENSEND_API_KEY\"],\n    base_url=\"http://localhost:2222\",\n    timeout=10,\n)",
    "pythonFirstEmail": "from opensend import OpenSend\n\nopensend = OpenSend()\n\nemail = opensend.emails.send(\n    {\n        \"from\": \"Acme <hello@mail.example.com>\",\n        \"to\": \"ada@example.com\",\n        \"subject\": \"Your receipt for November\",\n        \"html\": \"<p>Thanks for your order.</p>\",\n    }\n)\n\nprint(email[\"id\"], email[\"status\"])",
    "pythonCalls": "from opensend import OpenSend\n\nopensend = OpenSend()\n\nbounced = opensend.emails.list({\"status\": \"bounced\", \"limit\": 20})\n\nemail = opensend.emails.get(\"em_02\")\n\nmoved = opensend.emails.update(\"em_09\", {\"scheduledAt\": \"2026-12-05T09:00:00Z\"})\n\nsent = opensend.emails.send(\n    {\n        \"from\": \"Acme <hello@mail.example.com>\",\n        \"to\": \"ada@example.com\",\n        \"subject\": \"Your receipt for November\",\n        \"text\": \"Thanks for your order.\",\n    },\n    idempotency_key=\"receipt-2026-11-ada\",\n)\n\nprint(bounced[\"total\"], email[\"status\"], moved[\"scheduledAt\"], sent[\"id\"])",
    "pythonErrors": "from opensend import OpenSend, OpenSendError\n\nopensend = OpenSend()\n\ntry:\n    opensend.domains.create({\"name\": \"mail.example.com\"})\nexcept OpenSendError as error:\n    if error.code != \"domain_taken\":\n        raise\n    print(error.message, error.status, error.request_id)",
    "pythonWebhook": "import os\nfrom collections.abc import Mapping\n\nfrom opensend import SIGNATURE_HEADER, OpenSendError, verify_webhook\n\n\ndef handle(body: bytes, headers: Mapping[str, str]) -> tuple[int, str]:\n    try:\n        event = verify_webhook(body, headers.get(SIGNATURE_HEADER), os.environ[\"WEBHOOK_SECRET\"])\n    except OpenSendError as error:\n        return 400, error.message\n    if event[\"type\"] == \"email.bounced\":\n        print(event[\"data\"][\"emailId\"], event[\"data\"][\"detail\"])\n    return 200, \"ok\"",
    "rubySetup": "require \"opensend\"\n\nopensend = OpenSend::Client.new",
    "rubyOptions": "require \"opensend\"\n\nopensend = OpenSend::Client.new(\n  ENV.fetch(\"OPENSEND_API_KEY\"),\n  base_url: \"http://localhost:2222\",\n  timeout: 10,\n)",
    "rubyFirstEmail": "require \"opensend\"\n\nopensend = OpenSend::Client.new\n\nemail = opensend.emails.send(\n  from: \"Acme <hello@mail.example.com>\",\n  to: \"ada@example.com\",\n  subject: \"Your receipt for November\",\n  html: \"<p>Thanks for your order.</p>\",\n)\n\nputs \"#{email[:id]} #{email[:status]}\"",
    "rubyCalls": "require \"opensend\"\n\nopensend = OpenSend::Client.new\n\nbounced = opensend.emails.list(status: \"bounced\", limit: 20)\n\nemail = opensend.emails.get(\"em_02\")\n\nmoved = opensend.emails.update(\"em_09\", scheduledAt: \"2026-12-05T09:00:00Z\")\n\nsent = opensend.emails.send(\n  from: \"Acme <hello@mail.example.com>\",\n  to: \"ada@example.com\",\n  subject: \"Your receipt for November\",\n  text: \"Thanks for your order.\",\n  idempotency_key: \"receipt-2026-11-ada\",\n)\n\nputs [bounced[:total], email[:status], moved[:scheduledAt], sent[:id]].join(\" \")",
    "rubyErrors": "require \"opensend\"\n\nopensend = OpenSend::Client.new\n\nbegin\n  opensend.domains.create(name: \"mail.example.com\")\nrescue OpenSend::Error => error\n  raise unless error.code == \"domain_taken\"\n\n  puts \"#{error.message} #{error.status} #{error.request_id}\"\nend",
    "rubyWebhook": "require \"opensend\"\n\ndef handle(body, headers)\n  event = OpenSend.verify_webhook(\n    payload: body,\n    signature: headers[OpenSend::SIGNATURE_HEADER],\n    secret: ENV.fetch(\"WEBHOOK_SECRET\"),\n  )\n  puts \"#{event[:data][:emailId]} #{event[:data][:detail]}\" if event[:type] == \"email.bounced\"\n  [200, \"ok\"]\nrescue OpenSend::Error => error\n  [400, error.message]\nend",
    "goSetup": "package main\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"log\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient()\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\taccount, err := client.Account.Get(context.Background())\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tfmt.Println(account.Kind)\n}",
    "goOptions": "package main\n\nimport (\n\t\"fmt\"\n\t\"log\"\n\t\"os\"\n\t\"time\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient(\n\t\topensend.WithAPIKey(os.Getenv(\"OPENSEND_API_KEY\")),\n\t\topensend.WithBaseURL(\"http://localhost:2222\"),\n\t\topensend.WithTimeout(10*time.Second),\n\t)\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tfmt.Println(client.BaseURL(), client.Timeout())\n}",
    "goFirstEmail": "package main\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"log\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient()\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\temail, err := client.Emails.Send(context.Background(), &opensend.EmailsSendInput{\n\t\tFrom:    opensend.String(\"Acme <hello@mail.example.com>\"),\n\t\tTo:      \"ada@example.com\",\n\t\tSubject: opensend.String(\"Your receipt for November\"),\n\t\tHTML:    opensend.String(\"<p>Thanks for your order.</p>\"),\n\t})\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tfmt.Println(email.ID, email.Status)\n}",
    "goCalls": "package main\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"log\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient()\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tctx := context.Background()\n\n\tbounced, err := client.Emails.List(ctx, &opensend.EmailsListInput{\n\t\tStatus: opensend.String(\"bounced\"),\n\t\tLimit:  opensend.Int(20),\n\t})\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\n\temail, err := client.Emails.Get(ctx, \"em_02\")\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\n\tmoved, err := client.Emails.Update(ctx, \"em_09\", &opensend.EmailsUpdateInput{\n\t\tScheduledAt: \"2026-12-05T09:00:00Z\",\n\t})\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\n\tsent, err := client.Emails.Send(ctx, &opensend.EmailsSendInput{\n\t\tFrom:           opensend.String(\"Acme <hello@mail.example.com>\"),\n\t\tTo:             \"ada@example.com\",\n\t\tSubject:        opensend.String(\"Your receipt for November\"),\n\t\tText:           opensend.String(\"Thanks for your order.\"),\n\t\tIdempotencyKey: opensend.String(\"receipt-2026-11-ada\"),\n\t})\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\n\tfmt.Println(bounced.Total, email.Status, *moved.ScheduledAt, sent.ID)\n}",
    "goErrors": "package main\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"log\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc main() {\n\tclient, err := opensend.NewClient()\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\t_, err = client.Domains.Create(context.Background(), &opensend.DomainsCreateInput{\n\t\tName: \"mail.example.com\",\n\t})\n\tvar failed *opensend.Error\n\tif errors.As(err, &failed) && failed.Code == \"domain_taken\" {\n\t\tfmt.Println(failed.Message, failed.Status, failed.RequestID)\n\t\treturn\n\t}\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n}",
    "goWebhook": "package main\n\nimport (\n\t\"fmt\"\n\t\"io\"\n\t\"net/http\"\n\t\"os\"\n\n\t\"github.com/opensendhq/opensend-go\"\n)\n\nfunc handle(w http.ResponseWriter, r *http.Request) {\n\tbody, err := io.ReadAll(r.Body)\n\tif err != nil {\n\t\thttp.Error(w, err.Error(), http.StatusBadRequest)\n\t\treturn\n\t}\n\tsignature := r.Header.Get(opensend.SignatureHeader)\n\tevent, err := opensend.VerifyWebhook(body, signature, os.Getenv(\"WEBHOOK_SECRET\"))\n\tif err != nil {\n\t\thttp.Error(w, err.Error(), http.StatusBadRequest)\n\t\treturn\n\t}\n\tif event.Type == \"email.bounced\" {\n\t\tfmt.Println(event.Data[\"emailId\"], event.Data[\"detail\"])\n\t}\n\tfmt.Fprint(w, \"ok\")\n}",
    "phpSetup": "<?php\n\nrequire 'vendor/autoload.php';\n\n$opensend = new OpenSend\\Client();",
    "phpOptions": "<?php\n\nrequire 'vendor/autoload.php';\n\n$opensend = new OpenSend\\Client(\n    getenv('OPENSEND_API_KEY'),\n    baseUrl: 'http://localhost:2222',\n    timeout: 10,\n);",
    "phpFirstEmail": "<?php\n\nrequire 'vendor/autoload.php';\n\n$opensend = new OpenSend\\Client();\n\n$email = $opensend->emails->send([\n    'from' => 'Acme <hello@mail.example.com>',\n    'to' => 'ada@example.com',\n    'subject' => 'Your receipt for November',\n    'html' => '<p>Thanks for your order.</p>',\n]);\n\necho \"{$email['id']} {$email['status']}\\n\";",
    "phpCalls": "<?php\n\nrequire 'vendor/autoload.php';\n\n$opensend = new OpenSend\\Client();\n\n$bounced = $opensend->emails->list(['status' => 'bounced', 'limit' => 20]);\n\n$email = $opensend->emails->get('em_02');\n\n$moved = $opensend->emails->update('em_09', ['scheduledAt' => '2026-12-05T09:00:00Z']);\n\n$sent = $opensend->emails->send(\n    [\n        'from' => 'Acme <hello@mail.example.com>',\n        'to' => 'ada@example.com',\n        'subject' => 'Your receipt for November',\n        'text' => 'Thanks for your order.',\n    ],\n    idempotencyKey: 'receipt-2026-11-ada',\n);\n\necho implode(' ', [$bounced['total'], $email['status'], $moved['scheduledAt'], $sent['id']]), \"\\n\";",
    "phpErrors": "<?php\n\nrequire 'vendor/autoload.php';\n\nuse OpenSend\\OpenSendException;\n\n$opensend = new OpenSend\\Client();\n\ntry {\n    $opensend->domains->create(['name' => 'mail.example.com']);\n} catch (OpenSendException $error) {\n    if ($error->getCode() !== 'domain_taken') {\n        throw $error;\n    }\n\n    echo \"{$error->getMessage()} {$error->status} {$error->requestId}\\n\";\n}",
    "phpWebhook": "<?php\n\nrequire 'vendor/autoload.php';\n\nuse OpenSend\\OpenSendException;\nuse OpenSend\\Webhook;\n\nfunction handle(string $body, array $headers): array\n{\n    try {\n        $event = Webhook::verify(\n            payload: $body,\n            signature: $headers[Webhook::SIGNATURE_HEADER] ?? null,\n            secret: getenv('WEBHOOK_SECRET'),\n        );\n    } catch (OpenSendException $error) {\n        return [400, $error->getMessage()];\n    }\n    if ($event['type'] === 'email.bounced') {\n        echo \"{$event['data']['emailId']} {$event['data']['detail']}\\n\";\n    }\n\n    return [200, 'ok'];\n}",
    "javaSetup": "import sh.opensend.OpenSend;\n\nOpenSend opensend = new OpenSend();",
    "javaOptions": "import java.time.Duration;\nimport sh.opensend.OpenSend;\n\nOpenSend opensend = OpenSend.builder()\n    .apiKey(System.getenv(\"OPENSEND_API_KEY\"))\n    .baseUrl(\"http://localhost:2222\")\n    .timeout(Duration.ofSeconds(10))\n    .build();",
    "javaFirstEmail": "import java.util.Map;\nimport sh.opensend.Body;\nimport sh.opensend.OpenSend;\n\nOpenSend opensend = new OpenSend();\n\nMap<String, Object> email = opensend.emails().send(Body.of(\n    \"from\", \"Acme <hello@mail.example.com>\",\n    \"to\", \"ada@example.com\",\n    \"subject\", \"Your receipt for November\",\n    \"html\", \"<p>Thanks for your order.</p>\"\n));\n\nSystem.out.println(email.get(\"id\") + \" \" + email.get(\"status\"));",
    "javaCalls": "import java.util.Map;\nimport sh.opensend.Body;\nimport sh.opensend.OpenSend;\n\nOpenSend opensend = new OpenSend();\n\nMap<String, Object> bounced = opensend.emails().list(Body.of(\"status\", \"bounced\", \"limit\", 20));\n\nMap<String, Object> email = opensend.emails().get(\"em_02\");\n\nMap<String, Object> moved = opensend.emails().update(\"em_09\", Body.of(\"scheduledAt\", \"2026-12-05T09:00:00Z\"));\n\nMap<String, Object> sent = opensend.emails().send(\n    Body.of(\n        \"from\", \"Acme <hello@mail.example.com>\",\n        \"to\", \"ada@example.com\",\n        \"subject\", \"Your receipt for November\",\n        \"text\", \"Thanks for your order.\"\n    ),\n    \"receipt-2026-11-ada\"\n);\n\nSystem.out.println(bounced.get(\"total\") + \" \" + email.get(\"status\") + \" \" + moved.get(\"scheduledAt\") + \" \" + sent.get(\"id\"));",
    "javaErrors": "import sh.opensend.Body;\nimport sh.opensend.OpenSend;\nimport sh.opensend.OpenSendException;\n\nOpenSend opensend = new OpenSend();\n\ntry {\n    opensend.domains().create(Body.of(\"name\", \"mail.example.com\"));\n} catch (OpenSendException error) {\n    if (!error.code().equals(\"domain_taken\")) {\n        throw error;\n    }\n\n    System.out.println(error.getMessage() + \" \" + error.status() + \" \" + error.requestId());\n}",
    "javaWebhook": "import java.util.Map;\nimport sh.opensend.OpenSendException;\nimport sh.opensend.Webhook;\n\nstatic String handle(String body, Map<String, String> headers) {\n    Map<String, Object> event;\n    try {\n        event = Webhook.verify(body, headers.get(Webhook.SIGNATURE_HEADER), System.getenv(\"WEBHOOK_SECRET\"));\n    } catch (OpenSendException error) {\n        return \"400 \" + error.getMessage();\n    }\n    if (event.get(\"type\").equals(\"email.bounced\")) {\n        Map<?, ?> data = (Map<?, ?>) event.get(\"data\");\n        System.out.println(data.get(\"emailId\") + \" \" + data.get(\"detail\"));\n    }\n\n    return \"200 ok\";\n}",
    "dotnetSetup": "using OpenSend;\n\nvar opensend = new OpenSendClient();",
    "dotnetOptions": "using OpenSend;\n\nvar opensend = new OpenSendClient(new OpenSendOptions\n{\n    ApiKey = Environment.GetEnvironmentVariable(\"OPENSEND_API_KEY\"),\n    BaseUrl = \"http://localhost:2222\",\n    Timeout = TimeSpan.FromSeconds(10),\n});",
    "dotnetFirstEmail": "using OpenSend;\n\nvar opensend = new OpenSendClient();\n\nvar email = await opensend.Emails.SendAsync(new Body\n{\n    [\"from\"] = \"Acme <hello@mail.example.com>\",\n    [\"to\"] = \"ada@example.com\",\n    [\"subject\"] = \"Your receipt for November\",\n    [\"html\"] = \"<p>Thanks for your order.</p>\",\n});\n\nConsole.WriteLine($\"{email[\"id\"]} {email[\"status\"]}\");",
    "dotnetCalls": "using OpenSend;\n\nvar opensend = new OpenSendClient();\n\nvar bounced = await opensend.Emails.ListAsync(new Body { [\"status\"] = \"bounced\", [\"limit\"] = 20 });\n\nvar email = await opensend.Emails.GetAsync(\"em_02\");\n\nvar moved = await opensend.Emails.UpdateAsync(\"em_09\", new Body { [\"scheduledAt\"] = \"2026-12-05T09:00:00Z\" });\n\nvar sent = await opensend.Emails.SendAsync(\n    new Body\n    {\n        [\"from\"] = \"Acme <hello@mail.example.com>\",\n        [\"to\"] = \"ada@example.com\",\n        [\"subject\"] = \"Your receipt for November\",\n        [\"text\"] = \"Thanks for your order.\",\n    },\n    idempotencyKey: \"receipt-2026-11-ada\");\n\nConsole.WriteLine($\"{bounced[\"total\"]} {email[\"status\"]} {moved[\"scheduledAt\"]} {sent[\"id\"]}\");",
    "dotnetErrors": "using OpenSend;\n\nvar opensend = new OpenSendClient();\n\ntry\n{\n    await opensend.Domains.CreateAsync(new Body { [\"name\"] = \"mail.example.com\" });\n}\ncatch (OpenSendException error) when (error.Code == \"domain_taken\")\n{\n    Console.WriteLine($\"{error.Message} {error.Status} {error.RequestId}\");\n}",
    "dotnetWebhook": "using OpenSend;\n\nstatic string Handle(string body, IReadOnlyDictionary<string, string> headers)\n{\n    try\n    {\n        var received = Webhook.Verify(\n            body,\n            headers.GetValueOrDefault(Webhook.SignatureHeader),\n            Environment.GetEnvironmentVariable(\"WEBHOOK_SECRET\"));\n        if ((string?)received[\"type\"] == \"email.bounced\")\n        {\n            Console.WriteLine($\"{received[\"data\"]?[\"emailId\"]} {received[\"data\"]?[\"detail\"]}\");\n        }\n\n        return \"200 ok\";\n    }\n    catch (OpenSendException error)\n    {\n        return $\"400 {error.Message}\";\n    }\n}",
    "rustSetup": "use opensend::Client;\n\nlet opensend = Client::new()?;",
    "rustOptions": "use std::time::Duration;\n\nuse opensend::Client;\n\nlet opensend = Client::builder()\n    .api_key(std::env::var(\"OPENSEND_API_KEY\").unwrap_or_default())\n    .base_url(\"http://localhost:2222\")\n    .timeout(Duration::from_secs(10))\n    .build()?;",
    "rustFirstEmail": "use opensend::{json, Client};\n\nlet opensend = Client::new()?;\n\nlet email = opensend.emails().send(json!({\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": \"ada@example.com\",\n    \"subject\": \"Your receipt for November\",\n    \"html\": \"<p>Thanks for your order.</p>\",\n}))?;\n\nprintln!(\"{} {}\", email[\"id\"], email[\"status\"]);",
    "rustCalls": "use opensend::{json, Client};\n\nlet opensend = Client::new()?;\n\nlet bounced = opensend.emails().list(json!({\"status\": \"bounced\", \"limit\": 20}))?;\n\nlet email = opensend.emails().get(\"em_02\")?;\n\nlet moved = opensend.emails().update(\"em_09\", json!({\"scheduledAt\": \"2026-12-05T09:00:00Z\"}))?;\n\nlet sent = opensend.emails().send_idempotent(\n    json!({\n        \"from\": \"Acme <hello@mail.example.com>\",\n        \"to\": \"ada@example.com\",\n        \"subject\": \"Your receipt for November\",\n        \"text\": \"Thanks for your order.\",\n    }),\n    \"receipt-2026-11-ada\",\n)?;\n\nprintln!(\"{} {} {} {}\", bounced[\"total\"], email[\"status\"], moved[\"scheduledAt\"], sent[\"id\"]);",
    "rustErrors": "use opensend::{json, Client};\n\nlet opensend = Client::new()?;\n\nmatch opensend.domains().create(json!({\"name\": \"mail.example.com\"})) {\n    Err(error) if error.code() == \"domain_taken\" => {\n        let status = error.status().unwrap_or_default();\n        println!(\"{error} {status} {}\", error.request_id().unwrap_or_default());\n    }\n    other => {\n        other?;\n    }\n}",
    "rustWebhook": "use std::collections::HashMap;\n\nuse opensend::webhook;\n\nfn handle(body: &[u8], headers: &HashMap<String, String>) -> String {\n    let signature = headers.get(webhook::SIGNATURE_HEADER).map(String::as_str);\n    let secret = std::env::var(\"WEBHOOK_SECRET\").unwrap_or_default();\n    match webhook::verify(body, signature.unwrap_or_default(), &secret) {\n        Ok(received) => {\n            if received[\"type\"] == \"email.bounced\" {\n                println!(\"{} {}\", received[\"data\"][\"emailId\"], received[\"data\"][\"detail\"]);\n            }\n            \"200 ok\".to_string()\n        }\n        Err(error) => format!(\"400 {error}\"),\n    }\n}",
    "laravelMailer": "<?php\n\nreturn [\n    'default' => env('MAIL_MAILER', 'opensend'),\n\n    'mailers' => [\n        'opensend' => [\n            'transport' => 'opensend',\n        ],\n    ],\n];",
    "laravelSend": "<?php\n\nuse Illuminate\\Mail\\Message;\nuse Illuminate\\Support\\Facades\\Mail;\n\n$sent = Mail::html('<p>Thanks for your order.</p>', function (Message $message): void {\n    $message->to('ada@example.com')->subject('Your receipt for November');\n});\n\necho $sent->getMessageId(), \"\\n\";",
    "laravelFacade": "<?php\n\nuse OpenSend\\Laravel\\Facades\\OpenSend;\n\n$bounced = OpenSend::emails()->list(['status' => 'bounced', 'limit' => 20]);\n\n$email = OpenSend::emails()->get('em_02');\n\necho \"{$bounced['total']} {$email['status']}\\n\";",
    "laravelWebhook": "<?php\n\nuse Illuminate\\Support\\Facades\\Event;\nuse OpenSend\\Laravel\\Events\\WebhookReceived;\n\nEvent::listen(function (WebhookReceived $event): void {\n    if ($event->type === 'email.bounced') {\n        echo \"{$event->data['emailId']} {$event->data['detail']}\\n\";\n    }\n});"
  }
}
