import type { BillingAlertKind } from '@/ts/billing/BillingAlertKind'
import type { BillingAlertSeverity } from '@/ts/billing/BillingAlertSeverity'
import type { BillingAlertTarget } from '@/ts/billing/BillingAlertTarget'

export type BillingAlertResource = {
    object: 'billing_alert'
    id: string
    kind: BillingAlertKind
    severity: BillingAlertSeverity
    target: BillingAlertTarget
    planName: string | null
    at: string | null
    cents: number | null
    currency: string | null
    used: number | null
    limit: number | null
    payAsYouGo: boolean
}