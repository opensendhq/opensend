import type { EventStreamRecord } from '@/ts/core/EventStreamRecord'

export type EventStreamRead = {
    records: Array<EventStreamRecord>
    done: boolean
    failed: boolean
}