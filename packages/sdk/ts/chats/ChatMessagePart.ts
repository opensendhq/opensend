import type { ChatMessagePartType } from '@/ts/chats/ChatMessagePartType'
import type { ChatToolCallStatus } from '@/ts/chats/ChatToolCallStatus'

export type ChatMessagePart = {
    type: ChatMessagePartType
    text?: string
    toolCallId?: string
    toolName?: string
    args?: unknown
    result?: unknown
    status?: ChatToolCallStatus
    name?: string
    mediaType?: string
    url?: string | null
    fileId?: string | null
}