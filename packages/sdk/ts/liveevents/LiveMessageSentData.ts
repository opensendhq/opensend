import type { LiveEventData } from '@/ts/liveevents/LiveEventData'

export type LiveMessageSentData = LiveEventData & {
    emailId: string | null
}