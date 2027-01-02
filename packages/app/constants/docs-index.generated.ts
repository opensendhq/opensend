import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import type { DashboardDocsIndex } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_INDEX: DashboardDocsIndex = {
  ...DOCS_FACTS,
  resources: DOCS_RESOURCES,
  "scopes": [
    {
      "id": "emails:send",
      "description": "Send an email or a batch, answer in a thread, send a draft, move or cancel a scheduled email, and send a test of a template or a broadcast. Forwarding an email needs the scope to read emails as well.",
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
        "templates.test",
        "threads.reply",
        "threads.forward",
        "drafts.send"
      ]
    },
    {
      "id": "emails:read",
      "description": "Read sent emails, received emails with their files, and inboxes with their threads and drafts.",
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
        "inbound.attachment",
        "inboxes.list",
        "inboxes.get",
        "threads.list",
        "threads.get",
        "threads.emails",
        "drafts.list",
        "drafts.get"
      ]
    },
    {
      "id": "emails:write",
      "description": "Delete received emails and their files, make and change inboxes, sort threads, and write labels, notes and drafts.",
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
        "inbound.remove",
        "inboxes.create",
        "inboxes.update",
        "inboxes.remove",
        "labels.create",
        "labels.update",
        "labels.remove",
        "threads.update",
        "threads.remove",
        "notes.create",
        "notes.remove",
        "drafts.create",
        "drafts.update",
        "drafts.remove",
        "drafts.write"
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
      "description": "Read the metrics and the statistics.",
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
        "server.update",
        "billing.inspect",
        "billing.edit",
        "billing.update"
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
      "message": "This workspace is on a paid plan. It can be closed once the plan is cancelled and the paid period has ended."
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
      "message": "Every seat on this plan is taken. A larger plan has room for more people."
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
      "code": "send_unsure",
      "status": 409,
      "type": "conflict_error",
      "message": "The sending service did not answer, so it is not certain whether this email was sent. Sending it again may send it twice."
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
      "code": "broadcasts_off",
      "status": 409,
      "type": "conflict_error",
      "message": "This server sends no broadcasts."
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
      "code": "plan_current",
      "status": 409,
      "type": "conflict_error",
      "message": "The workspace is on that plan already, or moves to it, so there is nothing to change."
    },
    {
      "code": "plan_overdue",
      "status": 409,
      "type": "conflict_error",
      "message": "A payment of this workspace is still open. Pay it on the billing page first, then change the plan."
    },
    {
      "code": "payment_refused",
      "status": 409,
      "type": "conflict_error",
      "message": "The payment did not go through, so nothing changed. Check the card on the billing page and try again."
    },
    {
      "code": "amount_changed",
      "status": 409,
      "type": "conflict_error",
      "message": "This costs more by now than the amount you were shown, so nothing was charged and nothing changed. Look at the new amount and confirm it."
    },
    {
      "code": "not_subscribed",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace pays for no plan yet. Choose one first."
    },
    {
      "code": "plan_unsure",
      "status": 503,
      "type": "api_error",
      "message": "The payment service did not answer, so it is not certain that the plan changed. Look at the billing page in a minute before you try again."
    },
    {
      "code": "billing_unreachable",
      "status": 503,
      "type": "api_error",
      "message": "The payment service did not answer. Nothing was changed or charged, so it is safe to try again."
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
      "message": "The storage of this workspace is full, so the file was not kept. Delete images, received files, or threads and drafts that hold files, or move to a larger plan."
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
      "message": "You own a workspace on a paid plan. The account can be deleted once that plan is cancelled and the paid period has ended."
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
    },
    {
      "code": "inbox_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This workspace already has an inbox for that address."
    },
    {
      "code": "inbox_domain",
      "status": 422,
      "type": "validation_error",
      "message": "An inbox needs an address on a verified domain of this workspace. Add the domain and verify it, or turn on forwarding for a domain that only sends."
    },
    {
      "code": "inbox_limit",
      "status": 403,
      "type": "permission_error",
      "message": "A workspace takes 1,000 inboxes at most. Delete one first."
    },
    {
      "code": "forwarding_off",
      "status": 422,
      "type": "validation_error",
      "message": "There is no address to forward to yet. Add a domain, such as `in.example.com`, set it up to receive mail here and try again."
    },
    {
      "code": "label_taken",
      "status": 409,
      "type": "conflict_error",
      "message": "This inbox already has a label with that name."
    },
    {
      "code": "label_limit",
      "status": 403,
      "type": "permission_error",
      "message": "An inbox takes 100 labels at most. Delete one first."
    },
    {
      "code": "label_missing",
      "status": 422,
      "type": "validation_error",
      "message": "This inbox has no such label. Make it first, or choose one it has."
    },
    {
      "code": "assignee_missing",
      "status": 422,
      "type": "validation_error",
      "message": "That is not a member of this workspace, or they have not joined yet."
    },
    {
      "code": "reply_no_recipient",
      "status": 422,
      "type": "validation_error",
      "message": "There is nobody to send this to: the email names no other address that takes an answer."
    },
    {
      "code": "forward_file",
      "status": 409,
      "type": "conflict_error",
      "message": "A file of this email is not kept any more, so nothing was sent. Forward the email without its files."
    },
    {
      "code": "forward_body",
      "status": 409,
      "type": "conflict_error",
      "message": "The text of this email is not kept, so there is nothing to forward."
    },
    {
      "code": "draft_sent",
      "status": 409,
      "type": "conflict_error",
      "message": "This draft was sent or deleted in the meantime, or it is being sent right now."
    },
    {
      "code": "draft_changed",
      "status": 409,
      "type": "conflict_error",
      "message": "Somebody changed this draft since you read it, so nothing happened. Read it again first."
    },
    {
      "code": "draft_incomplete",
      "status": 422,
      "type": "validation_error",
      "message": "Before it is sent, a draft needs somebody to go to. A new email and a reply also need a text, and a new email a subject."
    },
    {
      "code": "draft_file",
      "status": 409,
      "type": "conflict_error",
      "message": "A file of this draft is not there any more. Take it off, or attach it again."
    },
    {
      "code": "file_unreadable",
      "status": 422,
      "type": "validation_error",
      "message": "An attached file could not be read. Check its content or its address, or leave it out."
    },
    {
      "code": "writing_off",
      "status": 409,
      "type": "conflict_error",
      "message": "No model is connected yet, so the inbox agent and writing with AI are off."
    },
    {
      "code": "writing_limit",
      "status": 429,
      "type": "rate_limit_error",
      "message": "This workspace had as much written as its plan allows in a day. Try again tomorrow."
    },
    {
      "code": "writing_failed",
      "status": 503,
      "type": "api_error",
      "message": "The model did not answer, so nothing was written. It is safe to try again."
    }
  ],
  "events": [
    {
      "type": "email.sent",
      "description": "The email left for the receiving mail server.",
      "payload": "{\n  \"id\": \"evt_12\",\n  \"type\": \"email.sent\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_11\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delivered",
      "description": "The receiving mail server took the email. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_13\",\n  \"type\": \"email.delivered\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_12\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"250 2.0.0 OK\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.delayed",
      "description": "The receiving mail server asked to try again later. `detail` is what it answered.",
      "payload": "{\n  \"id\": \"evt_14\",\n  \"type\": \"email.delayed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_13\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"451 4.7.1 Try again later.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.bounced",
      "description": "The receiving mail server refused the email for good. `detail` is its reason.",
      "payload": "{\n  \"id\": \"evt_15\",\n  \"type\": \"email.bounced\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_14\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"550 5.1.1 The email account does not exist.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.opened",
      "description": "The recipient opened the email. Sent when open tracking is on for the domain, and never on a server of your own that sends through OpenEmail or Cloudflare Email.",
      "payload": "{\n  \"id\": \"evt_16\",\n  \"type\": \"email.opened\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_15\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.clicked",
      "description": "The recipient followed a link. `detail` is the link. Sent when click tracking is on for the domain, and never on a server of your own that sends through OpenEmail or Cloudflare Email.",
      "payload": "{\n  \"id\": \"evt_17\",\n  \"type\": \"email.clicked\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_16\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"https://example.com/receipts/november\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.complained",
      "description": "The recipient marked the email as spam.",
      "payload": "{\n  \"id\": \"evt_18\",\n  \"type\": \"email.complained\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_17\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.failed",
      "description": "The email could not be sent at all. `detail` says why.",
      "payload": "{\n  \"id\": \"evt_19\",\n  \"type\": \"email.failed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_18\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"The message was refused before it left.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.received",
      "description": "An email arrived on one of your domains. `data.id` is the id of the received email, and `data.attachments` lists its files by id, name, type and size, with the content id and the disposition of each when its HTML shows one in place.",
      "payload": "{\n  \"id\": \"evt_20\",\n  \"type\": \"email.received\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"id\": \"in_02\",\n    \"from\": \"grace@customer.example\",\n    \"to\": \"support@mail.example.com\",\n    \"subject\": \"A question about my invoice\",\n    \"attachments\": [\n      {\n        \"id\": \"att_02_0\",\n        \"filename\": \"invoice-october.pdf\",\n        \"mimeType\": \"application/pdf\",\n        \"size\": 41213,\n        \"contentId\": null,\n        \"disposition\": null\n      }\n    ]\n  }\n}"
    },
    {
      "type": "email.scheduled",
      "description": "An email was scheduled, or moved to a new time. `detail` is the time it is due.",
      "payload": "{\n  \"id\": \"evt_10\",\n  \"type\": \"email.scheduled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"2026-12-04T09:00:00.000Z\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
    },
    {
      "type": "email.canceled",
      "description": "A scheduled email was canceled before it was sent.",
      "payload": "{\n  \"id\": \"evt_11\",\n  \"type\": \"email.canceled\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"emailId\": \"em_10\",\n    \"from\": \"Acme <hello@mail.example.com>\",\n    \"to\": [\n      \"ada@example.com\"\n    ],\n    \"subject\": \"Your receipt for November\",\n    \"tags\": {\n      \"category\": \"receipt\"\n    },\n    \"detail\": \"Cancelled before it was sent.\",\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"templateId\": null,\n    \"broadcastId\": null,\n    \"mode\": \"live\"\n  }\n}"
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
      "payload": "{\n  \"id\": \"evt_23\",\n  \"type\": \"contact.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {},\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "contact.updated",
      "description": "A contact changed: its names, its status, its properties or the audiences it is in. `data` is the contact as it is now.",
      "payload": "{\n  \"id\": \"evt_24\",\n  \"type\": \"contact.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"Johnson\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {},\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "contact.deleted",
      "description": "A contact was deleted. `data` is the contact as it last was.",
      "payload": "{\n  \"id\": \"evt_26\",\n  \"type\": \"contact.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"contact\",\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"firstName\": \"Katherine\",\n    \"lastName\": \"Johnson\",\n    \"status\": \"subscribed\",\n    \"unsubscribedAt\": null,\n    \"unsubscribeReason\": null,\n    \"properties\": {},\n    \"audienceIds\": [\n      \"aud_01\"\n    ],\n    \"topics\": {\n      \"top_02\": \"opt_out\"\n    },\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.002Z\"\n  }\n}"
    },
    {
      "type": "contact.topics.updated",
      "description": "What a contact chose for one or more topics changed. `data.topics` holds only those topics, each with its new `subscription`.",
      "payload": "{\n  \"id\": \"evt_25\",\n  \"type\": \"contact.topics.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"id\": \"con_f47d6bda8c9353176c150f10\",\n    \"email\": \"katherine@example.com\",\n    \"topics\": [\n      {\n        \"id\": \"top_02\",\n        \"subscription\": \"opt_out\"\n      }\n    ]\n  }\n}"
    },
    {
      "type": "topic.created",
      "description": "A topic was made. `data` is the topic.",
      "payload": "{\n  \"id\": \"evt_21\",\n  \"type\": \"topic.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, once a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "topic.updated",
      "description": "A topic was renamed or changed. `data` is the topic as it is now.",
      "payload": "{\n  \"id\": \"evt_22\",\n  \"type\": \"topic.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, twice a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "topic.deleted",
      "description": "A topic was deleted. `data` is the topic as it last was.",
      "payload": "{\n  \"id\": \"evt_27\",\n  \"type\": \"topic.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"topic\",\n    \"id\": \"top_02\",\n    \"name\": \"Product news\",\n    \"description\": \"What is new, twice a month.\",\n    \"defaultSubscription\": \"opt_in\",\n    \"visibility\": \"public\",\n    \"subscription\": null,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n    \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n  }\n}"
    },
    {
      "type": "domain.created",
      "description": "A domain was added. `data` is the domain as `domains.get` answers it, with the records to publish.",
      "payload": "{\n  \"id\": \"evt_28\",\n  \"type\": \"domain.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": false,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"mx-3\",\n        \"type\": \"MX\",\n        \"host\": \"@\",\n        \"value\": \"inbound.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "domain.updated",
      "description": "The status, the records or the tracking of a domain changed. `data` is the domain as it is now.",
      "payload": "{\n  \"id\": \"evt_29\",\n  \"type\": \"domain.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": true,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"mx-3\",\n        \"type\": \"MX\",\n        \"host\": \"@\",\n        \"value\": \"inbound.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "domain.deleted",
      "description": "A domain was removed. `data` is the domain as it last was.",
      "payload": "{\n  \"id\": \"evt_30\",\n  \"type\": \"domain.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"domain\",\n    \"id\": \"dom_04\",\n    \"name\": \"updates.example.com\",\n    \"status\": \"pending\",\n    \"region\": \"us-east-1\",\n    \"openTracking\": true,\n    \"clickTracking\": true,\n    \"records\": [\n      {\n        \"id\": \"mx-0\",\n        \"type\": \"MX\",\n        \"host\": \"send\",\n        \"value\": \"feedback.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"txt-1\",\n        \"type\": \"TXT\",\n        \"host\": \"@\",\n        \"value\": \"v=spf1 include:platform.test ~all\",\n        \"priority\": null,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      },\n      {\n        \"id\": \"mx-3\",\n        \"type\": \"MX\",\n        \"host\": \"@\",\n        \"value\": \"inbound.platform.test\",\n        \"priority\": 10,\n        \"ttl\": \"Auto\",\n        \"status\": \"pending\"\n      }\n    ],\n    \"events\": [\n      {\n        \"id\": \"evt_1795771800000\",\n        \"title\": \"Domain added\",\n        \"at\": \"2026-11-27T09:30:00.000Z\",\n        \"status\": \"pending\",\n        \"detail\": \"\"\n      }\n    ],\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "suppression.added",
      "description": "An address was put on the suppression list, by hand or after a bounce or a complaint. `data` is the entry as `suppressions.list` answers it.",
      "payload": "{\n  \"id\": \"evt_32\",\n  \"type\": \"suppression.added\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"suppression\",\n    \"id\": \"sup_18\",\n    \"email\": \"grace@example.com\",\n    \"reason\": \"manual\",\n    \"detail\": null,\n    \"removable\": true,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "suppression.removed",
      "description": "An address was taken off the suppression list. `data` is the entry as it was.",
      "payload": "{\n  \"id\": \"evt_33\",\n  \"type\": \"suppression.removed\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"object\": \"suppression\",\n    \"id\": \"sup_18\",\n    \"email\": \"grace@example.com\",\n    \"reason\": \"manual\",\n    \"detail\": null,\n    \"removable\": true,\n    \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n  }\n}"
    },
    {
      "type": "inbox.created",
      "description": "An inbox was made. `data.inbox` is the inbox as `inboxes.get` answers it.",
      "payload": "{\n  \"id\": \"evt_34\",\n  \"type\": \"inbox.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_02\",\n    \"inbox\": {\n      \"object\": \"inbox\",\n      \"id\": \"inb_02\",\n      \"address\": \"sales@mail.example.com\",\n      \"name\": \"Sales\",\n      \"fromName\": null,\n      \"unread\": 0,\n      \"lastReceivedAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"domainId\": \"dom_01\",\n      \"receiving\": true,\n      \"receivingAddress\": null,\n      \"blocked\": [],\n      \"drafts\": 0,\n      \"labels\": [],\n      \"agent\": {\n        \"instructions\": null,\n        \"tone\": null,\n        \"actions\": [],\n        \"pausedUntil\": null\n      }\n    }\n  }\n}"
    },
    {
      "type": "inbox.updated",
      "description": "The name, the sender name, the agent, the forwarding or the blocked senders of an inbox changed. `data.inbox` is the inbox as it is now.",
      "payload": "{\n  \"id\": \"evt_35\",\n  \"type\": \"inbox.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_02\",\n    \"inbox\": {\n      \"object\": \"inbox\",\n      \"id\": \"inb_02\",\n      \"address\": \"sales@mail.example.com\",\n      \"name\": \"Sales\",\n      \"fromName\": \"Acme Sales\",\n      \"unread\": 0,\n      \"lastReceivedAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\",\n      \"domainId\": \"dom_01\",\n      \"receiving\": true,\n      \"receivingAddress\": null,\n      \"blocked\": [],\n      \"drafts\": 0,\n      \"labels\": [],\n      \"agent\": {\n        \"instructions\": null,\n        \"tone\": null,\n        \"actions\": [],\n        \"pausedUntil\": null\n      }\n    }\n  }\n}"
    },
    {
      "type": "inbox.deleted",
      "description": "An inbox was deleted, and its threads with it. `data.inboxId` is the id it had.",
      "payload": "{\n  \"id\": \"evt_36\",\n  \"type\": \"inbox.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_02\"\n  }\n}"
    },
    {
      "type": "inbox.thread.created",
      "description": "A conversation began in an inbox, with an email that arrived or one you sent. `data.thread` is the thread and `data.email` its first email, without the text.",
      "payload": "{\n  \"id\": \"evt_in_02_inbox_thread_created\",\n  \"type\": \"inbox.thread.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"system\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_02\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_02\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": null,\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n      \"emails\": 1,\n      \"drafts\": 0,\n      \"hasAttachments\": true,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"emailId\": \"in_02\",\n    \"email\": {\n      \"object\": \"thread_email\",\n      \"id\": \"in_02\",\n      \"threadId\": \"thr_02\",\n      \"direction\": \"inbound\",\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": [],\n      \"senderCheck\": null,\n      \"newcomer\": false,\n      \"subject\": \"A question about my invoice\",\n      \"messageId\": \"<b7f1c2d4@mail.customer.example>\",\n      \"read\": false,\n      \"source\": \"system\",\n      \"author\": null,\n      \"mode\": \"live\",\n      \"attachments\": [\n        {\n          \"id\": \"att_02_0\",\n          \"filename\": \"invoice-october.pdf\",\n          \"mimeType\": \"application/pdf\",\n          \"size\": 41213,\n          \"contentId\": null\n        }\n      ],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.thread.folder.updated",
      "description": "A thread moved to another folder: `data.from` is where it was and `data.to` where it is now.",
      "payload": "{\n  \"id\": \"evt_41\",\n  \"type\": \"inbox.thread.folder.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"from\": \"inbox\",\n    \"to\": \"archive\",\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"archive\",\n      \"read\": false,\n      \"labels\": [\n        {\n          \"id\": \"lbl_01\",\n          \"name\": \"Billing\",\n          \"color\": \"#2563EB\"\n        }\n      ],\n      \"assignee\": {\n        \"id\": \"mem_grace\",\n        \"name\": \"Grace Hopper\",\n        \"email\": \"grace@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.thread.labels.updated",
      "description": "The labels of a thread changed: `data.added` and `data.removed` say how.",
      "payload": "{\n  \"id\": \"evt_42\",\n  \"type\": \"inbox.thread.labels.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"added\": [\n      {\n        \"id\": \"lbl_01\",\n        \"name\": \"Billing\",\n        \"color\": \"#2563EB\"\n      }\n    ],\n    \"removed\": [],\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"archive\",\n      \"read\": false,\n      \"labels\": [\n        {\n          \"id\": \"lbl_01\",\n          \"name\": \"Billing\",\n          \"color\": \"#2563EB\"\n        }\n      ],\n      \"assignee\": {\n        \"id\": \"mem_grace\",\n        \"name\": \"Grace Hopper\",\n        \"email\": \"grace@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.thread.assigned",
      "description": "A member was asked to take care of a thread. `data.assigneeEmail` is who, `data.assignedByEmail` who decided it, and `data.previousAssigneeEmail` who had it before.",
      "payload": "{\n  \"id\": \"evt_43\",\n  \"type\": \"inbox.thread.assigned\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"assigneeEmail\": \"grace@example.com\",\n    \"assignedByEmail\": null,\n    \"previousAssigneeEmail\": \"ada@example.com\",\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"archive\",\n      \"read\": false,\n      \"labels\": [\n        {\n          \"id\": \"lbl_01\",\n          \"name\": \"Billing\",\n          \"color\": \"#2563EB\"\n        }\n      ],\n      \"assignee\": {\n        \"id\": \"mem_grace\",\n        \"name\": \"Grace Hopper\",\n        \"email\": \"grace@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.thread.unassigned",
      "description": "Nobody takes care of a thread any more. `data.previousAssigneeEmail` is who did.",
      "payload": "{\n  \"id\": \"evt_44\",\n  \"type\": \"inbox.thread.unassigned\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"previousAssigneeEmail\": \"grace@example.com\",\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"archive\",\n      \"read\": false,\n      \"labels\": [\n        {\n          \"id\": \"lbl_01\",\n          \"name\": \"Billing\",\n          \"color\": \"#2563EB\"\n        }\n      ],\n      \"assignee\": null,\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.email.received",
      "description": "An email arrived in an inbox. `data.email` is the email without its text, which `threads.emails` answers. `email.received` is sent for it too.",
      "payload": "{\n  \"id\": \"evt_in_02_inbox_email_received\",\n  \"type\": \"inbox.email.received\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"system\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_02\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_02\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": null,\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n      \"emails\": 1,\n      \"drafts\": 0,\n      \"hasAttachments\": true,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"emailId\": \"in_02\",\n    \"email\": {\n      \"object\": \"thread_email\",\n      \"id\": \"in_02\",\n      \"threadId\": \"thr_02\",\n      \"direction\": \"inbound\",\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": [],\n      \"senderCheck\": null,\n      \"newcomer\": false,\n      \"subject\": \"A question about my invoice\",\n      \"messageId\": \"<b7f1c2d4@mail.customer.example>\",\n      \"read\": false,\n      \"source\": \"system\",\n      \"author\": null,\n      \"mode\": \"live\",\n      \"attachments\": [\n        {\n          \"id\": \"att_02_0\",\n          \"filename\": \"invoice-october.pdf\",\n          \"mimeType\": \"application/pdf\",\n          \"size\": 41213,\n          \"contentId\": null\n        }\n      ],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.email.sent",
      "description": "An email left from the address of an inbox, whoever sent it. `data.email` is the email without its text.",
      "payload": "{\n  \"id\": \"evt_em_19_inbox_email_sent\",\n  \"type\": \"inbox.email.sent\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 1,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"emailId\": \"em_19\",\n    \"email\": {\n      \"object\": \"thread_email\",\n      \"id\": \"em_19\",\n      \"threadId\": \"thr_01\",\n      \"direction\": \"outbound\",\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": [\n        \"support@mail.example.com\"\n      ],\n      \"senderCheck\": null,\n      \"newcomer\": false,\n      \"subject\": \"Re: A question about my invoice\",\n      \"messageId\": null,\n      \"read\": true,\n      \"source\": \"api\",\n      \"author\": \"Backend\",\n      \"mode\": \"live\",\n      \"attachments\": [],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.draft.created",
      "description": "A draft was written. `data.source` says by whom: a person in the `dashboard`, a program over the `api`, or the `agent` of the inbox. `data.draft` is the draft without its text.",
      "payload": "{\n  \"id\": \"evt_39\",\n  \"type\": \"inbox.draft.created\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 1,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"draftId\": \"dft_02\",\n    \"draft\": {\n      \"object\": \"draft\",\n      \"id\": \"dft_02\",\n      \"inboxId\": \"inb_01\",\n      \"threadId\": \"thr_01\",\n      \"emailId\": \"in_01\",\n      \"kind\": \"forward\",\n      \"to\": [\n        \"linus@example.org\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"subject\": \"Fwd: A question about my invoice\",\n      \"snippet\": \"\",\n      \"source\": \"api\",\n      \"author\": \"Backend\",\n      \"sentId\": null,\n      \"attachments\": [],\n      \"withFiles\": true,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.000Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.draft.updated",
      "description": "A draft changed. `data.draft` is the draft as it is now, without its text.",
      "payload": "{\n  \"id\": \"evt_37\",\n  \"type\": \"inbox.draft.updated\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Grace Hopper <grace@customer.example>\",\n      \"to\": [\n        \"support@mail.example.com\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello, could you send the invoice for November again? Thanks, Grace\",\n      \"emails\": 1,\n      \"drafts\": 1,\n      \"hasAttachments\": true,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"draftId\": \"dft_01\",\n    \"draft\": {\n      \"object\": \"draft\",\n      \"id\": \"dft_01\",\n      \"inboxId\": \"inb_01\",\n      \"threadId\": \"thr_01\",\n      \"emailId\": \"in_01\",\n      \"kind\": \"reply\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"subject\": \"Re: A question about my invoice\",\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"source\": \"dashboard\",\n      \"author\": \"Ada Lovelace\",\n      \"sentId\": null,\n      \"attachments\": [],\n      \"withFiles\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n    }\n  }\n}"
    },
    {
      "type": "inbox.draft.deleted",
      "description": "A draft was deleted before it was sent. `data.draftId` is the id it had.",
      "payload": "{\n  \"id\": \"evt_40\",\n  \"type\": \"inbox.draft.deleted\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"draftId\": \"dft_02\"\n  }\n}"
    },
    {
      "type": "inbox.draft.sent",
      "description": "A draft was sent. `data.emailId` is the id of the email it became, and `inbox.email.sent` is sent for that email too.",
      "payload": "{\n  \"id\": \"evt_38\",\n  \"type\": \"inbox.draft.sent\",\n  \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n  \"data\": {\n    \"source\": \"api\",\n    \"inboxId\": \"inb_01\",\n    \"threadId\": \"thr_01\",\n    \"thread\": {\n      \"object\": \"thread\",\n      \"id\": \"thr_01\",\n      \"inboxId\": \"inb_01\",\n      \"subject\": \"A question about my invoice\",\n      \"folder\": \"inbox\",\n      \"read\": false,\n      \"labels\": [],\n      \"assignee\": {\n        \"id\": \"usr_demo\",\n        \"name\": \"Ada Lovelace\",\n        \"email\": \"ada@example.com\"\n      },\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"people\": [\n        \"Grace Hopper <grace@customer.example>\"\n      ],\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"emails\": 2,\n      \"drafts\": 0,\n      \"hasAttachments\": false,\n      \"deletesAt\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"activeAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"emailId\": \"em_19\",\n    \"email\": {\n      \"object\": \"thread_email\",\n      \"id\": \"em_19\",\n      \"threadId\": \"thr_01\",\n      \"direction\": \"outbound\",\n      \"from\": \"Acme Support <support@mail.example.com>\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"replyTo\": [\n        \"support@mail.example.com\"\n      ],\n      \"senderCheck\": null,\n      \"newcomer\": false,\n      \"subject\": \"Re: A question about my invoice\",\n      \"messageId\": null,\n      \"read\": true,\n      \"source\": \"api\",\n      \"author\": \"Backend\",\n      \"mode\": \"live\",\n      \"attachments\": [],\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\"\n    },\n    \"draftId\": \"dft_01\",\n    \"draft\": {\n      \"object\": \"draft\",\n      \"id\": \"dft_01\",\n      \"inboxId\": \"inb_01\",\n      \"threadId\": \"thr_01\",\n      \"emailId\": \"in_01\",\n      \"kind\": \"reply\",\n      \"to\": [\n        \"grace@customer.example\"\n      ],\n      \"cc\": [],\n      \"bcc\": [],\n      \"subject\": \"Re: A question about my invoice\",\n      \"snippet\": \"Hello Grace, here it is again.\",\n      \"source\": \"dashboard\",\n      \"author\": \"Ada Lovelace\",\n      \"sentId\": \"em_19\",\n      \"attachments\": [],\n      \"withFiles\": null,\n      \"createdAt\": \"2026-11-27T09:30:00.000Z\",\n      \"updatedAt\": \"2026-11-27T09:30:00.001Z\"\n    }\n  }\n}"
    }
  ],
  "delivery": {
    "headers": {
      "content-type": "application/json",
      "user-agent": "OpenSend-Webhooks/1",
      "opensend-signature": "t=1795771800,v1=8b213ada94d40e29bac6f288b89ef116a72a7285237b89026ec603220982ef46",
      "opensend-event": "email.delivered",
      "opensend-delivery": "evt_13:wh_01"
    },
    "body": "{\"id\":\"evt_13\",\"type\":\"email.delivered\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"data\":{\"emailId\":\"em_12\",\"from\":\"Acme <hello@mail.example.com>\",\"to\":[\"ada@example.com\"],\"subject\":\"Your receipt for November\",\"tags\":{\"category\":\"receipt\"},\"detail\":\"250 2.0.0 OK\",\"createdAt\":\"2026-11-27T09:30:00.000Z\",\"templateId\":null,\"broadcastId\":null,\"mode\":\"live\"}}",
    "secret": "whsec_8ff347392e2ac0eacc623a9b6a99b44c"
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
