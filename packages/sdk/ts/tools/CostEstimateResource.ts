import type { BillingInterval } from '@/ts/billing/BillingInterval'
import type { PlanId } from '@/ts/billing/PlanId'
import type { PlanEstimateResource } from '@/ts/tools/PlanEstimateResource'

export type CostEstimateResource = {
    object: 'cost_estimate'
    interval: BillingInterval
    need: { sends: number, received: number, domains: number, people: number, aiActions: number, storage: number, apiRequests: number }
    plans: Array<PlanEstimateResource>
    cheapest: PlanId | null
}