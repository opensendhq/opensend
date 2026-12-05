import type { ChatStopStatus } from '@/ts/chats/ChatStopStatus'

export type ChatTurnStopResource = {
    object: 'chat_turn'
    chatId: string
    turnId: string | null
    status: ChatStopStatus
}