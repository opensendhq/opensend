export interface SdkPackages {
    SDK: 'sdk'
    MAILBOX: 'mailbox'
    SHARED: 'shared'
}

export const SDK_PACKAGES: SdkPackages = {
    SDK: 'sdk',
    MAILBOX: 'mailbox',
    SHARED: 'shared'
}

export const SDK_PACKAGE_NAMES: Record<string, string> = {
    sdk: '@nextmail/sdk',
    mailbox: '@nextmail/mailbox'
}

export const SDK_PACKAGE_VALUES: Array<string> = Object.values(SDK_PACKAGES)
