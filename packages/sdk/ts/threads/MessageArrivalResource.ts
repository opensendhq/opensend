import type { MessageArrivalSender } from '@/ts/threads/MessageArrivalSender'

export type MessageArrivalResource = {
    object: 'message_arrival'
    threadId: string
    messageId: string
    address: string | null
    from: MessageArrivalSender
    subject: string
    receivedAt: string
}