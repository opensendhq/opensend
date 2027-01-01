export interface DashboardCollections {
  EMAILS: 'emails'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  TEMPLATES: 'templates'
  AUTOMATIONS: 'automations'
  DOMAINS: 'domains'
  API_KEYS: 'api_keys'
  WEBHOOKS: 'webhooks'
  LOGS: 'logs'
  METRIC_DAYS: 'metric_days'
  WORKSPACES: 'workspaces'
  MEMBERS: 'members'
  THROTTLES: 'throttles'
  PLATFORM_LINKS: 'platform_links'
  PLATFORM_EVENTS: 'platform_events'
  INBOUND: 'inbound'
  WEBHOOK_DELIVERIES: 'webhook_deliveries'
  CONTACTS: 'contacts'
  IDEMPOTENCY: 'idempotency'
  CHATS: 'chats'
  AUTOMATION_FLOWS: 'automation_flows'
  AUTOMATION_RUNS: 'automation_runs'
  AUTOMATION_STATES: 'automation_states'
  AUTOMATION_ENTRIES: 'automation_entries'
  AUTOMATION_SENDS: 'automation_sends'
  EVENTS: 'events'
  EVENT_LOGS: 'event_logs'
  TEMPLATE_VERSIONS: 'template_versions'
  IMPORTS: 'imports'
  IMPORT_REFS: 'import_refs'
  MEMBERSHIPS: 'memberships'
  CONTACT_ALIASES: 'contact_aliases'
  TOPICS: 'topics'
  CONTACT_PROPERTIES: 'contact_properties'
  IMAGES: 'images'
  SERVER: 'server'
  SANDBOX_RUNS: 'sandbox_runs'
  OAUTH_GRANTS: 'oauth_grants'
  TWO_FACTORS: 'two_factors'
  WORKSPACE_ORDERS: 'workspace_orders'
  NOTICES: 'notices'
  VISITS: 'visits'
  ACTIVITY: 'activity'
  STORED_FILES: 'stored_files'
  STORAGE_MEASURES: 'storage_measures'
  HELD_EMAILS: 'held_emails'
  USAGE_REPORTS: 'usage_reports'
  SYSTEM_MAILS: 'system_mails'
  SYSTEM_MAIL_EVENTS: 'system_mail_events'
  SUPPRESSION_NOTES: 'suppression_notes'
  INBOXES: 'inboxes'
  INBOX_THREADS: 'inbox_threads'
  INBOX_EMAILS: 'inbox_emails'
  INBOX_DRAFTS: 'inbox_drafts'
  INBOX_NOTES: 'inbox_notes'
}

export interface DashboardModes {
  LIVE: 'live'
  TEST: 'test'
}

export interface DashboardSandboxOutcomes {
  DELIVERED: 'delivered'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
  DELAYED: 'delayed'
  FAILED: 'failed'
  SUPPRESSED: 'suppressed'
  OPENED: 'opened'
  CLICKED: 'clicked'
}

export interface DashboardEmailStatuses {
  QUEUED: 'queued'
  SENT: 'sent'
  DELIVERED: 'delivered'
  DELAYED: 'delayed'
  BOUNCED: 'bounced'
  OPENED: 'opened'
  CLICKED: 'clicked'
  COMPLAINED: 'complained'
  FAILED: 'failed'
  SCHEDULED: 'scheduled'
  CANCELED: 'canceled'
}

export interface DashboardPlatformLinkStates {
  PENDING: 'pending'
  READY: 'ready'
  REFUSED: 'refused'
}

export interface DashboardPlatformTenancies {
  OWN: 'own'
  SHARED: 'shared'
}

export interface DashboardSystemMailVias {
  HUMAN: 'human'
  PROXY: 'proxy'
  MACHINE: 'machine'
}

export interface DashboardSystemMailOutcomes {
  SENDING: 'sending'
  SENT: 'sent'
  REFUSED: 'refused'
}

export interface DashboardSystemMailCounts {
  SENT: 'sent'
  DELIVERED: 'delivered'
  DELAYED: 'delayed'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
  FAILED: 'failed'
  SUPPRESSED: 'suppressed'
  OPENS: 'opens'
  CLICKS: 'clicks'
}

export interface DashboardPlatformOutcomes {
  ACCEPTED: 'accepted'
  DUPLICATE: 'duplicate'
  IGNORED: 'ignored'
  UNVERIFIED: 'unverified'
  UNAVAILABLE: 'unavailable'
  TOO_LARGE: 'too_large'
}

export interface DashboardDeliveryStates {
  PENDING: 'pending'
  DELIVERED: 'delivered'
  FAILED: 'failed'
}

export interface DashboardPlanIds {
  FREE: 'free'
  STARTER: 'starter'
  PRO: 'pro'
  MAX: 'max'
}

export interface DashboardBillingIntervals {
  MONTH: 'month'
  YEAR: 'year'
}

export interface DashboardPlanStarts {
  NOW: 'now'
  RENEWAL: 'renewal'
  KEPT: 'kept'
}

export interface DashboardAskRoles {
  USER: 'user'
  ASSISTANT: 'assistant'
}

export interface DashboardSuppressionReasons {
  BOUNCE: 'bounce'
  COMPLAINT: 'complaint'
  MANUAL: 'manual'
}

export interface DashboardServiceIds {
  API: 'api'
  SENDING: 'sending'
  RECEIVING: 'receiving'
  WEBHOOKS: 'webhooks'
  PAYMENTS: 'payments'
  ASSISTANT: 'assistant'
  IMAGES: 'images'
}

export interface DashboardServiceStates {
  OK: 'ok'
  OFF: 'off'
  DEGRADED: 'degraded'
  DOWN: 'down'
}

export interface DashboardChangeStates {
  WAITING: 'waiting'
  BUSY: 'busy'
  DONE: 'done'
  DISMISSED: 'dismissed'
  FAILED: 'failed'
}

export interface DashboardContactStatuses {
  SUBSCRIBED: 'subscribed'
  UNSUBSCRIBED: 'unsubscribed'
}

export interface DashboardBroadcastStatuses {
  DRAFT: 'draft'
  SCHEDULED: 'scheduled'
  SENT: 'sent'
  SENDING: 'sending'
}

export interface DashboardBroadcastPauseReasons {
  LIMIT: 'limit'
  SERVICE: 'service'
  SENDER: 'sender'
}

export interface DashboardTemplateStatuses {
  DRAFT: 'draft'
  PUBLISHED: 'published'
}

export interface DashboardTemplateLayouts {
  START: 'start'
  CENTER: 'center'
  SPLIT: 'split'
}

export interface DashboardDomainStatuses {
  PENDING: 'pending'
  VERIFIED: 'verified'
  FAILED: 'failed'
}

export interface DashboardDomainRecordTypes {
  MX: 'MX'
  TXT: 'TXT'
  CNAME: 'CNAME'
}

export interface DashboardDnsTypes extends DashboardDomainRecordTypes {
  A: 'A'
}

export interface DashboardRegions {
  US_EAST_1: 'us-east-1'
  EU_WEST_1: 'eu-west-1'
  AP_NORTHEAST_1: 'ap-northeast-1'
}

export interface DashboardKeyAccess {
  FULL: 'full'
  SENDING: 'sending'
}

export interface DashboardBatchValidations {
  STRICT: 'strict'
  PERMISSIVE: 'permissive'
}

export interface DashboardImportSourceIds {
  RESEND: 'resend'
}

export interface DashboardImportStatuses {
  QUEUED: 'queued'
  RUNNING: 'running'
  COMPLETED: 'completed'
  FAILED: 'failed'
  CANCELED: 'canceled'
}

export interface DashboardImportResources {
  DOMAINS: 'domains'
  SUPPRESSIONS: 'suppressions'
  AUDIENCES: 'audiences'
  CONTACTS: 'contacts'
  TEMPLATES: 'templates'
  BROADCASTS: 'broadcasts'
  WEBHOOKS: 'webhooks'
  API_KEYS: 'api_keys'
  TOPICS: 'topics'
  CONTACT_PROPERTIES: 'contact_properties'
  AUTOMATIONS: 'automations'
  EVENTS: 'events'
  INBOXES: 'inboxes'
}

export interface DashboardWebhookFormats {
  NATIVE: 'native'
  RESEND: 'resend'
}

export interface DashboardWebhookStatuses {
  ENABLED: 'enabled'
  DISABLED: 'disabled'
}

export interface DashboardWebhookEvents {
  EMAIL_SENT: 'email.sent'
  EMAIL_DELIVERED: 'email.delivered'
  EMAIL_DELAYED: 'email.delayed'
  EMAIL_BOUNCED: 'email.bounced'
  EMAIL_OPENED: 'email.opened'
  EMAIL_CLICKED: 'email.clicked'
  EMAIL_COMPLAINED: 'email.complained'
  EMAIL_FAILED: 'email.failed'
  EMAIL_RECEIVED: 'email.received'
  EMAIL_SCHEDULED: 'email.scheduled'
  EMAIL_CANCELED: 'email.canceled'
  AUTOMATION_ENTERED: 'automation.entered'
  AUTOMATION_FINISHED: 'automation.finished'
  AUTOMATION_STEP: 'automation.step'
  CONTACT_CREATED: 'contact.created'
  CONTACT_UPDATED: 'contact.updated'
  CONTACT_DELETED: 'contact.deleted'
  CONTACT_TOPICS_UPDATED: 'contact.topics.updated'
  TOPIC_CREATED: 'topic.created'
  TOPIC_UPDATED: 'topic.updated'
  TOPIC_DELETED: 'topic.deleted'
  DOMAIN_CREATED: 'domain.created'
  DOMAIN_UPDATED: 'domain.updated'
  DOMAIN_DELETED: 'domain.deleted'
  SUPPRESSION_ADDED: 'suppression.added'
  SUPPRESSION_REMOVED: 'suppression.removed'
  INBOX_CREATED: 'inbox.created'
  INBOX_UPDATED: 'inbox.updated'
  INBOX_DELETED: 'inbox.deleted'
  INBOX_THREAD_CREATED: 'inbox.thread.created'
  INBOX_THREAD_FOLDER_UPDATED: 'inbox.thread.folder.updated'
  INBOX_THREAD_LABELS_UPDATED: 'inbox.thread.labels.updated'
  INBOX_THREAD_ASSIGNED: 'inbox.thread.assigned'
  INBOX_THREAD_UNASSIGNED: 'inbox.thread.unassigned'
  INBOX_EMAIL_RECEIVED: 'inbox.email.received'
  INBOX_EMAIL_SENT: 'inbox.email.sent'
  INBOX_DRAFT_CREATED: 'inbox.draft.created'
  INBOX_DRAFT_UPDATED: 'inbox.draft.updated'
  INBOX_DRAFT_DELETED: 'inbox.draft.deleted'
  INBOX_DRAFT_SENT: 'inbox.draft.sent'
}

export interface DashboardMemberRoles {
  OWNER: 'owner'
  ADMIN: 'admin'
  MEMBER: 'member'
  VIEWER: 'viewer'
}

export interface DashboardAssignableRoles {
  ADMIN: 'admin'
  MEMBER: 'member'
  VIEWER: 'viewer'
}

export interface DashboardMemberStatuses {
  ACTIVE: 'active'
  INVITED: 'invited'
}

export interface DashboardScopes {
  EMAILS_SEND: 'emails:send'
  EMAILS_READ: 'emails:read'
  EMAILS_WRITE: 'emails:write'
  BROADCASTS_READ: 'broadcasts:read'
  BROADCASTS_WRITE: 'broadcasts:write'
  AUDIENCES_READ: 'audiences:read'
  AUDIENCES_WRITE: 'audiences:write'
  TEMPLATES_READ: 'templates:read'
  TEMPLATES_WRITE: 'templates:write'
  AUTOMATIONS_READ: 'automations:read'
  AUTOMATIONS_WRITE: 'automations:write'
  METRICS_READ: 'metrics:read'
  DOMAINS_READ: 'domains:read'
  DOMAINS_WRITE: 'domains:write'
  API_KEYS_READ: 'api_keys:read'
  API_KEYS_WRITE: 'api_keys:write'
  WEBHOOKS_READ: 'webhooks:read'
  WEBHOOKS_WRITE: 'webhooks:write'
  LOGS_READ: 'logs:read'
  WORKSPACE_READ: 'workspace:read'
  WORKSPACE_WRITE: 'workspace:write'
  METHODS_READ: 'methods:read'
  ACCOUNT_READ: 'account:read'
  SUPPRESSIONS_READ: 'suppressions:read'
  SUPPRESSIONS_WRITE: 'suppressions:write'
  EVENTS_READ: 'events:read'
  EVENTS_WRITE: 'events:write'
  IMPORTS_READ: 'imports:read'
  IMPORTS_WRITE: 'imports:write'
  IMAGES_READ: 'images:read'
  IMAGES_WRITE: 'images:write'
}

export interface DashboardEffects {
  READ: 'read'
  WRITE: 'write'
  SEND: 'send'
  DESTROY: 'destroy'
}

export interface DashboardMethodKinds {
  QUERY: 'query'
  MUTATION: 'mutation'
}

export interface DashboardActorKinds {
  SESSION: 'session'
  KEY: 'key'
  DEMO: 'demo'
}

export interface DashboardHttpMethods {
  GET: 'GET'
  POST: 'POST'
  PUT: 'PUT'
  PATCH: 'PATCH'
  DELETE: 'DELETE'
}

export interface DashboardErrorCodes {
  UNAUTHORIZED: 'unauthorized'
  FORBIDDEN: 'forbidden'
  NOT_FOUND: 'not_found'
  VALIDATION_ERROR: 'validation_error'
  CONFLICT: 'conflict'
  LIMIT_REACHED: 'limit_reached'
  UNAVAILABLE: 'unavailable'
  INTERNAL_ERROR: 'internal_error'
  RATE_LIMITED: 'rate_limited'
}

export interface DashboardObjects {
  LIST: 'list'
  EMAIL: 'email'
  BROADCAST: 'broadcast'
  AUDIENCE: 'audience'
  TEMPLATE: 'template'
  TEMPLATE_VERSION: 'template_version'
  AUTOMATION_VERSION: 'automation_version'
  TEMPLATE_STARTER: 'template_starter'
  AUTOMATION: 'automation'
  METRICS: 'metrics'
  DOMAIN: 'domain'
  API_KEY: 'api_key'
  WEBHOOK: 'webhook'
  LOG: 'log'
  WORKSPACE: 'workspace'
  MEMBER: 'member'
  METHOD: 'method'
  ACCOUNT: 'account'
  INBOUND_EMAIL: 'inbound_email'
  WEBHOOK_DELIVERY: 'webhook_delivery'
  CONTACT: 'contact'
  PLAN: 'plan'
  PLAN_CHANGE: 'plan_change'
  CHECKOUT: 'checkout'
  INVOICE: 'invoice'
  ASK_ANSWER: 'ask_answer'
  SUPPRESSION: 'suppression'
  CHAT: 'chat'
  AUTOMATION_RUN: 'automation_run'
  EVENT: 'event'
  EVENT_RECEIPT: 'event_receipt'
  IMPORT: 'import'
  IMPORT_INVENTORY: 'import_inventory'
  TOPIC: 'topic'
  CONTACT_PROPERTY: 'contact_property'
  IMAGE: 'image'
  SERVER: 'server'
  STATISTICS: 'statistics'
  ATTACHMENT: 'attachment'
  DNS_CONNECTION: 'dns_connection'
  DNS_CONNECTION_START: 'dns_connection_start'
  DOMAIN_DNS: 'domain_dns'
  DOMAIN_PUBLISH: 'domain_publish'
  INBOX: 'inbox'
  INBOX_LABEL: 'inbox_label'
  THREAD: 'thread'
  THREAD_EMAIL: 'thread_email'
  NOTE: 'note'
  DRAFT: 'draft'
  DRAFT_TEXT: 'draft_text'
}

export interface DashboardIdPrefixes {
  EMAIL: 'em'
  BROADCAST: 'bc'
  AUDIENCE: 'aud'
  TEMPLATE: 'tmpl'
  AUTOMATION: 'auto'
  DOMAIN: 'dom'
  API_KEY: 'key'
  WEBHOOK: 'wh'
  LOG: 'log'
  MEMBER: 'mem'
  WORKSPACE: 'ws'
  REQUEST: 'req'
  INBOUND: 'in'
  EVENT: 'evt'
  CONTACT: 'con'
  CHAT: 'chat'
  RUN: 'run'
  RECEIPT: 'rcp'
  IMPORT: 'imp'
  TOPIC: 'top'
  IMAGE: 'img'
  OAUTH_GRANT: 'grant'
  VISIT: 'vis'
  ACTIVITY: 'act'
  SYSTEM_MAIL: 'sml'
  INBOX: 'inb'
  THREAD: 'thr'
  LABEL: 'lbl'
  DRAFT: 'dft'
  NOTE: 'note'
  FILE: 'file'
  USAGE_REPORT: 'use'
}

export interface DashboardNamespaces {
  EMAILS: 'emails'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  TEMPLATES: 'templates'
  AUTOMATIONS: 'automations'
  METRICS: 'metrics'
  DOMAINS: 'domains'
  API_KEYS: 'apiKeys'
  WEBHOOKS: 'webhooks'
  LOGS: 'logs'
  WORKSPACE: 'workspace'
  MEMBERS: 'members'
  METHODS: 'methods'
  ACCOUNT: 'account'
  INBOUND: 'inbound'
  CONTACTS: 'contacts'
  BILLING: 'billing'
  ASK: 'ask'
  SUPPRESSIONS: 'suppressions'
  RUNS: 'runs'
  EVENTS: 'events'
  IMPORTS: 'imports'
  TOPICS: 'topics'
  CONTACT_PROPERTIES: 'contactProperties'
  IMAGES: 'images'
  SERVER: 'server'
  INBOXES: 'inboxes'
  LABELS: 'labels'
  THREADS: 'threads'
  DRAFTS: 'drafts'
  NOTES: 'notes'
}

export interface DashboardCalls {
  SEND: 'send'
  CREATE: 'create'
  GET: 'get'
  LIST: 'list'
  UPDATE: 'update'
  REMOVE: 'remove'
  VERIFY: 'verify'
  PUBLISH: 'publish'
  PAUSE: 'pause'
  RESUME: 'resume'
  INVITE: 'invite'
  TEST: 'test'
  DELIVERIES: 'deliveries'
  REDELIVER: 'redeliver'
  PLANS: 'plans'
  CHECKOUT: 'checkout'
  PORTAL: 'portal'
  CLOSE: 'close'
  INVOICES: 'invoices'
  BATCH: 'batch'
  CANCEL: 'cancel'
  RETRY: 'retry'
  CHATS: 'chats'
  CHAT: 'chat'
  SAVE: 'save'
  FORGET: 'forget'
  DUPLICATE: 'duplicate'
  ENROLL: 'enroll'
  VERSIONS: 'versions'
  VERSION: 'version'
  STARTERS: 'starters'
  STARTER: 'starter'
  RESTORE: 'restore'
  BACKFILL: 'backfill'
  INSPECT: 'inspect'
  RENDER: 'render'
  EDIT: 'edit'
  JOIN: 'join'
  LEAVE: 'leave'
  ADD: 'add'
  UPLOAD: 'upload'
  ATTACHMENTS: 'attachments'
  ATTACHMENT: 'attachment'
  CONNECTIONS: 'connections'
  CONNECT: 'connect'
  DISCONNECT: 'disconnect'
  CLAIM: 'claim'
  DNS: 'dns'
  DECLINE: 'decline'
  EMAILS: 'emails'
  REPLY: 'reply'
  FORWARD: 'forward'
  WRITE: 'write'
}

export interface DashboardLogOutcomes {
  SUCCESS: 'success'
  CLIENT_ERROR: 'client_error'
  SERVER_ERROR: 'server_error'
}

export interface DashboardMetricEvents {
  SENT: 'sent'
  DELIVERED: 'delivered'
  OPENED: 'opened'
  CLICKED: 'clicked'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
}

export interface DashboardRefusals {
  DOMAIN_INVALID: 'domain_invalid'
  DOMAIN_TAKEN: 'domain_taken'
  DOMAIN_NO_PROVIDER: 'domain_no_provider'
  EMAIL_NO_BODY: 'email_no_body'
  EMAIL_DOMAIN_MISSING: 'email_domain_missing'
  AUDIENCE_MISSING: 'audience_missing'
  BROADCAST_SENT: 'broadcast_sent'
  BROADCAST_PAST: 'broadcast_past'
  ALIAS_TAKEN: 'alias_taken'
  WEBHOOK_URL: 'webhook_url'
  MEMBER_TAKEN: 'member_taken'
  OWNER_STAYS: 'owner_stays'
  WORKSPACE_NAME: 'workspace_name'
  WORKSPACE_PAID: 'workspace_paid'
  WORKSPACE_LIMIT: 'workspace_limit'
  OWNER_ROLE: 'owner_role'
  DOMAIN_LIMIT: 'domain_limit'
  MEMBER_LIMIT: 'member_limit'
  AUTOMATION_NOT_ACTIVE: 'automation_not_active'
  AUTOMATION_ACTIVE: 'automation_active'
  BODY_INVALID: 'body_invalid'
  RANGE_INVALID: 'range_invalid'
  ORIGIN_REFUSED: 'origin_refused'
  SIGN_IN_OFF: 'sign_in_off'
  SERVER_OWNER_ONLY: 'server_owner_only'
  NOT_SELF_HOSTED: 'not_self_hosted'
  PLATFORM_NOT_LINKED: 'platform_not_linked'
  PLATFORM_LINK_REFUSED: 'platform_link_refused'
  PLATFORM_WORKSPACES_FULL: 'platform_workspaces_full'
  PLATFORM_UNREACHABLE: 'platform_unreachable'
  SEND_UNSURE: 'send_unsure'
  SEND_REFUSED: 'send_refused'
  DOMAIN_NOT_VERIFIED: 'domain_not_verified'
  DOMAIN_REFUSED: 'domain_refused'
  CONTACT_TAKEN: 'contact_taken'
  CONTACT_LIMIT: 'contact_limit'
  EMAIL_LIMIT: 'email_limit'
  BROADCAST_EMPTY: 'broadcast_empty'
  BROADCASTS_OFF: 'broadcasts_off'
  UNSUBSCRIBE_INVALID: 'unsubscribe_invalid'
  BILLING_OFF: 'billing_off'
  PLAN_UNSOLD: 'plan_unsold'
  PLAN_CURRENT: 'plan_current'
  PLAN_OVERDUE: 'plan_overdue'
  PAYMENT_REFUSED: 'payment_refused'
  AMOUNT_CHANGED: 'amount_changed'
  NOT_SUBSCRIBED: 'not_subscribed'
  PLAN_UNSURE: 'plan_unsure'
  BILLING_UNREACHABLE: 'billing_unreachable'
  ASK_OFF: 'ask_off'
  ASK_UNREACHABLE: 'ask_unreachable'
  ASK_BUSY: 'ask_busy'
  ASK_CHANGE_UNKNOWN: 'ask_change_unknown'
  ASK_FILE_UNREADABLE: 'ask_file_unreadable'
  ASK_FILE_LARGE: 'ask_file_large'
  ASK_FILES_LARGE: 'ask_files_large'
  ASK_IMAGE_UNSEEN: 'ask_image_unseen'
  EMAIL_NO_SUBJECT: 'email_no_subject'
  EMAIL_NO_SENDER: 'email_no_sender'
  EMAIL_RECIPIENTS_MANY: 'email_recipients_many'
  EMAIL_NOT_SCHEDULED: 'email_not_scheduled'
  EMAIL_SCHEDULE_PAST: 'email_schedule_past'
  EMAIL_SCHEDULE_FAR: 'email_schedule_far'
  TEMPLATE_MISSING: 'template_missing'
  TEMPLATE_VARIABLE_MISSING: 'template_variable_missing'
  TEMPLATE_DESIGNED: 'template_designed'
  TEMPLATE_WRITTEN: 'template_written'
  BROADCAST_DESIGNED: 'broadcast_designed'
  BROADCAST_WRITTEN: 'broadcast_written'
  ATTACHMENTS_TOO_LARGE: 'attachments_too_large'
  IDEMPOTENCY_BUSY: 'idempotency_busy'
  IDEMPOTENCY_MISMATCH: 'idempotency_mismatch'
  EMAIL_CHANGE_REFUSED: 'email_change_refused'
  SUPPRESSION_REFUSED: 'suppression_refused'
  SUPPRESSION_MISSING: 'suppression_missing'
  STATISTICS_REFUSED: 'statistics_refused'
  KEY_DOMAIN: 'key_domain'
  KEY_DOMAIN_ACCESS: 'key_domain_access'
  KEY_UNKNOWN: 'key_unknown'
  KEY_ENROLLED: 'key_enrolled'
  KEY_WIDER: 'key_wider'
  KEY_TEST_ACCESS: 'key_test_access'
  SANDBOX_MIXED: 'sandbox_mixed'
  SANDBOX_ADDRESS: 'sandbox_address'
  SANDBOX_LIMIT: 'sandbox_limit'
  SOURCE_UNREACHABLE: 'source_unreachable'
  CHAT_PERSONAL: 'chat_personal'
  AUTOMATION_INCOMPLETE: 'automation_incomplete'
  AUTOMATION_UNPUBLISHED: 'automation_unpublished'
  AUTOMATION_OFF: 'automation_off'
  BACKFILL_UNSUPPORTED: 'backfill_unsupported'
  AUTOMATION_LARGE: 'automation_large'
  RUN_ENDED: 'run_ended'
  RUN_NOT_FAILED: 'run_not_failed'
  RUN_EXISTS: 'run_exists'
  EVENT_TAKEN: 'event_taken'
  EVENT_DATA: 'event_data'
  CONTACT_MISSING: 'contact_missing'
  PERSON_MISSING: 'person_missing'
  IMPORT_OFF: 'import_off'
  IMPORT_RUNNING: 'import_running'
  IMPORT_ENDED: 'import_ended'
  IMPORT_KEY_RESTRICTED: 'import_key_restricted'
  PROPERTY_TAKEN: 'property_taken'
  PROPERTY_LIMIT: 'property_limit'
  TOPIC_MISSING: 'topic_missing'
  TOPIC_LIMIT: 'topic_limit'
  TOPIC_IN_USE: 'topic_in_use'
  TOPIC_OPTED_OUT: 'topic_opted_out'
  IMAGES_OFF: 'images_off'
  IMAGE_URL: 'image_url'
  IMAGE_LARGE: 'image_large'
  IMAGE_KIND: 'image_kind'
  IMAGE_SVG: 'image_svg'
  STORAGE_FULL: 'storage_full'
  SUPPORT_OFF: 'support_off'
  SUPPORT_REFUSED: 'support_refused'
  SUPPORT_BUSY: 'support_busy'
  SUPPORT_UNDELIVERED: 'support_undelivered'
  ACCOUNT_CONFIRM: 'account_confirm'
  ACCOUNT_SHARED: 'account_shared'
  ACCOUNT_PAID: 'account_paid'
  ACCOUNT_SERVER: 'account_server'
  ACCOUNT_MAIL_OFF: 'account_mail_off'
  TWO_FACTOR_CODE: 'two_factor_code'
  EMAIL_TAKEN: 'email_taken'
  EMAIL_SAME: 'email_same'
  EMAIL_CODE: 'email_code'
  EMAIL_CODES: 'email_codes'
  EMAIL_UNDELIVERED: 'email_undelivered'
  SIGN_IN_STALE: 'sign_in_stale'
  INVITATION_GONE: 'invitation_gone'
  INVITATION_FULL: 'invitation_full'
  ACCESS_TOO_SHORT: 'access_too_short'
  DNS_OFF: 'dns_off'
  DNS_NO_ZONE: 'dns_no_zone'
  DNS_ZONE_CHOICE: 'dns_zone_choice'
  DNS_REFUSED: 'dns_refused'
  DNS_CONNECT_UNAVAILABLE: 'dns_connect_unavailable'
  INBOX_TAKEN: 'inbox_taken'
  INBOX_DOMAIN: 'inbox_domain'
  INBOX_LIMIT: 'inbox_limit'
  FORWARDING_OFF: 'forwarding_off'
  LABEL_TAKEN: 'label_taken'
  LABEL_LIMIT: 'label_limit'
  LABEL_MISSING: 'label_missing'
  ASSIGNEE_MISSING: 'assignee_missing'
  REPLY_NO_RECIPIENT: 'reply_no_recipient'
  FORWARD_FILE: 'forward_file'
  FORWARD_BODY: 'forward_body'
  DRAFT_SENT: 'draft_sent'
  DRAFT_CHANGED: 'draft_changed'
  DRAFT_INCOMPLETE: 'draft_incomplete'
  DRAFT_FILE: 'draft_file'
  FILE_UNREADABLE: 'file_unreadable'
  WRITING_OFF: 'writing_off'
  WRITING_LIMIT: 'writing_limit'
  WRITING_FAILED: 'writing_failed'
}

export interface DashboardRpcCodes {
  PARSE_ERROR: -32700
  INVALID_REQUEST: -32600
  METHOD_NOT_FOUND: -32601
  INVALID_PARAMS: -32602
  INTERNAL_ERROR: -32603
}

export interface DashboardRpcMethods {
  INITIALIZE: 'initialize'
  PING: 'ping'
  TOOLS_LIST: 'tools/list'
  TOOLS_CALL: 'tools/call'
}

export interface DashboardAuthProviderIds {
  EMAIL: 'email'
  GOOGLE: 'google'
  GITHUB: 'github'
}

export interface DashboardAuthRefusals {
  EMAIL_UNVERIFIED: 'email_unverified'
  TOO_MANY_CODES: 'too_many_codes'
  MAIL_OFF: 'mail_off'
  MAIL_FAILED: 'mail_failed'
  SIGN_UPS_CLOSED: 'sign_ups_closed'
  TOO_MANY_ATTEMPTS: 'too_many_attempts'
  INVITATION_GONE: 'invitation_gone'
  INVITATION_EXPIRED: 'invitation_expired'
  ACCOUNT_EXISTS: 'account_exists'
  PASSWORD_WEAK: 'password_weak'
  BOT_CHECK_FAILED: 'bot_check_failed'
  TWO_FACTOR_NEEDED: 'two_factor_needed'
  TWO_FACTOR_EXPIRED: 'two_factor_expired'
  TWO_FACTOR_CODE_WRONG: 'two_factor_code_wrong'
  TWO_FACTOR_ON: 'two_factor_on'
  TWO_FACTOR_OFF: 'two_factor_off'
  TWO_FACTOR_SETUP_GONE: 'two_factor_setup_gone'
  SIGN_IN_STALE: 'sign_in_stale'
  SETUP_DONE: 'setup_done'
  SETUP_CODE_WRONG: 'setup_code_wrong'
  RESET_OFF: 'reset_off'
  RESET_GONE: 'reset_gone'
  WAY_NOT_OFFERED: 'way_not_offered'
}

export interface DashboardBotCheckOutcomes {
  PASSED: 'passed'
  REFUSED: 'refused'
  UNAVAILABLE: 'unavailable'
}

export interface DashboardSignUps {
  OPEN: 'open'
  CLOSED: 'closed'
}
