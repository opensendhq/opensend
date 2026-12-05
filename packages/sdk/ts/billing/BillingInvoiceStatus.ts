import type { BillingInvoiceStatuses } from '@/data/constants/Billing'

export type BillingInvoiceStatus = BillingInvoiceStatuses[keyof BillingInvoiceStatuses]