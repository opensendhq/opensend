import type { BillingPlanResource } from '@/ts/billing/BillingPlanResource'

export type BillingPlanListResource = {
    object: 'list'
    data: Array<BillingPlanResource>
}