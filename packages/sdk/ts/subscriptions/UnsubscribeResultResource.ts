import type { UnsubscribeMethod } from '@/ts/subscriptions/UnsubscribeMethod'

export type UnsubscribeResultResource = {
    object: 'unsubscribe'
    subscriptionId: string
    threadId?: string
    method: UnsubscribeMethod
    url: string | null
    binned: number
    archived: number
}