import type { ChatMessagePart } from '@/ts/chats/ChatMessagePart'
import type { ChatMessageRole } from '@/ts/chats/ChatMessageRole'

export type ChatMessageResource = {
    object: 'chat_message'
    id: string
    chatId: string
    position: number
    role: ChatMessageRole
    createdAt: string | null
    text: string
    parts: Array<ChatMessagePart>
}