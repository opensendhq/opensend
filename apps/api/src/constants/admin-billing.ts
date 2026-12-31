import type { AdminBillingAsk } from '#api/types/interfaces/admin-data'

export const ADMIN_BILLING_ASK: AdminBillingAsk = { timeout: 8_000, maxNetworkRetries: 0 }

export const ADMIN_BILLING_EXPAND: string[] = ['data.payments']

export const ADMIN_USAGE_REPORTS_MAX: number = 100
