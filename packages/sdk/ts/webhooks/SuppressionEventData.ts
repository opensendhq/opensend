import type { SuppressionReason } from '@/ts/suppressions/SuppressionReason'

export type SuppressionEventData = {
    email: string
    reason: SuppressionReason
    detail: string | null
    addedAt?: string
    removedAt?: string
}