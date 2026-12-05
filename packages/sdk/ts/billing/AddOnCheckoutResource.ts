import type { AddOnId } from '@/ts/billing/AddOnId'

export type AddOnCheckoutResource = {
    object: 'add_on_checkout'
    addOn: AddOnId
    url: string
}