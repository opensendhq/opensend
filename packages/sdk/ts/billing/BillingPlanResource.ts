import type { BillingInterval } from '@/ts/billing/BillingInterval'
import type { PlanId } from '@/ts/billing/PlanId'
import type { PlanUsageRates } from '@/ts/billing/PlanUsageRates'

export type BillingPlanResource = {
    object: 'plan'
    id: PlanId
    name: string
    available: boolean
    intervals: Array<BillingInterval>
    monthlyPriceCents: number
    yearlyMonthlyPriceCents: number
    customPricing: boolean
    includedDomains: number | null
    monthlySends: number | null
    dailySends: number | null
    monthlyReceived: number | null
    monthlyAddressChecks: number | null
    dailyAiActions: number | null
    dailyAutoLabels: number
    uploadStorageBytes: number
    teamAccess: boolean
    prioritySupport: boolean
    extraSends: boolean
    extraAiActions: boolean
    extraReceived: boolean
    extraStorage: boolean
    extraApiRequests: boolean
    payAsYouGoLimitCents: number
    usageRates: PlanUsageRates
}