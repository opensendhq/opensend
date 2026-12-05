import type { BillingInvoiceStart } from '@/ts/billing/BillingInvoiceStart'

export type BillingInvoiceDetailsResource = {
    object: 'invoice_details'
    orderId: string
    invoice: BillingInvoiceStart
    message: string | null
}