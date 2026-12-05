import type { AddOnId } from '@/ts/billing/AddOnId'
import type { BillingHandoff } from '@/ts/billing/BillingHandoff'

export type AddOnCheckoutCreate = BillingHandoff & {
    addOn: AddOnId
}