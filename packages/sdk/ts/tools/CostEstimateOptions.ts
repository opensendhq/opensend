import type { RequestScope } from '@/ts/core/RequestScope'
import type { BillingInterval } from '@/ts/billing/BillingInterval'

export type CostEstimateOptions = RequestScope & {
    sends?: number
    received?: number
    domains?: number
    people?: number
    aiActions?: number
    storage?: number
    apiRequests?: number
    interval?: BillingInterval
}