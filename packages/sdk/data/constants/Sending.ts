export interface SendStreams {
    TRANSACTIONAL: 'transactional'
    BROADCAST: 'broadcast'
}

export interface SendingStreamStatuses {
    ACTIVE: 'active'
    PAUSED: 'paused'
}

export interface SendingStreamPauseReasons {
    BOUNCE_RATE: 'bounce_rate'
    COMPLAINT_RATE: 'complaint_rate'
}

export interface DedicatedIpStatuses {
    AVAILABLE: 'available'
    WARMING: 'warming'
    READY: 'ready'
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
