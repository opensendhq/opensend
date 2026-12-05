import type { PayAsYouGoPrice } from '@/ts/billing/PayAsYouGoPrice'

export type PlanUsageRates = {
    sends: PayAsYouGoPrice
    aiActions: PayAsYouGoPrice
    addressChecks: PayAsYouGoPrice
    received: PayAsYouGoPrice
    storage: PayAsYouGoPrice
    apiRequests: PayAsYouGoPrice
}