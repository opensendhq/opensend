import type { RecipientKind } from '@/ts/emails/RecipientKind'

export type TrackingRecipientResource = {
    email: string | null
    kind: RecipientKind | null
    attributed: boolean
    openCount: number
    clickCount: number
    firstOpenAt: string | null
    lastOpenAt: string | null
    firstClickAt: string | null
    lastClickAt: string | null
}