export interface LiveEventTypes {
    MESSAGE_RECEIVED: 'message.received'
    MESSAGE_SENT: 'message.sent'
    THREAD_CHANGED: 'thread.changed'
    THREAD_DELETED: 'thread.deleted'
    MESSAGE_STATUS_CHANGED: 'message.status_changed'
}

export const LIVE_EVENT_TYPES: LiveEventTypes = {
    MESSAGE_RECEIVED: 'message.received',
    MESSAGE_SENT: 'message.sent',
    THREAD_CHANGED: 'thread.changed',
    THREAD_DELETED: 'thread.deleted',
    MESSAGE_STATUS_CHANGED: 'message.status_changed'
}

export interface LiveSendStatuses {
    DELIVERED: 'delivered'
    DELIVERY_DELAYED: 'delivery_delayed'
    BOUNCED: 'bounced'
    COMPLAINED: 'complained'
    FAILED: 'failed'
    SUPPRESSED: 'suppressed'
    CANCELLED: 'cancelled'
}

export const LIVE_SEND_STATUSES: LiveSendStatuses = {
    DELIVERED: 'delivered',
    DELIVERY_DELAYED: 'delivery_delayed',
    BOUNCED: 'bounced',
    COMPLAINED: 'complained',
    FAILED: 'failed',
    SUPPRESSED: 'suppressed',
    CANCELLED: 'cancelled'
}

export interface LiveStreamEvents {
    READY: 'ready'
    RESET: 'reset'
    END: 'end'
}

export const LIVE_STREAM_EVENTS: LiveStreamEvents = {
    READY: 'ready',
    RESET: 'reset',
    END: 'end'
}

export interface LiveResetReasons {
    EXPIRED: 'expired'
    UNKNOWN: 'unknown'
}

export const LIVE_RESET_REASONS: LiveResetReasons = {
    EXPIRED: 'expired',
    UNKNOWN: 'unknown'
}

export interface LiveStreamTiming {
    BASE_BACKOFF_MS: number
    MAX_BACKOFF_MS: number
    DEFAULT_RETRY_MS: number
    MAX_RETRY_AFTER_MS: number
    IDLE_TIMEOUT_MS: number
}

export const LIVE_STREAM_TIMING: LiveStreamTiming = {
    BASE_BACKOFF_MS: 1_000,
    MAX_BACKOFF_MS: 30_000,
    DEFAULT_RETRY_MS: 3_000,
    MAX_RETRY_AFTER_MS: 300_000,
    IDLE_TIMEOUT_MS: 60_000
}