import type { BillingUsageWindow } from '@/ts/billing/BillingUsageWindow'
import type { RequestScope } from '@/ts/core/RequestScope'

export type BillingUsageOptions = RequestScope & {
    days?: BillingUsageWindow
    since?: Date | string
    until?: Date | string
}