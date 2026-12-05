import type { BillingAlertResource } from '@/ts/billing/BillingAlertResource'

export type BillingAlertListResource = {
    object: 'list'
    data: Array<BillingAlertResource>
}