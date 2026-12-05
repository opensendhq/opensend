import type { AddressCheckResource } from '@/ts/tools/AddressCheckResource'

export type AddressCheckListResource = {
    object: 'list'
    data: Array<AddressCheckResource>
}