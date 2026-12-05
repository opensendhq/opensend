import type { BillingAllowance } from '@/ts/billing/BillingAllowance'
import type { BillingDomains } from '@/ts/billing/BillingDomains'
import type { BillingInterval } from '@/ts/billing/BillingInterval'
import type { BillingNextCharge } from '@/ts/billing/BillingNextCharge'
import type { PayAsYouGoState } from '@/ts/billing/PayAsYouGoState'
import type { PlanId } from '@/ts/billing/PlanId'

export type BillingResource = {
    object: 'billing'
    workspaceId: string
    workspaceName: string
    plan: PlanId
    planName: string
    metered: boolean
    interval: BillingInterval | null
    renewsAt: string | null
    cancelAtPeriodEnd: boolean
    nextCharge: BillingNextCharge | null
    domains: BillingDomains
    usage: {
        sends: BillingAllowance
        aiActions: BillingAllowance
        addressChecks: BillingAllowance
    }
    payAsYouGo: PayAsYouGoState
    availablePlans: Array<PlanId>
}