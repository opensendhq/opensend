import type { BillingInvoiceSort } from '@/ts/billing/BillingInvoiceSort'
import type { RequestScope } from '@/ts/core/RequestScope'

export type BillingInvoiceListOptions = RequestScope & {
    page?: number
    limit?: number
    sort?: BillingInvoiceSort
    search?: string
}