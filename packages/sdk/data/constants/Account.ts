export interface EmailNotificationCategories {
    ACCOUNT: 'account'
    BILLING: 'billing'
    ACTIVITY: 'activity'
    PRODUCT: 'product'
}

export interface UsernameStatuses {
    AVAILABLE: 'available'
    CURRENT: 'current'
    TAKEN: 'taken'
    RESERVED: 'reserved'
    INVALID: 'invalid'
    TOO_SHORT: 'too_short'
    TOO_LONG: 'too_long'
}

export interface ConnectedAppKinds {
    APP: 'app'
    CLI: 'cli'
}

export interface ConnectedAppStatuses {
    ACTIVE: 'active'
    EXPIRED: 'expired'
    NEEDS_APPROVAL: 'needs-approval'
    ACCESS_LOST: 'access-lost'
}

export interface SessionAuthMethods {
    PASSWORD: 'password'
    TOTP: 'totp'
    BACKUP_CODE: 'backup-code'
    PASSKEY: 'passkey'
    EMAIL_LINK: 'email-link'
    HANDOFF: 'handoff'
    SOCIAL: 'social'
    SUPPORT: 'support'
}

export interface SessionDeviceKinds {
    BROWSER: 'browser'
    APP: 'app'
    UNKNOWN: 'unknown'
}

export interface PasskeyTransports {
    INTERNAL: 'internal'
    HYBRID: 'hybrid'
    USB: 'usb'
    NFC: 'nfc'
    BLE: 'ble'
    SMART_CARD: 'smart-card'
    CABLE: 'cable'
}

export interface PushPlatforms {
    IOS: 'ios'
    ANDROID: 'android'
}

export interface SignInProviders {
    GOOGLE: 'google'
    GITHUB: 'github'
}
