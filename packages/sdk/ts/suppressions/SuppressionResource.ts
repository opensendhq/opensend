import type { SuppressionReason } from '@/ts/suppressions/SuppressionReason'

export type SuppressionResource = {
    object: 'suppression'
    id: string
    email: string
    reason: SuppressionReason
    detail: string | null
    removable: boolean
    createdAt: string
}