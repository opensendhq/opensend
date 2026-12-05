import type { LiveEventData } from '@/ts/liveevents/LiveEventData'

export type LiveThreadChangedData = LiveEventData & {
    addedLabelIds: Array<string>
    removedLabelIds: Array<string>
}