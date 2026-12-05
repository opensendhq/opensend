import type { RecipientInput } from '@/ts/common/RecipientInput'

export type EmailUpdate = {
    scheduledAt?: Date | string
    subject?: string
    html?: string
    text?: string
    from?: string
    to?: RecipientInput | Array<RecipientInput>
    cc?: RecipientInput | Array<RecipientInput>
    bcc?: RecipientInput | Array<RecipientInput>
}