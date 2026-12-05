import type { PayAsYouGoPeriod } from '@/ts/billing/PayAsYouGoPeriod'
import type { PayAsYouGoState } from '@/ts/billing/PayAsYouGoState'
import type { PlanUsageRates } from '@/ts/billing/PlanUsageRates'

export type PayAsYouGoResource = PayAsYouGoState & {
    object: 'pay_as_you_go'
    limits: Array<number>
    prices: PlanUsageRates
    period: PayAsYouGoPeriod | null
}