import type { BroadcastTemplateInput } from '@/ts/broadcasts/BroadcastTemplateInput'
import type { BroadcastUtm } from '@/ts/broadcasts/BroadcastUtm'
import type { RecipientInput } from '@/ts/common/RecipientInput'

export type BroadcastTestInput = {
    from: RecipientInput
    to?: Array<RecipientInput>
    replyTo?: RecipientInput
    subject?: string
    html?: string
    text?: string
    template?: BroadcastTemplateInput
    utm?: BroadcastUtm
}