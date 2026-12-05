import type { DedicatedIpIneligibleReason } from '@/ts/billing/DedicatedIpIneligibleReason'

export type AddOnEligibility = {
    eligible: boolean
    plan: string
    monthlySends: number
    minimumMonthlySends: number
    reason: DedicatedIpIneligibleReason | null
}