import type { UnsubscribeSource } from '@/ts/suppressions/UnsubscribeSource'

export type UnsubscribeResource = {
    object: 'unsubscribe'
    email: string
    source: UnsubscribeSource
    broadcastId: string | null
    automationId: string | null
    removable: boolean
    createdAt: string
}