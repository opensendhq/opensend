import type { BillingInvoiceDiscount } from '@/ts/billing/BillingInvoiceDiscount'
import type { BillingInvoiceStatus } from '@/ts/billing/BillingInvoiceStatus'

export type BillingInvoiceResource = {
    object: 'invoice'
    id: string
    createdAt: string
    amountCents: number
    subtotalCents: number
    currency: string
    status: BillingInvoiceStatus | null
    paid: boolean
    reason: string
    invoiceNumber: string | null
    invoiceReady: boolean
    needsBillingDetails: boolean
    billingName: string | null
    product: string | null
    payAsYouGo: boolean
    discount: BillingInvoiceDiscount | null
}