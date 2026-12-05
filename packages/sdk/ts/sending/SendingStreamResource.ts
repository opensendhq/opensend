import type { SendStream } from '@/ts/sending/SendStream'
import type { SendingStreamLimits } from '@/ts/sending/SendingStreamLimits'
import type { SendingStreamPauseReason } from '@/ts/sending/SendingStreamPauseReason'
import type { SendingStreamStatus } from '@/ts/sending/SendingStreamStatus'
import type { SendingStreamWindow } from '@/ts/sending/SendingStreamWindow'

export type SendingStreamResource = {
    object: 'sending_stream'
    stream: SendStream
    status: SendingStreamStatus
    pausedAt: string | null
    pausedReason: SendingStreamPauseReason | null
    resumedAt: string | null
    window: SendingStreamWindow
    limits: SendingStreamLimits
}