import type { AddOnResource } from '@/ts/billing/AddOnResource'

export type AddOnListResource = {
    object: 'list'
    data: Array<AddOnResource>
}