import type { LiveEventData } from '@/ts/liveevents/LiveEventData'
import type { LiveMessageReceivedData } from '@/ts/liveevents/LiveMessageReceivedData'
import type { LiveMessageSentData } from '@/ts/liveevents/LiveMessageSentData'
import type { LiveMessageStatusChangedData } from '@/ts/liveevents/LiveMessageStatusChangedData'
import type { LiveThreadChangedData } from '@/ts/liveevents/LiveThreadChangedData'

export type LiveEventDataMap = {
    MESSAGE_RECEIVED: LiveMessageReceivedData
    MESSAGE_SENT: LiveMessageSentData
    THREAD_CHANGED: LiveThreadChangedData
    THREAD_DELETED: LiveEventData
    MESSAGE_STATUS_CHANGED: LiveMessageStatusChangedData
}