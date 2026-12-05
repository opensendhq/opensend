import type { PasskeyTransport } from '@/ts/account/PasskeyTransport'

export type PasskeyResource = {
    object: 'passkey'
    id: string
    name: string
    synced: boolean
    transports: Array<PasskeyTransport>
    createdAt: string
    lastUsedAt: string | null
}