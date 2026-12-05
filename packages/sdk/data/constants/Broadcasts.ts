export interface BroadcastStatuses {
    DRAFT: 'draft'
    SCHEDULED: 'scheduled'
    QUEUED: 'queued'
    SENDING: 'sending'
    SENT: 'sent'
    CANCELLED: 'cancelled'
    FAILED: 'failed'
}

export const BROADCAST_STATUSES: BroadcastStatuses = {
    DRAFT: 'draft',
    SCHEDULED: 'scheduled',
    QUEUED: 'queued',
    SENDING: 'sending',
    SENT: 'sent',
    CANCELLED: 'cancelled',
    FAILED: 'failed'
}

export interface BroadcastRecipientFilters {
    PENDING: 'pending'
    SENT: 'sent'
    DELIVERED: 'delivered'
    OPENED: 'opened'
    NOT_OPENED: 'not_opened'
    CLICKED: 'clicked'
    BOUNCED: 'bounced'
    COMPLAINED: 'complained'
    FAILED: 'failed'
    UNSUBSCRIBED: 'unsubscribed'
}

export const BROADCAST_RECIPIENT_FILTERS: BroadcastRecipientFilters = {
    PENDING: 'pending',
    SENT: 'sent',
    DELIVERED: 'delivered',
    OPENED: 'opened',
    NOT_OPENED: 'not_opened',
    CLICKED: 'clicked',
    BOUNCED: 'bounced',
    COMPLAINED: 'complained',
    FAILED: 'failed',
    UNSUBSCRIBED: 'unsubscribed'
}

export interface BroadcastAbMetrics {
    OPENS: 'opens'
    CLICKS: 'clicks'
}

export const BROADCAST_AB_METRICS: BroadcastAbMetrics = {
    OPENS: 'opens',
    CLICKS: 'clicks'
}

export interface BroadcastAbPhases {
    TESTING: 'testing'
    WAITING: 'waiting'
    WINNER: 'winner'
}

export const BROADCAST_AB_PHASES: BroadcastAbPhases = {
    TESTING: 'testing',
    WAITING: 'waiting',
    WINNER: 'winner'
}