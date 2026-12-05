import type { ChatMessageResource } from '@/ts/chats/ChatMessageResource'
import type { ChatPendingToolCall } from '@/ts/chats/ChatPendingToolCall'
import type { ChatStopReason } from '@/ts/chats/ChatStopReason'
import type { ChatTurnStatus } from '@/ts/chats/ChatTurnStatus'

export type ChatTurnResource = {
    object: 'chat_turn'
    chatId: string
    turnId: string | null
    status: ChatTurnStatus
    stopReason: ChatStopReason | null
    messages: Array<ChatMessageResource>
    pendingToolCalls: Array<ChatPendingToolCall>
    error: string | null
}