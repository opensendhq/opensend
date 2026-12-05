import type { SessionAuthMethod } from '@/ts/account/SessionAuthMethod'
import type { SessionDevice } from '@/ts/account/SessionDevice'

export type SessionResource = {
    object: 'session'
    id: string
    current: boolean
    device: SessionDevice
    authMethod: SessionAuthMethod | null
    country: string | null
    city: string | null
    createdAt: string
    lastActiveAt: string
    expiresAt: string
}