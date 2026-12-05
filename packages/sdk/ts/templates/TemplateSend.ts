import type { RecipientInput } from '@/ts/common/RecipientInput'
import type { SendStream } from '@/ts/sending/SendStream'
import type { SendTranslateOptions } from '@/ts/common/SendTranslateOptions'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type TemplateSend = {
    from: RecipientInput
    to: RecipientInput | Array<RecipientInput>
    cc?: RecipientInput | Array<RecipientInput>
    bcc?: RecipientInput | Array<RecipientInput>
    replyTo?: RecipientInput
    version?: number
    props?: Record<string, unknown>
    slots?: Record<string, unknown>
    subject?: string
    scheduledAt?: Date | string
    cancellableForSeconds?: number
    tracking?: TrackingRequest
    tags?: Record<string, string>
    translate?: SendTranslateOptions
    stream?: SendStream
}