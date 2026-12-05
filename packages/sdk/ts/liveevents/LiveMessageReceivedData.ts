import type { LiveEventData } from '@/ts/liveevents/LiveEventData'

export type LiveMessageReceivedData = LiveEventData & {
    labelIds: Array<string>
}