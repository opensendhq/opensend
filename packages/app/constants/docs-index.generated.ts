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
          "signedIn": false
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
          "signedIn": false
        },
        {
          "name": "templates.test",
          "call": "test",
          "title": "Send test of template",
          "verb": "POST",
          "path": "/v1/templates/{id}/test",
          "scope": "emails:send",
          "effect": "write",
          "tool": "templates_test",
          "command": "opensend templates test",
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
          "title": "Add image",
          "verb": "POST",
          "path": "/v1/images",
          "scope": "images:write",
          "effect": "write",
          "tool": "images_add",
          "command": "opensend images add",
          "signedIn": false
        },
        {
          "name": "images.upload",
          "call": "upload",
          "title": "Upload image",
          "verb": "POST",
          "path": "/v1/images/upload",
          "scope": "images:write",
          "effect": "write",
          "tool": "images_upload",
          "command": "opensend images upload",
          "signedIn": false
        },
        {
          "name": "images.list",
          "call": "list",
          "title": "List images",
          "verb": "GET",
          "path": "/v1/images",
          "scope": "images:read",
          "effect": "read",
          "tool": "images_list",
          "command": "opensend images list",
          "signedIn": false
        },
        {
          "name": "images.get",
          "call": "get",
          "title": "Retrieve image",
          "verb": "GET",
          "path": "/v1/images/{id}",
          "scope": "images:read",
          "effect": "read",
          "tool": "images_get",
          "command": "opensend images get",
          "signedIn": false
        },
        {
          "name": "images.remove",
          "call": "remove",
          "title": "Delete image",
          "verb": "DELETE",
          "path": "/v1/images/{id}",
          "scope": "images:write",
          "effect": "destroy",
          "tool": "images_remove",
          "command": "opensend images remove",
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
          "signedIn": false
        },
        {
          "name": "broadcasts.test",
          "call": "test",
          "title": "Send test of broadcast",
          "verb": "POST",
          "path": "/v1/broadcasts/{id}/test",
          "scope": "emails:send",
          "effect": "write",
          "tool": "broadcasts_test",
          "command": "opensend broadcasts test",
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
          "signedIn": false
        }
      ]
    },
    {
      "id": "topics",
      "namespace": "topics",
      "title": "Topics",
      "summary": "The kinds of mail a reader can say yes or no to. A broadcast on a topic only reaches those who get it.",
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
          "signedIn": false
        },
        {
          "name": "runs.retry",
          "call": "retry",
          "title": "Retry run",
          "verb": "POST",
          "path": "/v1/automations/{automationId}/runs/{id}/retry",
          "scope": "automations:write",
          "effect": "write",
          "tool": "runs_retry",
          "command": "opensend runs retry",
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
          "signedIn": false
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
          "command": "opensend workspace close",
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
          "signedIn": false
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
          "command": "opensend server update",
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
          "signedIn": false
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
          "command": "opensend ask send",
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
          "command": "opensend ask chats",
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
          "command": "opensend ask chat",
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
          "command": "opensend ask save",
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
          "command": "opensend ask forget",
          "signedIn": true
        }
      ]
    }
  ],
  "scopes": [
    {
      "id": "emails:send",
      "description": "Send an email or a batch, and move or cancel a scheduled email.",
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
      "description": "Read sent emails and received emails.",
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
        "inbound.get"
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
        "runs.cancel",
        "runs.retry"
      ]
    },
    {
      "id": "metrics:read",
      "description": "Read the metrics.",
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
        "metrics.get"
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
        "domains.get",
        "domains.list"
      ]
    },
    {
      "id": "domains:write",
      "description": "Add, verify, change and delete domains.",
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
        "domains.update",
        "domains.remove"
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
        "webhooks.test"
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
        "account.get"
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
      "message": "No key was sent, or the key is wrong or was revoked."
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
      "message": "The sending platform refused this domain. It may belong to another account."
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
      "message": "This workspace has sent every email its plan allows this month. Sending starts again on the first of the month, or move to a larger plan."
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
      "message": "A broadcast that has not been sent yet uses this topic. Change or delete that broadcast first."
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
      "message": "The content has to be a PNG, JPEG, GIF or WebP image. Its kind is read from the file itself, not from its name."
    },
    {
      "code": "image_svg",
      "status": 422,
      "type": "validation_error",
      "message": "The content is an SVG image, which is not taken. Send a PNG, JPEG, GIF or WebP image."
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
    }
  ],
  "events": [
    {
      "type": "email.sent",
      "description": "The email left for the receiving mail server.",
      "payload": "{\n  \"id\": \"evt_06\",\n  \"type\": \"email.sent\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_11\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delivered",
      "description": "The receiving mail server took the email. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_07\",\n  \"type\": \"email.delivered\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_12\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"250 2.0.0 OK\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delayed",
      "description": "The receiving mail server asked to try again later. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_08\",\n  \"type\": \"email.delayed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_13\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"451 4.7.1 Try again later.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.bounced",
      "description": "The receiving mail server refused the email for good. `detail` is its reason.",
      "payload": "{\n  \"id\": \"evt_09\",\n  \"type\": \"email.bounced\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_14\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"550 5.1.1 The email account does not exist.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.opened",
      "description": "The recipient opened the email. Sent when open tracking is on for the domain.",
      "payload": "{\n  \"id\": \"evt_10\",\n  \"type\": \"email.opened\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_15\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.clicked",
      "description": "The recipient followed a link. `detail` is the link. Sent when click tracking is on for the domain.",
      "payload": "{\n  \"id\": \"evt_11\",\n  \"type\": \"email.clicked\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_16\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"https://example.com/receipts/november\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.complained",
      "description": "The recipient marked the email as spam.",
      "payload": "{\n  \"id\": \"evt_12\",\n  \"type\": \"email.complained\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_17\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.failed",
      "description": "The email could not be sent at all. `detail` says why.",
      "payload": "{\n  \"id\": \"evt_13\",\n  \"type\": \"email.failed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_18\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"The message was refused before it left.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.received",
      "description": "An email arrived on one of your domains. `data.id` is the id of the received email.",
      "payload": "{\n  \"id\": \"evt_14\",\n  \"type\": \"email.received\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"id\": \"in_02\",\n    \"from\": \"grace@customer.example\",\n    \"to\": \"support@mail.example.com\",\n    \"subject\": \"A question about my invoice\"\n  }\n}"
    },
    {
      "type": "email.scheduled",
      "description": "An email was scheduled, or moved to a new time. `detail` is the time it is due.",
      "payload": "{\n  \"id\": \"evt_04\",\n  \"type\": \"email.scheduled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"2026-12-04T09:00:00.000Z\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.canceled",
      "description": "A scheduled email was canceled before it was sent.",
      "payload": "{\n  \"id\": \"evt_05\",\n  \"type\": \"email.canceled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"Cancelled before it was sent.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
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
      "description": "A webhook step of an automation ran. `data.step` names it and `data.data` is what started the run.",
      "payload": "{\n  \"id\": \"evt_run_04_tell_crm\",\n  \"type\": \"automation.step\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"automationId\": \"auto_01\",\n    \"automation\": \"Tell the CRM\",\n    \"runId\": \"run_04\",\n    \"stepId\": \"tell_crm\",\n    \"step\": \"Tell the CRM\",\n    \"email\": \"ada@example.com\",\n    \"contactId\": \"con_486cf92a1e02a43d335e2ff1\",\n    \"source\": \"manual\",\n    \"data\": {\n      \"plan\": \"pro\"\n    }\n  }\n}"
    }
  ],
  "delivery": {
    "headers": {
      "content-type": "application/json",
      "user-agent": "OpenSend-Webhooks/1",
      "opensend-signature": "t=1795771800,v1=80db0d952157c00a6643299af13e738f4e2943f1f747cab20abb93272c91ef4f",
      "opensend-event": "email.delivered",
      "opensend-delivery": "evt_07:wh_01"
    },
    "body": "{\"id\":\"evt_07\",\"type\":\"email.delivered\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"data\":{\"emailId\":\"em_12\",\"from\":\"Acme <hello@mail.example.com>\",\"to\":[\"ada@example.com\"],\"subject\":\"Your receipt for November\",\"tags\":{\"category\":\"receipt\"},\"detail\":\"250 2.0.0 OK\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"templateId\":null,\"broadcastId\":null,\"mode\":\"live\"}}",
    "secret": "whsec_8ff347392e2ac0eacc623a9b6a99b44c"
  },
  "sdk": {
    "package": "@open-send/opensend",
    "version": "0.1.0",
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
      }
    ]
  },
  "cli": {
    "bin": "opensend",
    "usage": "Usage: opensend <command>\n\n  opensend login [--key <key>] [--url <address>]   Save the key, and the address of a server of your own\n  opensend logout                                  Forget them\n  opensend whoami                                  Say who the key belongs to\n  opensend methods                                 List every command\n  opensend <group> <action> [id] [--flags]         Call the API, for example:\n\n  opensend emails send --from \"Acme <hello@mail.example.com>\" --to ada@example.com \\\n    --subject \"Your receipt\" --text \"Thanks for your order.\"\n  opensend domains list\n  opensend emails get em_02c41d09b7e4\n\nEvery command takes --help, and --json with the whole input as JSON.\nOPENSEND_API_KEY and OPENSEND_API_URL win over what login saved.",
    "configHomeEnv": "XDG_CONFIG_HOME",
    "configFolder": ".config",
    "configName": "config.json",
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
        "hint": "'<json>'"
      }
    ]
  },
  "snippets": {
    "sdkSetup": "import { OpenSend } from '@open-send/opensend'\n\nexport const opensend = new OpenSend()",
    "sdkOptions": "import { OpenSend } from '@open-send/opensend'\n\nexport const opensend = new OpenSend(process.env.OPENSEND_API_KEY, {\n  baseUrl: 'http://localhost:2222',\n  timeoutMs: 10_000,\n})",
    "firstEmail": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nconst email = await opensend.emails.send({\n  from: 'Acme <hello@mail.example.com>',\n  to: 'ada@example.com',\n  subject: 'Your receipt for November',\n  html: '<p>Thanks for your order.</p>',\n})\n\nconsole.log(email.id, email.status)",
    "sdkCalls": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nconst list = await opensend.emails.list({ status: 'bounced', limit: 20 })\n\nconst email = await opensend.emails.get('em_02')\n\nconst moved = await opensend.emails.update('em_09', { scheduledAt: '2026-12-05T09:00:00Z' })\n\nconst stopper = new AbortController()\nconst sent = await opensend.emails.send(\n  {\n    from: 'Acme <hello@mail.example.com>',\n    to: 'ada@example.com',\n    subject: 'Your receipt for November',\n    text: 'Thanks for your order.',\n  },\n  { idempotencyKey: 'receipt-2026-11-ada', signal: stopper.signal },\n)\n\nconsole.log(list.total, email.status, moved.scheduledAt, sent.id)",
    "sdkErrors": "import { OpenSend, OpenSendError } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\ntry {\n  await opensend.domains.create({ name: 'mail.example.com' })\n} catch (error) {\n  if (!(error instanceof OpenSendError)) throw error\n  if (error.code === 'domain_taken') {\n    console.log(error.message, error.status, error.requestId)\n  }\n}",
    "sdkIdempotent": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nconst receipt = {\n  from: 'Acme <hello@mail.example.com>',\n  to: 'ada@example.com',\n  subject: 'Your receipt for November',\n  html: '<p>Thanks for your order.</p>',\n}\n\nconst first = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })\nconst again = await opensend.emails.send(receipt, { idempotencyKey: 'receipt-2026-11-ada' })\n\nconsole.log(first.id === again.id)",
    "webhookHandler": "import { OPENSEND_SIGNATURE_HEADER, OpenSendError, verifyWebhook } from '@open-send/opensend'\n\nexport default {\n  async fetch(request: Request): Promise<Response> {\n    const payload = await request.text()\n    try {\n      const event = await verifyWebhook({\n        payload,\n        signature: request.headers.get(OPENSEND_SIGNATURE_HEADER),\n        secret: process.env.WEBHOOK_SECRET ?? '',\n      })\n      if (event.type === 'email.bounced') {\n        console.log(event.data.emailId, event.data.detail)\n      }\n      return new Response('ok')\n    } catch (error) {\n      if (error instanceof OpenSendError) return new Response(error.message, { status: 400 })\n      throw error\n    }\n  },\n}",
    "eventFromPayment": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nexport async function paymentFailed(noticeId: string, email: string, payUrl: string) {\n  const receipt = await opensend.events.send(\n    { name: 'payment.failed', email, data: { pay_url: payUrl } },\n    { idempotencyKey: noticeId },\n  )\n  console.log(receipt.started)\n}",
    "branchByPlan": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nexport async function welcomeByPlan(from: string) {\n  const flow = await opensend.automations.create({\n    name: 'Welcome by plan',\n    trigger: { kind: 'event', event: 'plan.chosen' },\n    steps: [\n      {\n        id: 'plan',\n        kind: 'branch',\n        branches: [\n          {\n            name: 'Pro',\n            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'pro' }],\n            to: 'pro',\n          },\n          {\n            name: 'Team',\n            conditions: [{ kind: 'data', field: 'plan', operator: 'equals', value: 'team' }],\n            to: 'team',\n          },\n        ],\n        no: 'free',\n      },\n      { id: 'pro', kind: 'send_email', from, subject: 'Welcome to Pro', text: 'Pro is on.', next: null },\n      { id: 'team', kind: 'send_email', from, subject: 'Welcome to Team', text: 'Your team has its space.', next: null },\n      { id: 'free', kind: 'send_email', from, subject: 'Welcome', text: 'You are on the free plan.', next: null },\n    ],\n  })\n  await opensend.automations.publish(flow.id)\n  console.log(flow.steps.length)\n  return flow.id\n}",
    "sendAttachments": "{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": \"ada@example.com\",\n  \"subject\": \"Your invoice\",\n  \"text\": \"The invoice is attached.\",\n  \"attachments\": [\n    { \"filename\": \"invoice.pdf\", \"path\": \"https://example.com/invoices/2026-11.pdf\" },\n    { \"filename\": \"note.txt\", \"content\": \"VGhhbmsgeW91Lg==\" }\n  ]\n}",
    "sendTemplate": "{\n  \"from\": \"Acme <hello@mail.example.com>\",\n  \"to\": \"ada@example.com\",\n  \"template\": {\n    \"id\": \"monthly-receipt\",\n    \"variables\": { \"MONTH\": \"November\", \"PRICE\": \"$24.00\" }\n  }\n}",
    "templateDesign": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nconst template = await opensend.templates.create({\n  name: 'Order shipped',\n  subject: 'Your order {{ORDER}} is on its way',\n  design: {\n    preview: 'Order {{ORDER}} has shipped',\n    style: { backgroundColor: '#f4f4f5', maxWidth: '600px', fontFamily: 'Arial, sans-serif' },\n    body: [\n      {\n        kind: 'Container',\n        style: { backgroundColor: '#ffffff', padding: '24px' },\n        children: [\n          { kind: 'Heading', as: 'h2', text: 'Thanks, {{NAME}}' },\n          { kind: 'Text', text: 'Your order {{ORDER}} left our warehouse today.' },\n          {\n            kind: 'Button',\n            href: '{{TRACKING_URL}}',\n            text: 'Follow your order',\n            style: { backgroundColor: '#111111', color: '#ffffff', padding: '12px 20px' },\n          },\n        ],\n      },\n    ],\n  },\n})\n\nconsole.log(template.variables, template.text)",
    "templateStarter": "import { OpenSend } from '@open-send/opensend'\n\nconst opensend = new OpenSend()\n\nconst starters = await opensend.templates.starters({ category: 'commerce' })\n\nconst template = await opensend.templates.create({\n  name: 'Shipping notice',\n  starter: 'order-shipped',\n  style: 'modern',\n})\n\nconsole.log(starters.total, template.subject, template.defaults)",
    "cliCommands": "opensend emails list --status bounced --limit 20\nopensend domains update dom_02 --click-tracking\nopensend domains update dom_02 --click-tracking false\nopensend webhooks create --url https://example.com/hooks/mail --events email.delivered,email.bounced\nopensend emails send --tags '{\"category\":\"receipt\"}' --json '{\"from\":\"Acme <hello@mail.example.com>\",\"to\":\"ada@example.com\",\"subject\":\"Hi\",\"text\":\"Hello\"}'\nopensend emails send --help",
    "mcpCall": "curl -X POST \"$OPENSEND_API_URL/v1/mcp\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"domains_list\",\"arguments\":{\"status\":\"pending\"}}}'",
    "mcpCheck": "curl -X POST \"$OPENSEND_API_URL/v1/mcp\" \\\n  -H \"Authorization: Bearer $OPENSEND_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"domains_create\",\"arguments\":{\"name\":\"updates.example.com\"},\"_meta\":{\"opensend/check\":true}}}'"
  }
}
