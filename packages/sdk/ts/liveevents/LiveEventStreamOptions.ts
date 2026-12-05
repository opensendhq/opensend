import type { RequestScope } from '@/ts/core/RequestScope'
import type { LiveEventType } from '@/ts/liveevents/LiveEventType'

export type LiveEventStreamOptions = RequestScope & {
    types?: Array<LiveEventType>
    address?: string
    lastEventId?: string
}