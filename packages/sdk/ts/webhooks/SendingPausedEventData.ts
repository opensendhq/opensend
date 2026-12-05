import type { SendStream } from '@/ts/sending/SendStream'
import type { SendingStreamPauseReason } from '@/ts/sending/SendingStreamPauseReason'

export type SendingPausedEventData = {
    stream: SendStream
    reason: SendingStreamPauseReason
    recipients: number
    bounced: number
    complained: number
    pausedAt: string
}