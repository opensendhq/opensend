import type { MessageArrivalResource } from '@/ts/threads/MessageArrivalResource'

export type MessageWaitResource = {
    object: 'message_wait'
    message: MessageArrivalResource | null
    waitedMs: number
}