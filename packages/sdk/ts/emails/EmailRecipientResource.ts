import type { RecipientKind } from '@/ts/emails/RecipientKind'
import type { RecipientStatus } from '@/ts/emails/RecipientStatus'

export type EmailRecipientResource = {
    email: string
    name: string | null
    kind: RecipientKind
    status: RecipientStatus
    error: string | null
    deliveredAt: string | null
}