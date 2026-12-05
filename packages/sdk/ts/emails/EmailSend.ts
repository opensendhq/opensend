import type { AttachmentDeliveryMode } from '@/ts/emails/AttachmentDeliveryMode'
import type { AttachmentInput } from '@/ts/common/AttachmentInput'
import type { RecipientInput } from '@/ts/common/RecipientInput'
import type { SealedMessageInput } from '@/ts/emails/SealedMessageInput'
import type { SendStream } from '@/ts/sending/SendStream'
import type { SendTranslateOptions } from '@/ts/common/SendTranslateOptions'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type EmailSend = {
    from: RecipientInput
    to: RecipientInput | Array<RecipientInput>
    cc?: RecipientInput | Array<RecipientInput>
    bcc?: RecipientInput | Array<RecipientInput>
    replyTo?: RecipientInput
    subject?: string
    html?: string
    text?: string
    headers?: Record<string, string>
    attachments?: Array<AttachmentInput>
    attachmentDelivery?: AttachmentDeliveryMode
    threadId?: string
    isForward?: boolean
    originalMessage?: string
    draftId?: string
    template?: { id: string, version?: number, props?: Record<string, unknown>, slots?: Record<string, unknown> }
    scheduledAt?: Date | string
    followUpAt?: Date | string
    cancellableForSeconds?: number
    tracking?: TrackingRequest
    signature?: boolean
    signatureId?: string
    tags?: Record<string, string>
    translate?: SendTranslateOptions
    stream?: SendStream
    encryption?: SealedMessageInput
}