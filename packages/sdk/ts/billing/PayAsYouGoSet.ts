import type { BillingHandoff } from '@/ts/billing/BillingHandoff'

export type PayAsYouGoSet = BillingHandoff & {
    enabled: boolean
}