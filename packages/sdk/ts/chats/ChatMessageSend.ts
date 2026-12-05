import type { ChatAttachmentInput } from '@/ts/chats/ChatAttachmentInput'

export type ChatMessageSend = {
    content?: string
    regenerate?: boolean
    messageId?: string
    attachments?: Array<ChatAttachmentInput>
    threadId?: string
    templateId?: string
}