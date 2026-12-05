export interface SendStreams {
    TRANSACTIONAL: 'transactional'
    BROADCAST: 'broadcast'
}

export const SEND_STREAMS: SendStreams = {
    TRANSACTIONAL: 'transactional',
    BROADCAST: 'broadcast'
}

export interface SendingStreamStatuses {
    ACTIVE: 'active'
    PAUSED: 'paused'
}

export const SENDING_STREAM_STATUSES: SendingStreamStatuses = {
    ACTIVE: 'active',
    PAUSED: 'paused'
}

export interface SendingStreamPauseReasons {
    BOUNCE_RATE: 'bounce_rate'
    COMPLAINT_RATE: 'complaint_rate'
}

export const SENDING_STREAM_PAUSE_REASONS: SendingStreamPauseReasons = {
    BOUNCE_RATE: 'bounce_rate',
    COMPLAINT_RATE: 'complaint_rate'
}

export interface DedicatedIpStatuses {
    AVAILABLE: 'available'
    WARMING: 'warming'
    READY: 'ready'
    RELEASED: 'released'
}

export const DEDICATED_IP_STATUSES: DedicatedIpStatuses = {
    AVAILABLE: 'available',
    WARMING: 'warming',
    READY: 'ready',
    RELEASED: 'released'
}

export interface SendingPoolStatuses {
    PENDING: 'pending'
    WARMING: 'warming'
    ACTIVE: 'active'
    RELEASING: 'releasing'
    RELEASED: 'released'
    FAILED: 'failed'
}

export const SENDING_POOL_STATUSES: SendingPoolStatuses = {
    PENDING: 'pending',
    WARMING: 'warming',
    ACTIVE: 'active',
    RELEASING: 'releasing',
    RELEASED: 'released',
    FAILED: 'failed'
}