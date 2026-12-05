import type { BillingUsageWindows } from '@/data/constants/Billing'

export type BillingUsageWindow = number | BillingUsageWindows[keyof BillingUsageWindows]