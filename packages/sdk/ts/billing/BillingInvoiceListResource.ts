import type { BillingInvoiceResource } from '@/ts/billing/BillingInvoiceResource'

export type BillingInvoiceListResource = {
    object: 'list'
    data: Array<BillingInvoiceResource>
    total: number
    page: number
    limit: number
    hasMore: boolean
    metered: boolean
}