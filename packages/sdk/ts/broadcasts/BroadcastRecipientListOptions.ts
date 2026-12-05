import type { ListOptions } from '@/ts/core/ListOptions'
import type { BroadcastRecipientFilter } from '@/ts/broadcasts/BroadcastRecipientFilter'

export type BroadcastRecipientListOptions = ListOptions & {
    filter?: BroadcastRecipientFilter
    q?: string
}