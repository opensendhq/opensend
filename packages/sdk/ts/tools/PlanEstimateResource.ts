import type { PlanId } from '@/ts/billing/PlanId'
import type { PlanBlocker } from '@/ts/tools/PlanBlocker'

export type PlanEstimateResource = {
    object: 'plan_estimate'
    plan: PlanId
    name: string
    fits: boolean
    blockers: Array<PlanBlocker>
    baseCents: number
    extraSends: number
    sendsCents: number
    extraReceived: number
    receivedCents: number
    extraAiActions: number
    aiCents: number
    extraDomains: number
    domainsCents: number
    extraStorage: number
    storageCents: number
    extraApiRequests: number
    apiRequestsCents: number
    extrasCents: number
    totalCents: number
}