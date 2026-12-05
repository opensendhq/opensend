import type { ListOptions } from '@/ts/core/ListOptions'
import type { SuppressionReason } from '@/ts/suppressions/SuppressionReason'

export type SuppressionListOptions = ListOptions & {
    q?: string
    reason?: SuppressionReason
}