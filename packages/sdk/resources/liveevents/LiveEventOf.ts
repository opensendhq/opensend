import type { EventStreamRecord, LiveEventResource, LiveResetReason } from '@/ts'

import { LIVE_EVENT_TYPES, LIVE_RESET_REASONS, LIVE_STREAM_EVENTS } from '@/data/runtime'

const liveEventTypes = new Set<string>(Object.values(LIVE_EVENT_TYPES))

const Payload = (data: string): Record<string, unknown> | null => {
    try {
        const parsed: unknown = JSON.parse(data)

        return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null
    }

    catch {
        return null
    }
}

const LiveEventOf = (record: EventStreamRecord, resumeId: string): LiveEventResource | null => {
    if (record.data === null) return null

    const payload = Payload(record.data)

    if (record.event === LIVE_STREAM_EVENTS.RESET) {
        const reason = typeof payload?.reason === 'string' ? payload.reason as LiveResetReason : LIVE_RESET_REASONS.UNKNOWN

        return { id: resumeId, type: LIVE_STREAM_EVENTS.RESET, occurredAt: new Date().toISOString(), data: { reason } }
    }

    if (!liveEventTypes.has(record.event) || payload === null) return null

    return payload as LiveEventResource
}

export default LiveEventOf