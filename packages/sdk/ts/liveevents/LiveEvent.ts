import type { LiveEventTypes } from '@/data/constants/LiveEvents'
import type { LiveEventDataMap } from '@/ts/liveevents/LiveEventDataMap'

export type LiveEvent = {
    [Key in keyof LiveEventTypes]: {
        id: string
        type: LiveEventTypes[Key]
        occurredAt: string
        data: LiveEventDataMap[Key]
    }
}[keyof LiveEventTypes]