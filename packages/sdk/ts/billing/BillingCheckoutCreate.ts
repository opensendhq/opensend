import type { BillingHandoff } from '@/ts/billing/BillingHandoff'
import type { BillingInterval } from '@/ts/billing/BillingInterval'
import type { PaidPlanId } from '@/ts/billing/PaidPlanId'

export type BillingCheckoutCreate = BillingHandoff & {
    plan: PaidPlanId
    interval?: BillingInterval
}