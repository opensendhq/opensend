import type { SendStream } from '@/ts/sending/SendStream'

export type SendingResumedEventData = {
    stream: SendStream
    resumedAt: string
}