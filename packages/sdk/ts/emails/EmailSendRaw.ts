import type { RawMessage } from '@/ts/emails/RawMessage'
import type { RecipientInput } from '@/ts/common/RecipientInput'
import type { SendStream } from '@/ts/sending/SendStream'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type EmailSendRaw = {
    raw: RawMessage
    from?: RecipientInput
    to?: RecipientInput | Array<RecipientInput>
    cc?: RecipientInput | Array<RecipientInput>
    bcc?: RecipientInput | Array<RecipientInput>
    threadId?: string
    scheduledAt?: Date | string
    followUpAt?: Date | string
    cancellableForSeconds?: number
    tracking?: TrackingRequest
    signature?: boolean
    signatureId?: string
    tags?: Record<string, string>
    stream?: SendStream
}