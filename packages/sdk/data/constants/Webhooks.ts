export interface WebhookEvents {
    EMAIL_RECEIVED: 'email.received'
    EMAIL_REPLIED: 'email.replied'
    EMAIL_SENT: 'email.sent'
    EMAIL_FAILED: 'email.failed'
    EMAIL_CANCELLED: 'email.cancelled'
    EMAIL_SCHEDULED: 'email.scheduled'
    EMAIL_QUEUED: 'email.queued'
    EMAIL_DELIVERED: 'email.delivered'
    EMAIL_DELIVERY_DELAYED: 'email.delivery_delayed'
    EMAIL_BOUNCED: 'email.bounced'
    EMAIL_COMPLAINED: 'email.complained'
    EMAIL_SUPPRESSED: 'email.suppressed'
    EMAIL_OPENED: 'email.opened'
    EMAIL_CLICKED: 'email.clicked'
    EMAIL_DOWNLOADED: 'email.downloaded'
    EMAIL_ROUTED: 'email.routed'
    DOMAIN_VERIFIED: 'domain.verified'
    DOMAIN_SENDING_CHANGED: 'domain.sending_changed'
    DOMAIN_DELETED: 'domain.deleted'
    DOMAIN_ACCESS_GRANTED: 'domain.access_granted'
    DOMAIN_ACCESS_REVOKED: 'domain.access_revoked'
    SUPPRESSION_ADDED: 'suppression.added'
    SUPPRESSION_REMOVED: 'suppression.removed'
    FILE_UPLOADED: 'file.uploaded'
    FILE_DELETED: 'file.deleted'
    FORM_SUBMITTED: 'form.submitted'
    FORM_CONFIRMED: 'form.confirmed'
    AUTOMATION_ENTERED: 'automation.entered'
    AUTOMATION_EXITED: 'automation.exited'
    AUTOMATION_PAUSED: 'automation.paused'
    AUTOMATION_RESUMED: 'automation.resumed'
    AUTOMATION_WEBHOOK: 'automation.webhook'
    CONTACT_CREATED: 'contact.created'
    CONTACT_UPDATED: 'contact.updated'
    CONTACT_DELETED: 'contact.deleted'
    CONTACT_UNSUBSCRIBED: 'contact.unsubscribed'
    CONTACT_RESUBSCRIBED: 'contact.resubscribed'
    SENDING_PAUSED: 'sending.paused'
    SENDING_RESUMED: 'sending.resumed'
    CONNECTOR_CONNECTED: 'connector.connected'
    CONNECTOR_DISCONNECTED: 'connector.disconnected'
    CONNECTOR_NEEDS_ATTENTION: 'connector.needs_attention'
    TASK_RUN_COMPLETED: 'task.run.completed'
    TASK_RUN_FAILED: 'task.run.failed'
    TASK_RUN_CANCELLED: 'task.run.cancelled'
    APPROVAL_REQUESTED: 'approval.requested'
    BOOKING_CREATED: 'booking.created'
    BOOKING_CONFIRMED: 'booking.confirmed'
    BOOKING_RESCHEDULED: 'booking.rescheduled'
    BOOKING_CANCELLED: 'booking.cancelled'
    BROADCAST_SENDING: 'broadcast.sending'
    BROADCAST_SENT: 'broadcast.sent'
    BROADCAST_FAILED: 'broadcast.failed'
    BROADCAST_CANCELLED: 'broadcast.cancelled'
    ADDRESS_EXPIRED: 'address.expired'
    ADDRESS_ACCESS_GRANTED: 'address.access_granted'
    ADDRESS_ACCESS_REVOKED: 'address.access_revoked'
}

export const WEBHOOK_EVENTS: WebhookEvents = {
    EMAIL_RECEIVED: 'email.received',
    EMAIL_REPLIED: 'email.replied',
    EMAIL_SENT: 'email.sent',
    EMAIL_FAILED: 'email.failed',
    EMAIL_CANCELLED: 'email.cancelled',
    EMAIL_SCHEDULED: 'email.scheduled',
    EMAIL_QUEUED: 'email.queued',
    EMAIL_DELIVERED: 'email.delivered',
    EMAIL_DELIVERY_DELAYED: 'email.delivery_delayed',
    EMAIL_BOUNCED: 'email.bounced',
    EMAIL_COMPLAINED: 'email.complained',
    EMAIL_SUPPRESSED: 'email.suppressed',
    EMAIL_OPENED: 'email.opened',
    EMAIL_CLICKED: 'email.clicked',
    EMAIL_DOWNLOADED: 'email.downloaded',
    EMAIL_ROUTED: 'email.routed',
    DOMAIN_VERIFIED: 'domain.verified',
    DOMAIN_SENDING_CHANGED: 'domain.sending_changed',
    DOMAIN_DELETED: 'domain.deleted',
    DOMAIN_ACCESS_GRANTED: 'domain.access_granted',
    DOMAIN_ACCESS_REVOKED: 'domain.access_revoked',
    SUPPRESSION_ADDED: 'suppression.added',
    SUPPRESSION_REMOVED: 'suppression.removed',
    FILE_UPLOADED: 'file.uploaded',
    FILE_DELETED: 'file.deleted',
    FORM_SUBMITTED: 'form.submitted',
    FORM_CONFIRMED: 'form.confirmed',
    AUTOMATION_ENTERED: 'automation.entered',
    AUTOMATION_EXITED: 'automation.exited',
    AUTOMATION_PAUSED: 'automation.paused',
    AUTOMATION_RESUMED: 'automation.resumed',
    AUTOMATION_WEBHOOK: 'automation.webhook',
    CONTACT_CREATED: 'contact.created',
    CONTACT_UPDATED: 'contact.updated',
    CONTACT_DELETED: 'contact.deleted',
    CONTACT_UNSUBSCRIBED: 'contact.unsubscribed',
    CONTACT_RESUBSCRIBED: 'contact.resubscribed',
    SENDING_PAUSED: 'sending.paused',
    SENDING_RESUMED: 'sending.resumed',
    CONNECTOR_CONNECTED: 'connector.connected',
    CONNECTOR_DISCONNECTED: 'connector.disconnected',
    CONNECTOR_NEEDS_ATTENTION: 'connector.needs_attention',
    TASK_RUN_COMPLETED: 'task.run.completed',
    TASK_RUN_FAILED: 'task.run.failed',
    TASK_RUN_CANCELLED: 'task.run.cancelled',
    APPROVAL_REQUESTED: 'approval.requested',
    BOOKING_CREATED: 'booking.created',
    BOOKING_CONFIRMED: 'booking.confirmed',
    BOOKING_RESCHEDULED: 'booking.rescheduled',
    BOOKING_CANCELLED: 'booking.cancelled',
    BROADCAST_SENDING: 'broadcast.sending',
    BROADCAST_SENT: 'broadcast.sent',
    BROADCAST_FAILED: 'broadcast.failed',
    BROADCAST_CANCELLED: 'broadcast.cancelled',
    ADDRESS_EXPIRED: 'address.expired',
    ADDRESS_ACCESS_GRANTED: 'address.access_granted',
    ADDRESS_ACCESS_REVOKED: 'address.access_revoked'
}

export interface MailboxBounceOutcomes {
    FAILED: 'failed'
    DELAYED: 'delayed'
    DELIVERED: 'delivered'
    RELAYED: 'relayed'
    EXPANDED: 'expanded'
}

export const MAILBOX_BOUNCE_OUTCOMES: MailboxBounceOutcomes = {
    FAILED: 'failed',
    DELAYED: 'delayed',
    DELIVERED: 'delivered',
    RELAYED: 'relayed',
    EXPANDED: 'expanded'
}

export interface EmailFailureStages {
    SCHEDULE: 'schedule'
    TRANSPORT: 'transport'
}

export const EMAIL_FAILURE_STAGES: EmailFailureStages = {
    SCHEDULE: 'schedule',
    TRANSPORT: 'transport'
}

export interface DomainDeletedReasons {
    REMOVED: 'removed'
    NEVER_VERIFIED: 'never_verified'
    MOVED: 'moved'
}

export const DOMAIN_DELETED_REASONS: DomainDeletedReasons = {
    REMOVED: 'removed',
    NEVER_VERIFIED: 'never_verified',
    MOVED: 'moved'
}

export interface RuleFiledFolders {
    ARCHIVE: 'archive'
    SPAM: 'spam'
    TRASH: 'trash'
}

export const RULE_FILED_FOLDERS: RuleFiledFolders = {
    ARCHIVE: 'archive',
    SPAM: 'spam',
    TRASH: 'trash'
}

export interface WebhookDeliveryStatuses {
  DELIVERED: 'delivered'
  FAILED: 'failed'
}

export const WEBHOOK_DELIVERY_STATUSES: WebhookDeliveryStatuses = {
    DELIVERED: 'delivered',
    FAILED: 'failed'
}

export interface WebhookChangeTypes {
  CREATED: 'created'
  UPDATED: 'updated'
  ENABLED: 'enabled'
  DISABLED: 'disabled'
  AUTO_DISABLED: 'auto_disabled'
  SECRET_ROTATED: 'secret_rotated'
  TESTED: 'tested'
  REPLAYED: 'replayed'
  REMOVED: 'removed'
}

export const WEBHOOK_CHANGE_TYPES: WebhookChangeTypes = {
    CREATED: 'created',
    UPDATED: 'updated',
    ENABLED: 'enabled',
    DISABLED: 'disabled',
    AUTO_DISABLED: 'auto_disabled',
    SECRET_ROTATED: 'secret_rotated',
    TESTED: 'tested',
    REPLAYED: 'replayed',
    REMOVED: 'removed'
}

export interface WebhookReplayErrorCodes {
  RESOURCE_NOT_FOUND: 'resource_not_found'
  WEBHOOK_DISABLED: 'webhook_disabled'
  EVENT_NOT_SUBSCRIBED: 'event_not_subscribed'
  EVENT_OUT_OF_SCOPE: 'event_out_of_scope'
  DELIVERY_NOT_REPLAYABLE: 'delivery_not_replayable'
  RETRY_IN_PROGRESS: 'retry_in_progress'
  REPLAY_IN_PROGRESS: 'replay_in_progress'
}

export const WEBHOOK_REPLAY_ERROR_CODES: WebhookReplayErrorCodes = {
    RESOURCE_NOT_FOUND: 'resource_not_found',
    WEBHOOK_DISABLED: 'webhook_disabled',
    EVENT_NOT_SUBSCRIBED: 'event_not_subscribed',
    EVENT_OUT_OF_SCOPE: 'event_out_of_scope',
    DELIVERY_NOT_REPLAYABLE: 'delivery_not_replayable',
    RETRY_IN_PROGRESS: 'retry_in_progress',
    REPLAY_IN_PROGRESS: 'replay_in_progress'
}

export interface WebhookRetryPolicies {
  STANDARD: 'standard'
  EXTENDED: 'extended'
}

export const WEBHOOK_RETRY_POLICIES: WebhookRetryPolicies = {
    STANDARD: 'standard',
    EXTENDED: 'extended'
}

export interface WebhookDeadLetterStatuses {
  OPEN: 'open'
  REPLAYED: 'replayed'
  DISCARDED: 'discarded'
}

export const WEBHOOK_DEAD_LETTER_STATUSES: WebhookDeadLetterStatuses = {
    OPEN: 'open',
    REPLAYED: 'replayed',
    DISCARDED: 'discarded'
}

export interface WebhookDeadLetterFilters {
  OPEN: 'open'
  REPLAYED: 'replayed'
  DISCARDED: 'discarded'
  ALL: 'all'
}

export const WEBHOOK_DEAD_LETTER_FILTERS: WebhookDeadLetterFilters = {
    OPEN: 'open',
    REPLAYED: 'replayed',
    DISCARDED: 'discarded',
    ALL: 'all'
}

export interface WebhookDeadLetterReplayOutcomes {
  DELIVERED: 'delivered'
  FAILED: 'failed'
  REFUSED: 'refused'
  SKIPPED: 'skipped'
}

export const WEBHOOK_DEAD_LETTER_REPLAY_OUTCOMES: WebhookDeadLetterReplayOutcomes = {
    DELIVERED: 'delivered',
    FAILED: 'failed',
    REFUSED: 'refused',
    SKIPPED: 'skipped'
}

export interface WebhookHeaders {
    SIGNATURE: string
    EVENT: string
    DELIVERY: string
}

export const WEBHOOK_HEADERS: WebhookHeaders = {
    SIGNATURE: 'X-Webhook-Signature',
    EVENT: 'X-Webhook-Event',
    DELIVERY: 'X-Webhook-Delivery'
}

export interface WebhookSignatureFormat {
    VERSION: string
    TIMESTAMP: string
    PAIR_SEPARATOR: string
    VALUE_SEPARATOR: string
    TOLERANCE_SECONDS: number
}

export const WEBHOOK_SIGNATURE: WebhookSignatureFormat = {
    VERSION: 'v1',
    TIMESTAMP: 't',
    PAIR_SEPARATOR: ',',
    VALUE_SEPARATOR: '=',
    TOLERANCE_SECONDS: 300
}

export const HMAC_SIGN_USAGES: Array<KeyUsage> = ['sign']

export interface WebhookMessages {
    MISSING_HEADER: string
    MALFORMED_HEADER: string
    OUT_OF_TOLERANCE: string
    MISMATCH: string
    NO_WEBCRYPTO: string
}

export const WEBHOOK_MESSAGES: WebhookMessages = {
    MISSING_HEADER: 'Missing the X-Webhook-Signature header.',
    MALFORMED_HEADER:
        'X-Webhook-Signature is not in the form t=<seconds>,v1=<hex>.',
    OUT_OF_TOLERANCE:
        'Webhook timestamp is {{drift}}s out of tolerance ({{tolerance}}s).',
    MISMATCH: 'Webhook signature does not match the payload.',
    NO_WEBCRYPTO:
        'No WebCrypto is available. Verifying a webhook signature needs globalThis.crypto.subtle, which Node 20+, Bun, Deno, Cloudflare Workers and browsers over HTTPS all provide.'
}

export interface WebhookRoutedSources {
    ADDRESS: 'address'
    ROUTE: 'route'
}

export const WEBHOOK_ROUTED_SOURCES: WebhookRoutedSources = {
    ADDRESS: 'address',
    ROUTE: 'route'
}