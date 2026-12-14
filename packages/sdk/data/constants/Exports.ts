export interface ExportStatuses {
    QUEUED: 'queued'
    RUNNING: 'running'
    READY: 'ready'
    FAILED: 'failed'
    EXPIRED: 'expired'
}

export interface ExportPhases {
    PLANNING: 'planning'
    MAIL: 'mail'
    RECORDS: 'records'
    FINISHING: 'finishing'
}

export interface ExportRefusals {
    NOT_PERMITTED: 'not-permitted'
    MAILBOX_LOGIN: 'mailbox-login'
    TWO_FACTOR_REQUIRED: 'two-factor-required'
}
