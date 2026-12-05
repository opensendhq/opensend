export interface ConnectedMailboxStatuses {
    ACTIVE: 'active'
    PAUSED: 'paused'
    NEEDS_SIGN_IN: 'needs-sign-in'
    FAILING: 'failing'
}

export const CONNECTED_MAILBOX_STATUSES: ConnectedMailboxStatuses = {
    ACTIVE: 'active',
    PAUSED: 'paused',
    NEEDS_SIGN_IN: 'needs-sign-in',
    FAILING: 'failing'
}

export interface ConnectedMailboxMethods {
    IMAP: 'imap'
    MICROSOFT: 'microsoft'
}

export const CONNECTED_MAILBOX_METHODS: ConnectedMailboxMethods = {
    IMAP: 'imap',
    MICROSOFT: 'microsoft'
}

export interface ConnectedMailboxPauseReasons {
    BY_PERSON: 'by-person'
    SIGN_IN: 'sign-in'
    UNREACHABLE: 'unreachable'
}

export const CONNECTED_MAILBOX_PAUSE_REASONS: ConnectedMailboxPauseReasons = {
    BY_PERSON: 'by-person',
    SIGN_IN: 'sign-in',
    UNREACHABLE: 'unreachable'
}