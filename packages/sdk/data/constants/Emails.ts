export interface EmailSources {
  COMPOSER: 'composer'
  API: 'api'
  MCP: 'mcp'
  AI: 'ai'
}

export const EMAIL_SOURCES: EmailSources = {
    COMPOSER: 'composer',
    API: 'api',
    MCP: 'mcp',
    AI: 'ai'
}

export interface EmailStatuses {
    QUEUED: 'queued'
    SCHEDULED: 'scheduled'
    SENDING: 'sending'
    SENT: 'sent'
    PARTIAL: 'partial'
    BOUNCED: 'bounced'
    CANCELLED: 'cancelled'
    FAILED: 'failed'
}

export const EMAIL_STATUSES: EmailStatuses = {
    QUEUED: 'queued',
    SCHEDULED: 'scheduled',
    SENDING: 'sending',
    SENT: 'sent',
    PARTIAL: 'partial',
    BOUNCED: 'bounced',
    CANCELLED: 'cancelled',
    FAILED: 'failed'
}

export interface EmailTransports {
    SES: 'ses'
    RESEND: 'resend'
    DEV: 'dev'
    TEST: 'test'
    CONNECTED: 'connected'
}

export const EMAIL_TRANSPORTS: EmailTransports = {
    SES: 'ses',
    RESEND: 'resend',
    DEV: 'dev',
    TEST: 'test',
    CONNECTED: 'connected'
}

export interface RecipientStatuses {
  PENDING: 'pending'
  SUPPRESSED: 'suppressed'
  DELIVERED: 'delivered'
  FAILED: 'failed'
  BOUNCED: 'bounced'
  COMPLAINED: 'complained'
  UNCERTAIN: 'uncertain'
}

export const RECIPIENT_STATUSES: RecipientStatuses = {
    PENDING: 'pending',
    SUPPRESSED: 'suppressed',
    DELIVERED: 'delivered',
    FAILED: 'failed',
    BOUNCED: 'bounced',
    COMPLAINED: 'complained',
    UNCERTAIN: 'uncertain'
}

export interface RecipientKinds {
  TO: 'to'
  CC: 'cc'
  BCC: 'bcc'
}

export const RECIPIENT_KINDS: RecipientKinds = {
    TO: 'to',
    CC: 'cc',
    BCC: 'bcc'
}

export interface AttachmentDeliveryModes {
  MIME: 'mime'
  LINK: 'link'
  AUTO: 'auto'
}

export const ATTACHMENT_DELIVERY_MODES: AttachmentDeliveryModes = {
    MIME: 'mime',
    LINK: 'link',
    AUTO: 'auto'
}