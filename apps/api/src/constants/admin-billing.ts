import type { AdminPolarHosts, AdminPolarParams } from '#api/types/interfaces/admin-data'

export const ADMIN_POLAR_HOSTS: AdminPolarHosts = {
  PRODUCTION: 'https://api.polar.sh',
  SANDBOX: 'https://sandbox-api.polar.sh',
}

export const ADMIN_POLAR_SANDBOX_SERVER: string = 'sandbox'

export const ADMIN_POLAR_PARAMS: AdminPolarParams = {
  EXTERNAL_CUSTOMER_ID: 'external_customer_id',
  PAGE: 'page',
  LIMIT: 'limit',
  SORTING: 'sorting',
}

export const ADMIN_POLAR_ORDER_SORTING: string = '-created_at'

export const ADMIN_POLAR_FIRST_PAGE: string = '1'

export const ADMIN_POLAR_LIST_MAX: number = 100

export const ADMIN_POLAR_TIMEOUT_MS: number = 8000

export const ADMIN_POLAR_AUTHORIZATION_HEADER: string = 'authorization'

export const ADMIN_POLAR_ACCEPT_HEADER: string = 'accept'

export const ADMIN_POLAR_JSON: string = 'application/json'

export const ADMIN_POLAR_BEARER: string = 'Bearer '

export const ADMIN_POLAR_MISSING_STATUS: number = 404

export const ADMIN_POLAR_PAID_STATUSES: string[] = ['paid', 'refunded', 'partially_refunded']

export const ADMIN_USAGE_REPORTS_MAX: number = 100

export const ADMIN_BILLING_CENTS_UNKNOWN: number = 0
