import type { SessionDeviceKind } from '@/ts/account/SessionDeviceKind'

export type SessionDevice = {
    kind: SessionDeviceKind
    browser: string | null
    os: string | null
    name: string | null
    appVersion: string | null
}