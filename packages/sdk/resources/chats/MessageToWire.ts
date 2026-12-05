import type { ChatMessageSend } from '@/ts'

import { AttachmentToWire } from '@/resources/emails/ToWire'

export const MessageToWire = (body: ChatMessageSend) => ({
    ...body,
    attachments: body.attachments?.map(AttachmentToWire)
})