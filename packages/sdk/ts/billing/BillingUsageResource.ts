import type { BillingUsageDay } from '@/ts/billing/BillingUsageDay'
import type { BillingUsageMonth } from '@/ts/billing/BillingUsageMonth'

export type BillingUsageResource = {
    object: 'usage_history'
    days: Array<BillingUsageDay>
    months: Array<BillingUsageMonth>
    dailyAiActions: number | null
    monthlySends: number | null
}