export interface ExportStatuses {
    QUEUED: 'queued'
    RUNNING: 'running'
    READY: 'ready'
    FAILED: 'failed'
    EXPIRED: 'expired'
}

export const EXPORT_STATUSES: ExportStatuses = {
    QUEUED: 'queued',
    RUNNING: 'running',
    READY: 'ready',
    FAILED: 'failed',
    EXPIRED: 'expired'
}

export interface ExportPhases {
    PLANNING: 'planning'
    MAIL: 'mail'
    RECORDS: 'records'
    FINISHING: 'finishing'
}

export const EXPORT_PHASES: ExportPhases = {
    PLANNING: 'planning',
    MAIL: 'mail',
    RECORDS: 'records',
    FINISHING: 'finishing'
}

export interface ExportRefusals {
    NOT_PERMITTED: 'not-permitted'
    MAILBOX_LOGIN: 'mailbox-login'
    TWO_FACTOR_REQUIRED: 'two-factor-required'
}

export const EXPORT_REFUSALS: ExportRefusals = {
    NOT_PERMITTED: 'not-permitted',
    MAILBOX_LOGIN: 'mailbox-login',
    TWO_FACTOR_REQUIRED: 'two-factor-required'
}