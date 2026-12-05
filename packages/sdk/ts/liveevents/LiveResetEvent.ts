import type { LiveStreamEvents } from '@/data/constants/LiveEvents'
import type { LiveResetData } from '@/ts/liveevents/LiveResetData'

export type LiveResetEvent = {
    id: string
    type: LiveStreamEvents['RESET']
    occurredAt: string
    data: LiveResetData
}