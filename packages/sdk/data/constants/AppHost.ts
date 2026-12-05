export interface AppHostStatuses {
    NONE: 'none'
    PENDING: 'pending'
    ACTIVE: 'active'
    FAILED: 'failed'
}

export const APP_HOST_STATUSES: AppHostStatuses = {
    NONE: 'none',
    PENDING: 'pending',
    ACTIVE: 'active',
    FAILED: 'failed'
}

export interface AppHostSenderWaits {
    LOGO: 'logo'
    SIGNING: 'signing'
}

export const APP_HOST_SENDER_WAITS: AppHostSenderWaits = {
    LOGO: 'logo',
    SIGNING: 'signing'
}